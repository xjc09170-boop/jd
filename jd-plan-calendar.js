function setupPlanCalendar({rule,esc,render}){
 const $=id=>document.getElementById(id);
 const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
 let active=false,signature='',sort=0;
 let rangeMode='week'; // 'day' (未来一天) | 'week' (未来一周)
 let offsetDays=0;     // >= 0, offset from today
 let selectedDevice='';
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
 const dateInfo=dateStr=>{
  const d=new Date(dateStr+'T00:00:00Z');
  const y=d.getUTCFullYear(),m=d.getUTCMonth()+1,day=d.getUTCDate();
  const week='周'+'日一二三四五六'[d.getUTCDay()];
  const fullWeek='星期'+'日一二三四五六'[d.getUTCDay()];
  return {y,m,day,week,fullWeek,short:`${m}月${day}日`,md:`${m}/${day}`,full:`${y}年${m}月${day}日`};
 };

 const TIME_SLOTS=[
  {key:'dawn',label:'凌晨',range:'00:00 - 06:00',start:'00:00',end:'06:00'},
  {key:'morning',label:'上午',range:'06:00 - 12:00',start:'06:00',end:'12:00'},
  {key:'afternoon',label:'下午',range:'12:00 - 18:00',start:'12:00',end:'18:00'},
  {key:'night',label:'夜间',range:'18:00 - 24:00',start:'18:00',end:'24:00'}
 ];

 // Used by list view "下次执行时间" column (keeps exact future semantics)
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

 // Expand all scheduled occurrences of plan p within [startDate, endDate] inclusive
 function occurrencesInRange(p,startDate,endDate){
  if(!p.enabled||p.mode!=='scheduled'||p.status==='draft'||p.completedOnce||!p.times?.length)return [];
  const first=p.repeat==='once'?p.date:(p.startDate||today());
  if(!first)return [];
  const scanStart=first>startDate?first:startDate;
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

 function planAreaText(p){
  const t=p.template;
  if(!t)return '—';
  if(Array.isArray(t.cleanAreas)&&t.cleanAreas.length){
   const names=t.cleanAreas.map(a=>a.name).filter(Boolean);
   if(names.length)return names.slice(0,2).join('、')+(names.length>2?` 等${names.length}区`:'');
  }
  if(Array.isArray(t.points)&&t.points.length){
   const names=[...new Set(t.points.map(pt=>pt.name).filter(Boolean))];
   if(names.length)return names.slice(0,2).join('、')+(names.length>2?` 等${names.length}处`:'');
  }
  return t.map||'—';
 }

 const kindLabel=p=>p.repeat==='once'?'单次计划':'周期计划';
 const shortKind=p=>p.repeat==='once'?'单次':'周期';
 const planName=p=>esc(p.name||p.template?.name||'未命名计划');
 const kindTag=(p,full=false)=>`<span class="calKind ${p.repeat==='once'?'single':''}">${full?kindLabel(p):shortKind(p)}</span>`;
 const originKey=p=>p.origin==='mingyuan'?'mingyuan':'anghong';
 const originLabel=p=>originKey(p)==='mingyuan'?'明源云':'当虹';
 const originTag=p=>`<span class="calOriginTag ${originKey(p)}">${originLabel(p)}</span>`;

 function closeDrawer(){
  drawerOpen=false;selectedDate='';selectedPlanId='';selectedTime='';
  panel.querySelectorAll('.is-active').forEach(el=>el.classList.remove('is-active'));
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
  if(!show)closeDrawer();
  signature='';
  render();
 }

 $('listView').onclick=()=>switchView(false);
 $('calendarView').onclick=()=>switchView(true);
 $('planMode').onchange=()=>$('treeSearchBtn').click();
 $('mapTaskTree').addEventListener('click',e=>{if(e.target.closest('#nextSort')){sort=sort===1?-1:1;$('treeSearchBtn').click()}});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&active&&drawerOpen){e.preventDefault();closeDrawer();}
 });

 function renderDrawer(){
  const drawer=panel.querySelector('.calDrawer');
  const scrim=panel.querySelector('.calScrim');
  if(!drawer)return;
  if(!drawerOpen||!selectedPlanId){
   drawer.hidden=true;
   if(scrim)scrim.hidden=true;
   panel.classList.remove('drawer-open');
   return;
  }
  const p=currentAllPlans.find(r=>r.id===selectedPlanId);
  if(!p){closeDrawer();return}
  const info=dateInfo(selectedDate||today());
  const isToday=(selectedDate||today())===today();
  const isSingle=p.repeat==='once';
  const end=isSingle?'执行后结束':p.endMode==='date'?'截至 '+p.endDate:p.endMode==='count'?`共 ${p.endCount} 次（已启动 ${p.startedCount||0} 次）`:'永不结束';
  const fields=[
   {label:'关联任务模板',val:p.template?.name||'—',full:true,icon:'fa-file-text-o'},
   {label:'执行区域',val:planAreaText(p),full:true,icon:'fa-map-marker'},
   {label:'执行规则',val:rule(p),full:true,icon:'fa-repeat'},
   {label:'执行设备',val:p.template?.device||'未指定设备',icon:'fa-microchip'},
   {label:'关联地图',val:p.template?.map||'—',icon:'fa-map-o'},
   {label:'循环次数',val:(p.loopCount||1)+' 次',icon:'fa-refresh'},
   {label:'结束条件',val:end,icon:'fa-flag-checkered'}
  ];
  drawer.innerHTML=`<header class="calDrawerHead">
    <div class="calHeadTitleWrap"><h2 style="font-size:15px">计划执行详情</h2></div>
    <button type="button" class="calIconBtn calCloseBtn" data-close-drawer aria-label="关闭抽屉" title="关闭 (Esc)"><i class="fa fa-times" aria-hidden="true"></i></button>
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
    <button type="button" class="calFootSecondary" data-close-drawer>关闭</button>
    <a class="calFootPrimary" href="编辑任务计划.html?id=${encodeURIComponent(p.id)}"><i class="fa fa-pencil" aria-hidden="true"></i>编辑计划</a>
   </footer>`;
  drawer.setAttribute('aria-label',p.name||info.full);
  drawer.hidden=false;
  if(scrim)scrim.hidden=false;
  panel.classList.add('drawer-open');

  panel.querySelectorAll('.calPlanCard').forEach(card=>{
   const match=card.dataset.plan===selectedPlanId&&card.dataset.day===selectedDate&&card.dataset.time===selectedTime;
   card.classList.toggle('is-active',match);
  });
 }

 function renderPlanCard(entry,compact=false){
  const {p,day,time}=entry;
  const isSingle=p.repeat==='once';
  const tpl=esc(p.template?.name||'未关联模板');
  const area=esc(planAreaText(p));
  const isActive=drawerOpen&&selectedPlanId===p.id&&selectedDate===day&&selectedTime===time;
  return `<button type="button" class="calPlanCard ${isSingle?'single':'period'} ${compact?'is-compact':''} ${isActive?'is-active':''}" data-plan="${esc(p.id)}" data-day="${day}" data-time="${time}">
    <div class="calCardTop">
     <time class="calCardTime"><i class="fa fa-clock-o" aria-hidden="true"></i>${time}</time>
     ${kindTag(p,true)}
    </div>
    <div class="calCardTitle" title="${planName(p)}">${planName(p)}</div>
    <div class="calCardMeta">
     <span title="关联任务模板：${tpl}"><i class="fa fa-file-text-o" aria-hidden="true"></i><em>模板：</em>${tpl}</span>
     <span title="执行区域：${area}"><i class="fa fa-map-marker" aria-hidden="true"></i><em>区域：</em>${area}</span>
    </div>
   </button>`;
 }

 function prepare(rows){
  rows.forEach(p=>p.next=nextOccurrence(p));
  if(sort)rows.sort((a,b)=>!a.next?Number(!!b.next):!b.next?-1:sort*a.next.localeCompare(b.next));
  if(!active)return;

  const allPlans=getAllPlans(rows);
  currentAllPlans=allPlans;
  const devices=getDeviceList(allPlans);
  const todayStr=today();

  if(!selectedDevice||!devices.some(d=>d.name===selectedDevice)){
   const preferred=devices.find(d=>allPlans.some(p=>p.enabled&&p.mode==='scheduled'&&p.status!=='draft'&&p.template?.device===d.name));
   selectedDevice=(preferred||devices[0])?.name||'';
  }

  const startDate=addDays(todayStr,offsetDays);
  const spanDays=rangeMode==='day'?1:7;
  const endDate=addDays(startDate,spanDays-1);

  const devicePlans=allPlans.filter(p=>p.template?.device===selectedDevice);
  const key=JSON.stringify([todayStr,rangeMode,offsetDays,selectedDevice,devicePlans.map(({template,...p})=>p)]);
  if(signature===key)return;
  signature=key;

  const entries=[];
  for(const p of devicePlans){
   entries.push(...occurrencesInRange(p,startDate,endDate));
  }
  entries.sort((a,b)=>a.day.localeCompare(b.day)||a.time.localeCompare(b.time));

  const byDate={};
  for(let i=0;i<spanDays;i++)byDate[addDays(startDate,i)]=[];
  for(const e of entries)(byDate[e.day]??=[]).push(e);
  currentEntriesByDate=byDate;

  const totalCount=entries.length;
  const periodicCount=entries.filter(e=>e.p.repeat!=='once').length;
  const singleCount=totalCount-periodicCount;

  const startInfo=dateInfo(startDate),endInfo=dateInfo(endDate);
  const rangeTitle=rangeMode==='day'
   ? `${startInfo.full} ${startInfo.week}${startDate===todayStr?'（今天）':''}`
   : `${startInfo.short} - ${endInfo.short}`;

  const deviceOptions=devices.length
   ? devices.map(d=>`<option value="${esc(d.name)}" ${d.name===selectedDevice?'selected':''}>${esc(d.name)}${d.meta?'（'+esc(d.meta)+'）':''}</option>`).join('')
   : '<option value="">暂无可用设备</option>';

  const toolbar=`<div class="calToolbar">
    <div class="calToolbarLeft">
     <label class="calDevicePicker">
      <span class="calDeviceLabel"><i class="fa fa-microchip" aria-hidden="true"></i>执行设备</span>
      <select id="calDeviceSelect" aria-label="选择执行设备">${deviceOptions}</select>
     </label>
     <div class="calRangeSwitch" role="group" aria-label="时间范围切换">
      <button type="button" data-range="day" aria-pressed="${rangeMode==='day'}">未来一天</button>
      <button type="button" data-range="week" aria-pressed="${rangeMode==='week'}">未来一周</button>
     </div>
     <div class="calDateNav">
      <div class="monthArrows">
       <button type="button" data-step="-1" ${offsetDays<=0?'disabled':''} aria-label="${rangeMode==='day'?'前一天':'上一周'}" title="${rangeMode==='day'?'前一天':'上一周'}"><i class="fa fa-angle-left" aria-hidden="true"></i></button>
       <button type="button" data-step="1" aria-label="${rangeMode==='day'?'后一天':'下一周'}" title="${rangeMode==='day'?'后一天':'下一周'}"><i class="fa fa-angle-right" aria-hidden="true"></i></button>
      </div>
      <h2 class="calRangeTitle">${esc(rangeTitle)}</h2>
      <button type="button" class="monthTodayBtn ${offsetDays===0?'is-today':''}" data-step="0" ${offsetDays===0?'disabled':''}>回到今天</button>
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
   const dayList=byDate[startDate]||[];
   bodyHtml=`<div class="calDayTimelineWrap"><div class="calDayTimeline">
     ${TIME_SLOTS.map(slot=>{
      const slotItems=dayList.filter(e=>e.time>=slot.start&&e.time<slot.end);
      return `<section class="calTimeBand ${slotItems.length?'has-items':'is-empty'}">
        <div class="calTimeBandAxis">
         <strong>${slot.label}</strong>
         <span>${slot.range}</span>
         ${slotItems.length?`<em>${slotItems.length} 项</em>`:''}
        </div>
        <div class="calTimeBandBody">
         ${slotItems.length?`<div class="calTimeBandGrid">${slotItems.map(e=>renderPlanCard(e,false)).join('')}</div>`:'<div class="calBandEmpty">该时间段暂无执行计划</div>'}
        </div>
       </section>`;
     }).join('')}
    </div></div>`;
  }else{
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
        <strong>${info.short}</strong>
        <span>${info.week}</span>
        ${isToday?'<em class="calTodayBadge">今天</em>':''}
       </div>
       <span class="calWeekCount ${list.length?'has-count':''}">${list.length} 项</span>
      </header>
      <div class="calWeekColBody">
       ${list.length?list.map(e=>renderPlanCard(e,true)).join(''):'<div class="calWeekEmpty">暂无计划</div>'}
      </div>
     </section>`);
   }
   bodyHtml=`<div class="calWeekBoardWrap"><div class="calWeekBoard">${cols.join('')}</div></div>`;
  }

  panel.innerHTML=`<div class="calMain">${toolbar}${bodyHtml}</div><div class="calScrim" data-close-drawer hidden></div><aside class="calDrawer" role="region" aria-label="计划执行详情" hidden></aside>`;

  const deviceSelect=$('calDeviceSelect');
  if(deviceSelect){
   deviceSelect.onchange=()=>{
    selectedDevice=deviceSelect.value;
    closeDrawer();
    signature='';
    render();
   };
  }

  if(drawerOpen&&selectedPlanId)renderDrawer();

  panel.onclick=function(e){
   if(e.target.closest('[data-close-drawer]')){closeDrawer();return}
   const rangeBtn=e.target.closest('[data-range]');
   if(rangeBtn){
    const next=rangeBtn.dataset.range;
    if(next!==rangeMode){
     rangeMode=next;
     offsetDays=0;
     closeDrawer();
     signature='';
     render();
    }
    return;
   }
   const stepBtn=e.target.closest('[data-step]');
   if(stepBtn&&!stepBtn.disabled){
    const step=Number(stepBtn.dataset.step);
    const unit=rangeMode==='day'?1:7;
    offsetDays=step===0?0:Math.max(0,offsetDays+step*unit);
    closeDrawer();
    signature='';
    render();
    return;
   }
   const card=e.target.closest('.calPlanCard[data-plan]');
   if(card){
    selectedPlanId=card.dataset.plan;
    selectedDate=card.dataset.day;
    selectedTime=card.dataset.time;
    drawerOpen=true;
    renderDrawer();
   }
  };
 }

 return {prepare,arrow:()=>sort===1?'-asc':sort===-1?'-desc':''};
}
