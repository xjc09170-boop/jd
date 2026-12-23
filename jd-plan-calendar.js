function setupPlanCalendar({rule,esc,render}){
 const $=id=>document.getElementById(id);
 const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
 let month=today().slice(0,7),active=false,signature='',sort=0;
 let drawerOpen=false,selectedDate='',selectedPlanId='',selectedTime='',savedScroll=0,previousSlot=null;
 let currentRows=[],currentDays={};
 const panel=$('planCalendar'),dialog=$('dayPlans');
 if(dialog&&dialog.open)dialog.close();
 const pad=n=>String(n).padStart(2,'0');
 const addDays=(dateStr,delta)=>{
  const d=new Date(dateStr+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+delta);
  return d.toISOString().slice(0,10);
 };
 const dateInfo=dateStr=>{
  const d=new Date(dateStr+'T00:00:00Z');
  const y=d.getUTCFullYear(),m=d.getUTCMonth()+1,day=d.getUTCDate();
  const week='星期'+'日一二三四五六'[d.getUTCDay()];
  return {y,m,day,week,short:`${m}月${day}日`,full:`${y}年${m}月${day}日`};
 };
 function occurrences(p,until){
  if(!p.enabled||p.mode!=='scheduled'||p.status==='draft'||p.completedOnce||!p.times?.length)return [];
  const now=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
  const first=p.repeat==='once'?p.date:p.startDate||today();
  if(!first)return [];
  const start=first>today()?first:today(),times=[...p.times].sort(),out=[];
  let left=p.endMode==='count'?p.endCount-(p.startedCount||0):Infinity;
  const d=new Date(start+'T00:00:00Z');
  while(left>0&&Number.isFinite(+d)){
   const day=d.toISOString().slice(0,10);
   if((until&&day>until)||(p.endMode==='date'&&day>p.endDate)||(p.repeat==='once'&&day>p.date))break;
   if(p.repeat==='daily'||p.repeat==='once'||(p.repeat==='weekly'&&p.weekDays.includes(d.getUTCDay()||7))||(p.repeat==='monthly'&&p.monthDays.includes(d.getUTCDate()))){
    for(const time of times){
     const value=day+' '+time+':00';
     if(value<=now)continue;
     out.push(value);
     if(!until||!--left)return out;
    }
   }
   d.setUTCDate(d.getUTCDate()+1);
   if(!until&&d-new Date(start+'T00:00:00Z')>366*86400000)break;
  }
  return out;
 }
 function closeDrawer(restoreFocus=false){
  const prevDate=selectedDate;
  drawerOpen=false;selectedDate='';selectedPlanId='';selectedTime='';previousSlot=null;savedScroll=0;
  updateSelectionUI();
  const drawer=panel.querySelector('.calDrawer');
  const scrim=panel.querySelector('.calScrim');
  if(drawer)drawer.hidden=true;
  if(scrim)scrim.hidden=true;
  panel.classList.remove('drawer-open');
  if(restoreFocus&&prevDate){
   panel.querySelector(`.monthGrid .dayCell[data-day="${prevDate}"] .dayNum`)?.focus({preventScroll:true});
  }
 }
 function switchView(show){
  active=show;
  $('mapTaskTree').style.setProperty('display',show?'none':'','important');
  $('templatePagination').style.setProperty('display',show?'none':'','important');
  panel.hidden=!show;
  document.querySelector('.standalone-list-head').style.setProperty('display',show?'none':'','important');
  $('calendarView').setAttribute('aria-pressed',String(show));
  $('listView').setAttribute('aria-pressed',String(!show));
  if(!show)closeDrawer(false);
  render();
 }
 $('listView').onclick=()=>switchView(false);
 $('calendarView').onclick=()=>switchView(true);
 $('planMode').onchange=()=>$('treeSearchBtn').click();
 $('mapTaskTree').addEventListener('click',e=>{if(e.target.closest('#nextSort')){sort=sort===1?-1:1;$('treeSearchBtn').click()}});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&active&&drawerOpen){
   e.preventDefault();
   closeDrawer(true);
  }
 });

 const kind=p=>p.repeat==='once'?'单次':'周期';
 const name=p=>esc(p.name||p.template?.name||'未命名计划');
 const tag=(p,full=false)=>`<span class="calKind ${p.repeat==='once'?'single':''}">${kind(p)}${full?'计划':''}</span>`;
 const originKey=p=>p.origin==='mingyuan'?'mingyuan':'anghong';
 const originLabel=p=>originKey(p)==='mingyuan'?'明源云':'当虹';
 const originTag=p=>`<span class="calOriginTag ${originKey(p)}">${originLabel(p)}</span>`;

 function updateSelectionUI(){
  panel.querySelectorAll('.monthGrid .dayCell.selectedDay').forEach(el=>el.classList.remove('selectedDay'));
  panel.querySelectorAll('.monthGrid .planSlot.is-active').forEach(el=>el.classList.remove('is-active'));
  if(!drawerOpen||!selectedDate)return;
  const cell=panel.querySelector(`.monthGrid .dayCell[data-day="${selectedDate}"]`);
  if(cell)cell.classList.add('selectedDay');
  if(selectedPlanId&&selectedTime&&cell){
   cell.querySelectorAll('.planSlot').forEach(btn=>{
    if(btn.dataset.plan===selectedPlanId&&btn.dataset.time===selectedTime)btn.classList.add('is-active');
   });
  }
 }

 function renderDrawer(returning=false){
  const drawer=panel.querySelector('.calDrawer');
  const scrim=panel.querySelector('.calScrim');
  if(!drawer)return;
  if(!drawerOpen||!selectedDate){
   drawer.hidden=true;
   if(scrim)scrim.hidden=true;
   panel.classList.remove('drawer-open');
   updateSelectionUI();
   return;
  }
  const todayStr=today();
  const entries=currentDays[selectedDate]||[];
  const info=dateInfo(selectedDate);
  const p=selectedPlanId?currentRows.find(r=>r.id===selectedPlanId):null;
  const isToday=selectedDate===todayStr;
  const closeBtn='<button type="button" class="calIconBtn calCloseBtn" data-close-drawer aria-label="关闭抽屉" title="关闭 (Esc)"><i class="fa fa-times" aria-hidden="true"></i></button>';

  let html='';
  if(p){
   const isSingle=p.repeat==='once';
   const end=isSingle?'执行后结束':p.endMode==='date'?'截至 '+p.endDate:p.endMode==='count'?`共 ${p.endCount} 次（已启动 ${p.startedCount||0} 次）`:'永不结束';
   const tplName=p.template?.name||'';
   const fields=[
    {label:'执行规则',val:rule(p),full:true,icon:'fa-repeat'},
    {label:'关联模版',val:tplName||'—',full:true,icon:'fa-file-text-o'},
    {label:'执行设备',val:p.template?.device||'未指定设备',icon:'fa-microchip'},
    {label:'关联地图',val:p.template?.map||'—',icon:'fa-map-o'},
    {label:'循环次数',val:(p.loopCount||1)+' 次',icon:'fa-refresh'},
    {label:'结束条件',val:end,icon:'fa-flag-checkered'}
   ];
   html=`<header class="calDrawerHead">
     <button type="button" class="calBackBtn" data-show-day="${selectedDate}"><i class="fa fa-angle-left" aria-hidden="true"></i><span>${info.short} 安排</span></button>
     ${closeBtn}
    </header>
    <div class="calDrawerBody calDetail">
     <div class="calDetailTitle">
      <div class="calDetailBadges">${tag(p,true)}${originTag(p)}<span class="calPlanCode">${esc(p.id)}</span></div>
      <h3>${name(p)}</h3>
     </div>
     <div class="calWhen ${isSingle?'single':''}">
      <span class="calWhenIcon" aria-hidden="true"><i class="fa fa-clock-o"></i></span>
      <div class="calWhenText">
       <time>${esc(selectedTime||'--:--')}</time>
       <span>${info.full} · ${info.week}${isToday?'（今天）':''}</span>
      </div>
     </div>
     <div class="calMetaGrid">${fields.map(f=>`<div class="calMetaItem ${f.full?'full':''}"><span class="calMetaLabel"><i class="fa ${f.icon}" aria-hidden="true"></i>${f.label}</span><div class="calMetaVal">${esc(f.val||'—')}</div></div>`).join('')}</div>
    </div>
    <footer class="calDrawerFoot">
     <button type="button" class="calFootSecondary" data-show-day="${selectedDate}">返回当天安排</button>
     <a class="calFootPrimary" href="编辑任务计划.html?id=${encodeURIComponent(p.id)}"><i class="fa fa-pencil" aria-hidden="true"></i>编辑计划</a>
    </footer>`;
  }else{
   const singleCount=entries.filter(x=>x.p.repeat==='once').length;
   const periodCount=entries.length-singleCount;
   const breakdown=entries.length?(periodCount&&singleCount?`（周期 ${periodCount} · 单次 ${singleCount}）`:''):'';
   const subText=entries.length?`${info.y}年 · 共 ${entries.length} 条安排${breakdown}`:`${info.y}年 · 暂无执行安排`;
   const timeline=entries.map(({p:plan,time})=>{
    const isSingle=plan.repeat==='once';
    const device=esc(plan.template?.device||'未指定设备');
    const map=esc(plan.template?.map||'');
    return `<div class="timelineRow ${isSingle?'single':''}">
      <div class="timelineTime"><time>${time}</time><span class="timelineNode" aria-hidden="true"></span></div>
      <button type="button" class="timelineCard" data-plan="${esc(plan.id)}" data-time="${time}" data-day="${selectedDate}">
       <div class="timelineCardTop"><strong>${name(plan)}</strong><span class="timelineCardTags">${originTag(plan)}${tag(plan)}</span></div>
       <div class="timelineCardMeta"><span><i class="fa fa-microchip" aria-hidden="true"></i>${device}</span>${map?`<span><i class="fa fa-map-marker" aria-hidden="true"></i>${map}</span>`:''}</div>
       <i class="fa fa-angle-right timelineChevron" aria-hidden="true"></i>
      </button>
     </div>`;
   }).join('');
   const empty=`<div class="calEmpty">
     <span class="calEmptyIcon" aria-hidden="true"><i class="fa fa-calendar-o"></i></span>
     <strong>${selectedDate<todayStr?'该日期已过':'当天暂无执行安排'}</strong>
     <span>日历仅展示已启用的未来定时计划</span>
     ${selectedDate!==todayStr?`<button type="button" class="calJumpToday" data-jump-today>查看今天安排</button>`:''}
    </div>`;
   html=`<header class="calDrawerHead">
     <div class="calHeadTitleWrap">
      <div class="calHeadTop"><h2>${info.short}</h2><span class="calWeekPill">${info.week}</span>${isToday?'<span class="calTodayPill">今天</span>':''}</div>
      <p class="calHeadSub">${subText}</p>
     </div>
     <div class="calHeadActions">
      <div class="calDayStep">
       <button type="button" class="calIconBtn" data-step-day="-1" aria-label="前一天" title="前一天"><i class="fa fa-angle-left" aria-hidden="true"></i></button>
       <button type="button" class="calIconBtn" data-step-day="1" aria-label="后一天" title="后一天"><i class="fa fa-angle-right" aria-hidden="true"></i></button>
      </div>
      ${closeBtn}
     </div>
    </header>
    <div class="calDrawerBody dayEntries" data-day="${selectedDate}">${entries.length?`<div class="timelineList">${timeline}</div>`:empty}</div>`;
  }
  drawer.innerHTML=html;
  drawer.setAttribute('aria-label',p?.name||info.full);
  drawer.hidden=false;
  if(scrim)scrim.hidden=false;
  panel.classList.add('drawer-open');
  updateSelectionUI();

  if(returning&&previousSlot!=null){
   const list=drawer.querySelector('.dayEntries');
   if(list){
    list.scrollTop=savedScroll;
    list.querySelectorAll('.timelineCard')[previousSlot]?.focus({preventScroll:true});
   }
  }
 }

 function openDay(date,opts={}){
  const targetMonth=date.slice(0,7);
  selectedDate=date;
  selectedPlanId=opts.planId||'';
  selectedTime=opts.time||'';
  drawerOpen=true;
  if(targetMonth!==month){
   month=targetMonth;
   signature='';
   render();
   return;
  }
  renderDrawer(!!opts.returning);
 }

 function prepare(rows){
  rows.forEach(p=>p.next=occurrences(p)[0]||'');
  if(sort)rows.sort((a,b)=>!a.next?Number(!!b.next):!b.next?-1:sort*a.next.localeCompare(b.next));
  if(!active)return;
  currentRows=rows;
  const todayStr=today();
  const key=JSON.stringify([todayStr,month,rows.map(({template,...p})=>p)]);
  if(signature===key)return;
  signature=key;

  const [y,m]=month.split('-').map(Number),length=new Date(y,m,0).getDate(),offset=(new Date(y,m-1,1).getDay()+6)%7;
  const days={};
  let monthTotal=0;
  for(const p of rows)for(const slot of occurrences(p,month+'-31')){
   if(slot.startsWith(month)){
    (days[slot.slice(0,10)]??=[]).push({p,time:slot.slice(11,16)});
    monthTotal++;
   }
  }
  currentDays=days;

  function gridChip({p,time}){
   const device=esc(p.template?.device||'未指定设备');
   const isSingle=p.repeat==='once';
   const isMingyuan=originKey(p)==='mingyuan';
   const shortOrigin=isMingyuan?'明':'当';
   return `<button type="button" class="planSlot ${isSingle?'single':''} ${isMingyuan?'is-mingyuan':'is-anghong'}" data-plan="${esc(p.id)}" data-time="${time}" title="${time} · ${name(p)} · ${device} · ${originLabel(p)}">
    <span class="slotDot" aria-hidden="true"></span><time>${time}</time><span class="slotName"><strong>${name(p)}</strong></span><em class="slotOrigin ${originKey(p)}" aria-label="来源：${originLabel(p)}">${shortOrigin}</em>
   </button>`;
  }

  let gridHtml=`<div class="monthBar">
    <div class="monthBarLeft">
     <h2>${y}年${m}月</h2>
     <div class="monthArrows">
      <button type="button" data-shift="-1" aria-label="上月" title="上个月"><i class="fa fa-angle-left" aria-hidden="true"></i></button>
      <button type="button" data-shift="1" aria-label="下月" title="下个月"><i class="fa fa-angle-right" aria-hidden="true"></i></button>
     </div>
     <button type="button" class="monthTodayBtn" data-shift="0">今天</button>
     <span class="monthStats">本月 <b>${monthTotal}</b> 次排班</span>
    </div>
    <div class="monthLegend">
     <span class="legendItem">周期</span>
     <span class="legendItem single">单次</span>
     <span class="legendOrigin"><em class="mingyuan">明</em>明源云</span>
     <span class="legendOrigin"><em class="anghong">当</em>当虹</span>
     <small title="日历仅展示已启用且尚未执行的定时计划"><i class="fa fa-info-circle" aria-hidden="true"></i>仅展示未来已启用计划</small>
    </div>
   </div>
   <div class="monthGridWrap">
    <div class="monthGrid" style="--weeks:${Math.ceil((offset+length)/7)}">`+[...'一二三四五六日'].map((w,idx)=>`<b class="${idx>=5?'is-weekend':''}">周${w}</b>`).join('');

  const outside=(i,colIdx)=>`<div class="outside ${colIdx>=5?'is-weekend':''}"><span>${new Date(Date.UTC(y,m-1,i)).getUTCDate()}</span></div>`;
  for(let i=1-offset,c=0;i<=0;i++,c++)gridHtml+=outside(i,c);
  for(let i=1;i<=length;i++){
   const day=month+'-'+pad(i),events=days[day]||[];
   events.sort((a,b)=>a.time.localeCompare(b.time));
   const colIdx=(offset+i-1)%7;
   const hiddenCount=events.length>3?events.length-3:0;
   const more=hiddenCount?`<button type="button" class="dayMore" data-show-day="${day}">+${hiddenCount} 项<i class="fa fa-angle-right" aria-hidden="true"></i></button>`:'';
   const cls=['dayCell'];
   if(colIdx>=5)cls.push('is-weekend');
   if(day===todayStr)cls.push('currentDay');
   else if(day<todayStr)cls.push('pastDay');
   if(drawerOpen&&day===selectedDate)cls.push('selectedDay');
   gridHtml+=`<div data-day="${day}" class="${cls.join(' ')}">
    <div class="dayHeading"><button type="button" class="dayNum" aria-label="${day}，${events.length} 条执行安排" data-day="${day}">${i}</button>${day===todayStr?'<span class="dayTodayText">今天</span>':''}</div>
    <div class="daySlots">${events.slice(0,3).map(gridChip).join('')}</div>${more}
   </div>`;
  }
  const trailing=Math.ceil((length+offset)/7)*7-(length+offset);
  for(let i=1;i<=trailing;i++){
   const colIdx=(offset+length+i-1)%7;
   gridHtml+=outside(length+i,colIdx);
  }
  gridHtml+='</div></div>';

  panel.innerHTML=`<div class="calMain">${gridHtml}</div><div class="calScrim" data-close-drawer hidden></div><aside class="calDrawer" role="region" aria-label="日程详情" hidden></aside>`;
  if(drawerOpen&&selectedDate){
   if(selectedDate.slice(0,7)!==month){
    drawerOpen=false;selectedDate='';selectedPlanId='';selectedTime='';
   }else{
    renderDrawer(false);
   }
  }

  panel.onclick=function(e){
   const closeEl=e.target.closest('[data-close-drawer]');
   if(closeEl){closeDrawer(false);return}
   const jumpToday=e.target.closest('[data-jump-today]');
   if(jumpToday){openDay(today());return}
   const stepEl=e.target.closest('[data-step-day]');
   if(stepEl&&selectedDate){
    openDay(addDays(selectedDate,Number(stepEl.dataset.stepDay)));
    return;
   }
   const target=e.target.closest('button,.monthGrid>.dayCell[data-day]');
   if(!target)return;
   const {shift,plan,day,showDay,time}=target.dataset;
   if(shift!=null){
    month=+shift?new Date(Date.UTC(y,m-1+Number(shift),1)).toISOString().slice(0,7):today().slice(0,7);
    if(drawerOpen&&selectedDate.slice(0,7)!==month)closeDrawer(false);
    render();
    return;
   }
   const date=showDay||day||target.closest('[data-day]')?.dataset.day;
   if(!date)return;
   const fromList=target.closest('.dayEntries');
   if(fromList&&plan){
    const listEntries=currentDays[date]||[];
    savedScroll=fromList.scrollTop;
    previousSlot=listEntries.findIndex(x=>x.p.id===plan&&x.time===time);
   }else if(!plan){
    if(!target.classList.contains('calBackBtn')&&!target.classList.contains('calFootSecondary')){
     savedScroll=0;previousSlot=null;
    }
   }
   const returning=target.classList.contains('calBackBtn')||target.classList.contains('calFootSecondary');
   openDay(date,{planId:plan||'',time:time||'',returning});
  };
 }
 return {prepare,arrow:()=>sort===1?'-asc':sort===-1?'-desc':''};
}
