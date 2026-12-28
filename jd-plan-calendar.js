function setupPlanCalendar({rule,esc,render}){
 const $=id=>document.getElementById(id);
 const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
 const nowTimeStr=()=>new Date().toLocaleTimeString('sv-SE',{timeZone:'Asia/Shanghai',hour12:false}).slice(0,5);
 let active=false,signature='',sort=0;
 let rangeMode='week'; // 'day' (未来一天) | 'week' (未来一周) | 'month' (月视图)
 let offsetDays=0;     // >= 0, offset from today for day/week
 let month=today().slice(0,7); // YYYY-MM for month view
 let selectedDevices=new Set(); // empty = 全部设备; non-empty = multi-selected device names
 let deviceMenuOpen=false,deviceQuery='';
 let drawerOpen=false,selectedDate='',selectedPlanId='',selectedTime='';
 let currentAllPlans=[],currentEntriesByDate={};

 const panel=$('planCalendar'),dialog=$('dayPlans');
 if(dialog&&dialog.open)dialog.close();

 const pad=n=>String(n).padStart(2,'0');
 const addDays=(dateStr,delta)=>{
  const d=new Date(dateStr+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+delta);
  return d.toISOString().slice(0,10);
 };
 const shiftMonth=(ym,delta)=>{
  const [y,m]=ym.split('-').map(Number);
  return new Date(Date.UTC(y,m-1+delta,1)).toISOString().slice(0,7);
 };
 const dateInfo=dateStr=>{
  const d=new Date(dateStr+'T00:00:00Z');
  const y=d.getUTCFullYear(),m=d.getUTCMonth()+1,day=d.getUTCDate();
  const week='周'+'日一二三四五六'[d.getUTCDay()];
  const fullWeek='星期'+'日一二三四五六'[d.getUTCDay()];
  return {y,m,day,week,fullWeek,short:`${m}月${day}日`,md:`${m}/${day}`,full:`${y}年${m}月${day}日`};
 };

 function nextOccurrence(p){
  if(!p.enabled||p.mode!=='scheduled'||p.status==='draft'||p.completedOnce||!p.times?.length)return '';
  const now=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
  const first=p.repeat==='once'?p.date:p.startDate||today();
  if(!first)return '';
  const start=first>today()?first:today(),times=[...p.times].sort();
  let left=p.endMode==='count'?p.endCount-(p.startedCount||0):Infinity;
  const d=new Date(start+'T00:00:00Z');
  while(left>0&&Number.isFinite(+d)){
   const day=d.toISOString().slice(0,10);
   if((p.endMode==='date'&&day>p.endDate)||(p.repeat==='once'&&day>p.date))break;
   if(p.repeat==='daily'||p.repeat==='once'||(p.repeat==='weekly'&&p.weekDays?.includes(d.getUTCDay()||7))||(p.repeat==='monthly'&&p.monthDays?.includes(d.getUTCDate()))){
    for(const time of times){
     const value=day+' '+time+':00';
     if(value<=now)continue;
     return value;
    }
   }
   d.setUTCDate(d.getUTCDate()+1);
   if(d-new Date(start+'T00:00:00Z')>366*86400000)break;
  }
  return '';
 }

 function occurrencesInRange(p,startDate,endDate){
  if(!p.enabled||p.mode!=='scheduled'||p.status==='draft'||p.completedOnce||!p.times?.length)return [];
  const todayStr=today();
  const effectiveStart=startDate<todayStr?todayStr:startDate;
  if(effectiveStart>endDate)return [];
  const first=p.repeat==='once'?p.date:(p.startDate||todayStr);
  if(!first)return [];
  const scanStart=first>effectiveStart?first:effectiveStart;
  if(scanStart>endDate)return [];
  const times=[...p.times].sort();
  const out=[];
  let left=p.endMode==='count'?Math.max(0,(p.endCount||0)-(p.startedCount||0)):Infinity;
  const d=new Date(scanStart+'T00:00:00Z');
  while(left>0&&Number.isFinite(+d)){
   const day=d.toISOString().slice(0,10);
   if(day>endDate)break;
   if((p.endMode==='date'&&p.endDate&&day>p.endDate)||(p.repeat==='once'&&p.date&&day>p.date))break;
   const match=p.repeat==='daily'||p.repeat==='once'||(p.repeat==='weekly'&&(p.weekDays||[]).includes(d.getUTCDay()||7))||(p.repeat==='monthly'&&(p.monthDays||[]).includes(d.getUTCDate()));
   if(match){
    for(const time of times){
     out.push({day,time:time.slice(0,5),p});
     if(!--left)return out;
    }
   }
   d.setUTCDate(d.getUTCDate()+1);
  }
  return out;
 }

 function getAllPlans(fallbackRows){
  const store=window.JDTaskTemplatePlanStore;
  if(store&&typeof store.listPlans==='function'){
   const templates=new Map((store.listTemplates?.()||[]).map(t=>[t.id,t]));
   return store.listPlans().map(p=>({...p,template:p.template||templates.get(p.templateId)||null}));
  }
  return fallbackRows||[];
 }

 function getDeviceList(allPlans){
  const seen=new Map();
  const add=(name,meta='')=>{
   const key=String(name||'').trim();
   if(!key)return;
   if(!seen.has(key))seen.set(key,{name:key,meta});
   else if(meta&&!seen.get(key).meta)seen.get(key).meta=meta;
  };
  if(window.JDPlatformDevices?.read){
   for(const d of window.JDPlatformDevices.read()){
    if(['固定摄像头','NVR'].includes(d.type))continue;
    add(d.name,d.type||'');
   }
  }
  const store=window.JDTaskTemplatePlanStore;
  if(store?.listTemplates){
   for(const t of store.listTemplates())add(t.device,'');
  }
  for(const p of allPlans)add(p.template?.device,'');
  return [...seen.values()];
 }

 const kindLabel=p=>p.repeat==='once'?'单次计划':'周期计划';
 const shortKind=p=>p.repeat==='once'?'单次':'周期';
 const planName=p=>esc(p.name||p.template?.name||'未命名计划');
 const kindTag=(p,full=false)=>`<span class="calKind ${p.repeat==='once'?'single':''}">${full?kindLabel(p):shortKind(p)}</span>`;
 const originKey=p=>p.origin==='mingyuan'?'mingyuan':'anghong';
 const originLabel=p=>originKey(p)==='mingyuan'?'明源云':'当虹';
 const originTag=p=>`<span class="calOriginTag ${originKey(p)}">${originLabel(p)}</span>`;

 function closeDeviceMenu(){
  if(!deviceMenuOpen)return;
  deviceMenuOpen=false;
  const pop=panel.querySelector('.calDevicePopover');
  const trig=panel.querySelector('.calDeviceTrigger');
  if(pop)pop.hidden=true;
  if(trig)trig.setAttribute('aria-expanded','false');
 }

 function closeDrawer(){
  drawerOpen=false;selectedDate='';selectedPlanId='';selectedTime='';
  panel.querySelectorAll('.is-active,.selectedDay').forEach(el=>el.classList.remove('is-active','selectedDay'));
  const drawer=panel.querySelector('.calDrawer');
  const scrim=panel.querySelector('.calScrim');
  if(drawer)drawer.hidden=true;
  if(scrim)scrim.hidden=true;
  panel.classList.remove('drawer-open');
 }

 function switchView(show){
  active=show;
  const filterBar=document.querySelector('.tree-filter');
  if(filterBar)filterBar.style.setProperty('display',show?'none':'','important');
  $('mapTaskTree').style.setProperty('display',show?'none':'','important');
  $('templatePagination').style.setProperty('display',show?'none':'','important');
  panel.hidden=!show;
  const listHead=document.querySelector('.standalone-list-head');
  if(listHead)listHead.style.setProperty('display',show?'none':'','important');
  $('calendarView').setAttribute('aria-pressed',String(show));
  $('listView').setAttribute('aria-pressed',String(!show));
  if(!show){closeDeviceMenu();closeDrawer();}
  signature='';
  render();
 }

 $('listView').onclick=()=>switchView(false);
 $('calendarView').onclick=()=>switchView(true);
 $('planMode').onchange=()=>$('treeSearchBtn').click();
 $('mapTaskTree').addEventListener('click',e=>{if(e.target.closest('#nextSort')){sort=sort===1?-1:1;$('treeSearchBtn').click()}});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&active){
   if(deviceMenuOpen){e.preventDefault();closeDeviceMenu();return;}
   if(drawerOpen){e.preventDefault();closeDrawer();}
  }
 });
 document.addEventListener('click',e=>{
  if(deviceMenuOpen&&!e.target.closest('.calDevicePopover')&&!e.target.closest('.calDeviceTrigger')){
   closeDeviceMenu();
  }
 });

 function renderDrawer(){
  const drawer=panel.querySelector('.calDrawer');
  const scrim=panel.querySelector('.calScrim');
  if(!drawer)return;
  if(!drawerOpen||(!selectedPlanId&&!selectedDate)){
   drawer.hidden=true;
   if(scrim)scrim.hidden=true;
   panel.classList.remove('drawer-open');
   return;
  }
  const todayStr=today();
  const date=selectedDate||todayStr;
  const info=dateInfo(date);
  const isToday=date===todayStr;
  const closeBtn='<button type="button" class="calIconBtn calCloseBtn" data-close-drawer aria-label="关闭抽屉" title="关闭 (Esc)"><i class="fa fa-times" aria-hidden="true"></i></button>';
  const p=selectedPlanId?currentAllPlans.find(r=>r.id===selectedPlanId):null;

  let html='';
  if(p){
   const isSingle=p.repeat==='once';
   const end=isSingle?'执行后结束':p.endMode==='date'?'截至 '+p.endDate:p.endMode==='count'?`共 ${p.endCount} 次（已启动 ${p.startedCount||0} 次）`:'永不结束';
   const fields=[
    {label:'关联任务模板',val:p.template?.name||'—',full:true,icon:'fa-file-text-o'},
    {label:'执行规则',val:rule(p),full:true,icon:'fa-repeat'},
    {label:'执行设备',val:p.template?.device||'未指定设备',icon:'fa-microchip'},
    {label:'关联地图',val:p.template?.map||'—',icon:'fa-map-o'},
    {label:'循环次数',val:(p.loopCount||1)+' 次',icon:'fa-refresh'},
    {label:'结束条件',val:end,icon:'fa-flag-checkered'}
   ];
   html=`<header class="calDrawerHead">
     ${rangeMode==='month'?`<button type="button" class="calBackBtn" data-show-day="${date}"><i class="fa fa-angle-left" aria-hidden="true"></i><span>${info.short} 安排</span></button>`:'<div class="calHeadTitleWrap"><h2 style="font-size:15px">计划执行详情</h2></div>'}
     ${closeBtn}
    </header>
    <div class="calDrawerBody calDetail">
     <div class="calDetailTitle">
      <div class="calDetailBadges">${kindTag(p,true)}${originTag(p)}<span class="calPlanCode">${esc(p.id)}</span></div>
      <h3>${planName(p)}</h3>
     </div>
     <div class="calWhen ${isSingle?'single':''}">
      <span class="calWhenIcon" aria-hidden="true"><i class="fa fa-clock-o"></i></span>
      <div class="calWhenText">
       <time>${esc(selectedTime||'--:--')}</time>
       <span>${info.full} · ${info.fullWeek}${isToday?'（今天）':''}</span>
      </div>
     </div>
     <div class="calMetaGrid">${fields.map(f=>`<div class="calMetaItem ${f.full?'full':''}"><span class="calMetaLabel"><i class="fa ${f.icon}" aria-hidden="true"></i>${f.label}</span><div class="calMetaVal">${esc(f.val||'—')}</div></div>`).join('')}</div>
    </div>
    <footer class="calDrawerFoot">
     ${rangeMode==='month'?`<button type="button" class="calFootSecondary" data-show-day="${date}">返回当天安排</button>`:'<button type="button" class="calFootSecondary" data-close-drawer>关闭</button>'}
     <a class="calFootPrimary" href="编辑任务计划.html?id=${encodeURIComponent(p.id)}"><i class="fa fa-pencil" aria-hidden="true"></i>编辑计划</a>
    </footer>`;
  }else{
   const entries=currentEntriesByDate[date]||[];
   const singleCount=entries.filter(x=>x.p.repeat==='once').length;
   const periodCount=entries.length-singleCount;
   const breakdown=entries.length?`（周期 ${periodCount}${singleCount?` · 单次 ${singleCount}`:''}）`:'';
   const subText=entries.length?`${info.y}年 · 共 ${entries.length} 条安排${breakdown}`:`${info.y}年 · 暂无执行安排`;
   const timeline=entries.map(({p:plan,time})=>{
    const isSingle=plan.repeat==='once';
    const tpl=esc(plan.template?.name||'未关联模板');
    const dev=esc(plan.template?.device||'未指定设备');
    return `<div class="timelineRow ${isSingle?'single':''}">
      <div class="timelineTime"><time>${time}</time><span class="timelineNode" aria-hidden="true"></span></div>
      <button type="button" class="timelineCard" data-plan="${esc(plan.id)}" data-time="${time}" data-day="${date}">
       <div class="timelineCardTop"><strong>${planName(plan)}</strong><span class="timelineCardTags">${originTag(plan)}${kindTag(plan)}</span></div>
       <div class="timelineCardMeta"><span><i class="fa fa-file-text-o" aria-hidden="true"></i>${tpl}</span><span><i class="fa fa-microchip" aria-hidden="true"></i>${dev}</span></div>
       <i class="fa fa-angle-right timelineChevron" aria-hidden="true"></i>
      </button>
     </div>`;
   }).join('');
   const empty=`<div class="calEmpty">
     <span class="calEmptyIcon" aria-hidden="true"><i class="fa fa-calendar-o"></i></span>
     <strong>${date<todayStr?'该日期已过':'当天暂无执行安排'}</strong>
     <span>日历仅展示所选设备已启用的未来定时计划</span>
    </div>`;
   html=`<header class="calDrawerHead">
     <div class="calHeadTitleWrap">
      <div class="calHeadTop"><h2>${info.short}</h2><span class="calWeekPill">${info.fullWeek}</span>${isToday?'<span class="calTodayPill">今天</span>':''}</div>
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
    <div class="calDrawerBody dayEntries" data-day="${date}">${entries.length?`<div class="timelineList">${timeline}</div>`:empty}</div>`;
  }

  drawer.innerHTML=html;
  drawer.setAttribute('aria-label',p?.name||info.full);
  drawer.hidden=false;
  if(scrim)scrim.hidden=false;
  panel.classList.add('drawer-open');

  panel.querySelectorAll('.calPlanCard,.calDayEvent,.monthGrid .planSlot').forEach(el=>{
   const match=selectedPlanId&&el.dataset.plan===selectedPlanId&&el.dataset.day===date&&el.dataset.time===selectedTime;
   el.classList.toggle('is-active',!!match);
  });
  panel.querySelectorAll('.monthGrid .dayCell').forEach(cell=>{
   cell.classList.toggle('selectedDay',cell.dataset.day===date);
  });
 }

 function showDeviceOnCard(){
  return selectedDevices.size!==1;
 }

 function renderPlanCard(entry,compact=false){
  const {p,day,time}=entry;
  const isSingle=p.repeat==='once';
  const tpl=esc(p.template?.name||'未关联模板');
  const dev=esc(p.template?.device||'未指定设备');
  const isActive=drawerOpen&&selectedPlanId===p.id&&selectedDate===day&&selectedTime===time;
  return `<button type="button" class="calPlanCard ${isSingle?'single':'period'} ${compact?'is-compact':''} ${isActive?'is-active':''}" data-plan="${esc(p.id)}" data-day="${day}" data-time="${time}">
    <div class="calCardTop">
     <time class="calCardTime"><i class="fa fa-clock-o" aria-hidden="true"></i>${time}</time>
     ${kindTag(p,true)}
    </div>
    <div class="calCardTitle" title="${planName(p)}">${planName(p)}</div>
    <div class="calCardMeta">
     <span title="关联任务模板：${tpl}"><i class="fa fa-file-text-o" aria-hidden="true"></i><em>模板：</em>${tpl}</span>
     ${showDeviceOnCard()?`<span title="执行设备：${dev}"><i class="fa fa-microchip" aria-hidden="true"></i><em>设备：</em>${dev}</span>`:''}
    </div>
   </button>`;
 }

 function renderDaySchedule(dayDate,dayList){
  const periods=[
   {key:'dawn',label:'凌晨',range:'00:00 - 06:00',icon:'fa-moon-o',start:'00:00',end:'06:00'},
   {key:'morning',label:'上午',range:'06:00 - 12:00',icon:'fa-sun-o',start:'06:00',end:'12:00'},
   {key:'afternoon',label:'下午',range:'12:00 - 18:00',icon:'fa-sun-o',start:'12:00',end:'18:00'},
   {key:'night',label:'夜间',range:'18:00 - 24:00',icon:'fa-moon-o',start:'18:00',end:'24:00'}
  ];

  if(!dayList.length){
   return `<div class="calAgendaWrap"><div class="calAgendaEmpty">
     <span class="calAgendaEmptyIcon" aria-hidden="true"><i class="fa fa-calendar-check-o"></i></span>
     <strong>当天暂无执行计划</strong>
     <span>所选设备在当前日期没有已启用的定时计划，可切换执行设备或查看后续日期</span>
    </div></div>`;
  }

  const activeGroups=[];
  const emptyLabels=[];
  for(const slot of periods){
   const items=dayList.filter(e=>e.time>=slot.start&&e.time<slot.end);
   if(!items.length){emptyLabels.push(`${slot.label}（${slot.range}）`);continue;}
   const rows=items.map(entry=>{
    const {p,day,time}=entry;
    const isSingle=p.repeat==='once';
    const tpl=esc(p.template?.name||'未关联模板');
    const dev=esc(p.template?.device||'未指定设备');
    const dur=p.template?.expectedMinutes?`${p.template.expectedMinutes} 分钟`:'';
    const isActive=drawerOpen&&selectedPlanId===p.id&&selectedDate===day&&selectedTime===time;
    return `<div class="calAgendaRow ${isSingle?'single':'period'}">
      <div class="calAgendaTime">
       <time>${time}</time>
       ${dur?`<small>${dur}</small>`:''}
      </div>
      <div class="calAgendaRail" aria-hidden="true"><span class="calAgendaDot"></span></div>
      <button type="button" class="calDayEvent ${isSingle?'single':'period'} ${isActive?'is-active':''}" data-plan="${esc(p.id)}" data-day="${day}" data-time="${time}">
       <div class="calDayEventMain">
        <div class="calDayEventTop">
         <strong>${planName(p)}</strong>
         <div class="calDayEventBadges">${kindTag(p,true)}${originTag(p)}</div>
        </div>
        <div class="calDayEventMeta">
         <span><i class="fa fa-file-text-o" aria-hidden="true"></i>模板：${tpl}</span>
         ${showDeviceOnCard()?`<span><i class="fa fa-microchip" aria-hidden="true"></i>${dev}</span>`:''}
        </div>
       </div>
       <i class="fa fa-angle-right calDayEventArrow" aria-hidden="true"></i>
      </button>
     </div>`;
   }).join('');
   activeGroups.push(`<section class="calAgendaGroup">
     <header class="calAgendaGroupHead">
      <div class="calAgendaGroupTitle">
       <i class="fa ${slot.icon}" aria-hidden="true"></i>
       <strong>${slot.label}</strong>
       <span>${slot.range}</span>
      </div>
      <em class="calAgendaGroupCount">${items.length} 项计划</em>
     </header>
     <div class="calAgendaList">${rows}</div>
    </section>`);
  }

  const idleNote=emptyLabels.length
   ? `<div class="calAgendaIdleNote"><i class="fa fa-clock-o" aria-hidden="true"></i><span>其余时段暂无安排：${emptyLabels.join(' · ')}</span></div>`
   : '';

  return `<div class="calAgendaWrap"><div class="calAgendaContainer">${activeGroups.join('')}${idleNote}</div></div>`;
 }

 function deviceSummaryText(devices){
  if(!selectedDevices.size||selectedDevices.size>=devices.length)return '全部设备';
  if(selectedDevices.size===1)return [...selectedDevices][0];
  return `已选 ${selectedDevices.size} 台设备`;
 }

 function positionDevicePopover(){
  const trig=panel.querySelector('.calDeviceTrigger');
  const pop=panel.querySelector('.calDevicePopover');
  if(!trig||!pop||pop.hidden)return;
  const pRect=panel.getBoundingClientRect();
  const tRect=trig.getBoundingClientRect();
  pop.style.left=Math.max(12,tRect.left-pRect.left)+'px';
  pop.style.top=(tRect.bottom-pRect.top+6)+'px';
 }

 function prepare(rows){
  rows.forEach(p=>p.next=nextOccurrence(p));
  if(sort)rows.sort((a,b)=>!a.next?Number(!!b.next):!b.next?-1:sort*a.next.localeCompare(b.next));
  if(!active)return;

  const allPlans=getAllPlans(rows);
  currentAllPlans=allPlans;
  const devices=getDeviceList(allPlans);
  const deviceNameSet=new Set(devices.map(d=>d.name));
  for(const name of [...selectedDevices]){
   if(!deviceNameSet.has(name))selectedDevices.delete(name);
  }
  const todayStr=today();
  const todayMonth=todayStr.slice(0,7);

  let startDate='',endDate='',rangeTitle='',isAtToday=false;
  if(rangeMode==='month'){
   const [y,m]=month.split('-').map(Number);
   const length=new Date(y,m,0).getDate();
   startDate=`${month}-01`;
   endDate=`${month}-${pad(length)}`;
   rangeTitle=`${y}年${m}月`;
   isAtToday=month===todayMonth;
  }else{
   startDate=addDays(todayStr,offsetDays);
   const spanDays=rangeMode==='day'?1:7;
   endDate=addDays(startDate,spanDays-1);
   const startInfo=dateInfo(startDate),endInfo=dateInfo(endDate);
   rangeTitle=rangeMode==='day'
    ? `${startInfo.short} ${startInfo.week}${startDate===todayStr?' · 今天':''}`
    : `${startInfo.short} - ${endInfo.short}`;
   isAtToday=offsetDays===0;
  }

  const devicePlans=selectedDevices.size
   ? allPlans.filter(p=>selectedDevices.has(p.template?.device))
   : allPlans;
  const selKey=[...selectedDevices].sort().join('|');
  const key=JSON.stringify([todayStr,rangeMode,offsetDays,month,selKey,devicePlans.map(({template,...p})=>p)]);
  if(signature===key)return;
  signature=key;

  const entries=[];
  for(const p of devicePlans){
   entries.push(...occurrencesInRange(p,startDate,endDate));
  }
  entries.sort((a,b)=>a.day.localeCompare(b.day)||a.time.localeCompare(b.time));

  const byDate={};
  for(const e of entries)(byDate[e.day]??=[]).push(e);
  currentEntriesByDate=byDate;

  const totalCount=entries.length;
  const periodicCount=entries.filter(e=>e.p.repeat!=='once').length;
  const singleCount=totalCount-periodicCount;

  const prevDisabled=rangeMode!=='month'&&offsetDays<=0;
  const prevLabel=rangeMode==='day'?'前一天':rangeMode==='week'?'上一周':'上个月';
  const nextLabel=rangeMode==='day'?'后一天':rangeMode==='week'?'下一周':'下个月';
  const summaryText=deviceSummaryText(devices);

 function renderDevicePopList(devices){
  const q=deviceQuery.trim().toLowerCase();
  const filtered=q?devices.filter(d=>(d.name+' '+(d.meta||'')).toLowerCase().includes(q)):devices;
  const allRow=!q?`<label class="calDeviceOption ${!selectedDevices.size?'is-checked':''}">
     <input type="checkbox" data-device-all ${!selectedDevices.size?'checked':''}>
     <span class="calDeviceOptName">全部设备</span>
     <span class="calDeviceOptType">${devices.length} 台</span>
    </label><div class="calDevicePopDivider"></div>`:'';
  const rows=filtered.length
   ? filtered.map(d=>{
      const checked=selectedDevices.has(d.name);
      return `<label class="calDeviceOption ${checked?'is-checked':''}">
       <input type="checkbox" data-device-opt="${esc(d.name)}" ${checked?'checked':''}>
       <span class="calDeviceOptName">${esc(d.name)}</span>
       ${d.meta?`<span class="calDeviceOptType">${esc(d.meta)}</span>`:''}
      </label>`;
     }).join('')
   : '<div class="calDevicePopEmpty">未找到匹配的设备</div>';
  return allRow+rows;
 }

 const devicePopover=`<div class="calDevicePopover" ${deviceMenuOpen?'':'hidden'} role="dialog" aria-label="选择执行设备">
    <div class="calDevicePopHead">
     <strong>选择执行设备</strong>
    </div>
    <div class="calDeviceSearch">
     <i class="fa fa-search" aria-hidden="true"></i>
     <input type="text" id="calDeviceSearchInput" value="${esc(deviceQuery)}" placeholder="搜索设备名称或类型" autocomplete="off">
     <button type="button" class="calDeviceSearchClear" data-clear-device-search ${deviceQuery?'':'hidden'} aria-label="清空搜索"><i class="fa fa-times-circle" aria-hidden="true"></i></button>
    </div>
    <div class="calDevicePopList" id="calDevicePopList">${renderDevicePopList(devices)}</div>
   </div>`;

  const toolbar=`<div class="calToolbar">
    <div class="calToolbarLeft">
     <button type="button" class="calDeviceTrigger ${selectedDevices.size?'is-filtered':''}" data-toggle-device-menu aria-haspopup="dialog" aria-expanded="${deviceMenuOpen}">
      <span class="calDeviceLabel">执行设备</span>
      <span class="calDeviceValue" title="${esc(summaryText)}">${esc(summaryText)}</span>
      <i class="fa fa-angle-down calDeviceCaret" aria-hidden="true"></i>
     </button>
     <div class="calRangeSwitch" role="group" aria-label="时间范围切换">
      <button type="button" data-range="day" aria-pressed="${rangeMode==='day'}">未来一天</button>
      <button type="button" data-range="week" aria-pressed="${rangeMode==='week'}">未来一周</button>
      <button type="button" data-range="month" aria-pressed="${rangeMode==='month'}">月视图</button>
     </div>
     <div class="calDateNav">
      <div class="monthArrows">
       <button type="button" data-step="-1" ${prevDisabled?'disabled':''} aria-label="${prevLabel}" title="${prevLabel}"><i class="fa fa-angle-left" aria-hidden="true"></i></button>
       <button type="button" data-step="1" aria-label="${nextLabel}" title="${nextLabel}"><i class="fa fa-angle-right" aria-hidden="true"></i></button>
      </div>
      <h2 class="calRangeTitle">${esc(rangeTitle)}</h2>
      <button type="button" class="monthTodayBtn ${isAtToday?'is-today':''}" data-step="0" ${isAtToday?'disabled':''}>回到今天</button>
     </div>
    </div>
    <div class="calStatsBar" aria-label="当前范围计划统计">
     <span class="calStatChip">计划总数 <b>${totalCount}</b></span>
     <span class="calStatChip is-period">周期计划 <b>${periodicCount}</b></span>
     ${singleCount?`<span class="calStatChip is-single">单次计划 <b>${singleCount}</b></span>`:''}
    </div>
   </div>`;

  let bodyHtml='';
  if(rangeMode==='day'){
   bodyHtml=renderDaySchedule(startDate,byDate[startDate]||[]);
  }else if(rangeMode==='week'){
   const cols=[];
   for(let i=0;i<7;i++){
    const day=addDays(startDate,i);
    const info=dateInfo(day);
    const list=byDate[day]||[];
    const isToday=day===todayStr;
    const isWeekend=info.week==='周六'||info.week==='周日';
    cols.push(`<section class="calWeekCol ${isToday?'is-today':''} ${isWeekend?'is-weekend':''}" data-day="${day}">
      <header class="calWeekColHead">
       <div class="calWeekDate">
        <strong>${info.md}</strong>
        <span>${info.week}</span>
        ${isToday?'<em class="calTodayBadge">今天</em>':''}
       </div>
       <span class="calWeekCount ${list.length?'has-count':''}">${list.length}项</span>
      </header>
      <div class="calWeekColBody">
       ${list.length?list.map(e=>renderPlanCard(e,true)).join(''):'<div class="calWeekEmpty">暂无计划</div>'}
      </div>
     </section>`);
   }
   bodyHtml=`<div class="calWeekBoardWrap"><div class="calWeekBoard">${cols.join('')}</div></div>`;
  }else{
   const [y,m]=month.split('-').map(Number);
   const length=new Date(y,m,0).getDate();
   const offset=(new Date(y,m-1,1).getDay()+6)%7;
   function gridChip({p,day,time}){
    const isSingle=p.repeat==='once';
    const isMingyuan=originKey(p)==='mingyuan';
    const tpl=esc(p.template?.name||'未关联模板');
    const dev=esc(p.template?.device||'未指定设备');
    return `<button type="button" class="planSlot ${isSingle?'single':''} ${isMingyuan?'is-mingyuan':'is-anghong'}" data-plan="${esc(p.id)}" data-day="${day}" data-time="${time}" title="${time} · ${planName(p)} · ${kindLabel(p)} · 模板：${tpl} · 设备：${dev}">
     <span class="slotDot" aria-hidden="true"></span><time>${time}</time><span class="slotName"><strong>${planName(p)}</strong></span><em class="slotOrigin ${originKey(p)}">${isMingyuan?'明':'当'}</em>
    </button>`;
   }
   let grid=`<div class="monthGridWrap"><div class="monthGrid" style="--weeks:${Math.ceil((offset+length)/7)}">`+[...'一二三四五六日'].map((w,idx)=>`<b class="${idx>=5?'is-weekend':''}">周${w}</b>`).join('');
   const outside=(i,colIdx)=>`<div class="outside ${colIdx>=5?'is-weekend':''}"><span>${new Date(Date.UTC(y,m-1,i)).getUTCDate()}</span></div>`;
   for(let i=1-offset,c=0;i<=0;i++,c++)grid+=outside(i,c);
   for(let i=1;i<=length;i++){
    const day=month+'-'+pad(i),events=byDate[day]||[];
    const colIdx=(offset+i-1)%7;
    const hiddenCount=events.length>3?events.length-3:0;
    const more=hiddenCount?`<button type="button" class="dayMore" data-show-day="${day}">+${hiddenCount} 项<i class="fa fa-angle-right" aria-hidden="true"></i></button>`:'';
    const cls=['dayCell'];
    if(colIdx>=5)cls.push('is-weekend');
    if(day===todayStr)cls.push('currentDay');
    else if(day<todayStr)cls.push('pastDay');
    if(drawerOpen&&day===selectedDate)cls.push('selectedDay');
    grid+=`<div data-day="${day}" class="${cls.join(' ')}">
     <div class="dayHeading"><button type="button" class="dayNum" aria-label="${day}，${events.length} 条执行安排" data-day="${day}">${i}</button>${day===todayStr?'<span class="dayTodayText">今天</span>':''}</div>
     <div class="daySlots">${events.slice(0,3).map(gridChip).join('')}</div>${more}
    </div>`;
   }
   const trailing=Math.ceil((length+offset)/7)*7-(length+offset);
   for(let i=1;i<=trailing;i++){
    const colIdx=(offset+length+i-1)%7;
    grid+=outside(length+i,colIdx);
   }
   grid+='</div></div>';
   bodyHtml=grid;
  }

  panel.innerHTML=`${toolbar}<div class="calBodyRow"><div class="calMain">${bodyHtml}</div><div class="calScrim" data-close-drawer hidden></div><aside class="calDrawer" role="region" aria-label="计划执行详情" hidden></aside></div>${devicePopover}`;

  if(deviceMenuOpen)positionDevicePopover();

  const searchInput=$('calDeviceSearchInput');
  if(searchInput){
   searchInput.oninput=()=>{
    deviceQuery=searchInput.value;
    const listEl=$('calDevicePopList');
    if(listEl)listEl.innerHTML=renderDevicePopList(devices);
    const clr=panel.querySelector('[data-clear-device-search]');
    if(clr)clr.hidden=!deviceQuery;
   };
  }

  if(drawerOpen&&(selectedPlanId||selectedDate))renderDrawer();

  panel.onchange=function(e){
   const allChk=e.target.closest('input[data-device-all]');
   if(allChk){
    selectedDevices.clear();
    closeDrawer();
    signature='';
    render();
    return;
   }
   const optChk=e.target.closest('input[data-device-opt]');
   if(optChk){
    const dev=optChk.dataset.deviceOpt;
    if(optChk.checked)selectedDevices.add(dev);
    else selectedDevices.delete(dev);
    if(selectedDevices.size>=devices.length)selectedDevices.clear();
    closeDrawer();
    signature='';
    render();
   }
  };

  panel.onclick=function(e){
   if(e.target.closest('[data-close-drawer]')){closeDrawer();return}
   const toggleDev=e.target.closest('[data-toggle-device-menu]');
   if(toggleDev){
    deviceMenuOpen=!deviceMenuOpen;
    const pop=panel.querySelector('.calDevicePopover');
    if(pop){
     pop.hidden=!deviceMenuOpen;
     toggleDev.setAttribute('aria-expanded',String(deviceMenuOpen));
     if(deviceMenuOpen)positionDevicePopover();
    }
    return;
   }
   const devAct=e.target.closest('[data-device-action]');
   if(devAct){
    selectedDevices.clear();
    closeDrawer();
    signature='';
    render();
    return;
   }
   const clearSearch=e.target.closest('[data-clear-device-search]');
   if(clearSearch){
    deviceQuery='';
    const inp=$('calDeviceSearchInput');
    if(inp){inp.value='';inp.focus();}
    const listEl=$('calDevicePopList');
    if(listEl)listEl.innerHTML=renderDevicePopList(devices);
    clearSearch.hidden=true;
    return;
   }
   if(e.target.closest('.calDevicePopover'))return;

   const rangeBtn=e.target.closest('[data-range]');
   if(rangeBtn){
    closeDeviceMenu();
    const next=rangeBtn.dataset.range;
    if(next!==rangeMode){
     rangeMode=next;
     offsetDays=0;
     month=today().slice(0,7);
     closeDrawer();
     signature='';
     render();
    }
    return;
   }
   const stepBtn=e.target.closest('[data-step]');
   if(stepBtn&&!stepBtn.disabled){
    closeDeviceMenu();
    const step=Number(stepBtn.dataset.step);
    if(rangeMode==='month'){
     month=step===0?today().slice(0,7):shiftMonth(month,step);
    }else{
     const unit=rangeMode==='day'?1:7;
     offsetDays=step===0?0:Math.max(0,offsetDays+step*unit);
    }
    closeDrawer();
    signature='';
    render();
    return;
   }
   const stepDay=e.target.closest('[data-step-day]');
   if(stepDay&&selectedDate){
    const nextDate=addDays(selectedDate,Number(stepDay.dataset.stepDay));
    selectedDate=nextDate;
    selectedPlanId='';
    selectedTime='';
    if(rangeMode==='month'&&nextDate.slice(0,7)!==month){
     month=nextDate.slice(0,7);
     signature='';
     render();
    }else{
     renderDrawer();
    }
    return;
   }
   const showDay=e.target.closest('[data-show-day]');
   if(showDay){
    selectedDate=showDay.dataset.showDay;
    selectedPlanId='';
    selectedTime='';
    drawerOpen=true;
    renderDrawer();
    return;
   }
   const card=e.target.closest('.calPlanCard[data-plan],.calDayEvent[data-plan],.monthGrid .planSlot[data-plan],.timelineCard[data-plan]');
   if(card){
    closeDeviceMenu();
    selectedPlanId=card.dataset.plan;
    selectedDate=card.dataset.day||selectedDate;
    selectedTime=card.dataset.time||'';
    drawerOpen=true;
    renderDrawer();
    return;
   }
   const dayCell=e.target.closest('.monthGrid .dayCell[data-day],.monthGrid .dayNum[data-day]');
   if(dayCell){
    closeDeviceMenu();
    selectedDate=dayCell.dataset.day;
    selectedPlanId='';
    selectedTime='';
    drawerOpen=true;
    renderDrawer();
    return;
   }
   if(drawerOpen&&!e.target.closest('.calDrawer')){
    closeDrawer();
   }
  };
 }

 return {prepare,arrow:()=>sort===1?'-asc':sort===-1?'-desc':''};
}
