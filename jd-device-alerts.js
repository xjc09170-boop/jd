/* Today's body-alarm health status and preview popover for the device ledger prototype. */
(function(){
 function fmtDay(offsetDays){
  const dt=new Date(Date.now()+offsetDays*86400000);
  const y=dt.getFullYear(),m=String(dt.getMonth()+1).padStart(2,'0'),d=String(dt.getDate()).padStart(2,'0');
  return `${y}-${m}-${d}`;
 }
 const TODAY=fmtDay(0),YESTERDAY=fmtDay(-1);
 const examples={
  'DEV-DOG-2026-014':[
   {id:'D001',errorCode:'DEV-5001',rawErrorCode:'0xFF23',time:`${TODAY} 09:42:18`,message:'通信链路中断，设备心跳连接已丢失'},
   {time:`${TODAY} 09:38:05`,message:'关节电机温度偏高，请检查设备运行状态'},
   {time:`${YESTERDAY} 17:40:20`,message:'网络信号弱，视频回传不稳定'}
  ],
  'DEV-CAR-2026-006':[
   {id:'D002',errorCode:'DEV-5002',rawErrorCode:'0xFE15',time:`${TODAY} 08:32:00`,message:'触发系统急停告警，请确认现场安全'}
  ],
  'DEV-RB-2026-001':[
   {id:'D003',errorCode:'DEV-5003',rawErrorCode:'0xFF99',time:`${YESTERDAY} 16:45:00`,message:'定位信号异常，设备已安全停车'}
  ]
 };
 function isToday(timeStr){
  const s=String(timeStr||'').trim();
  return s.startsWith(TODAY)||s.startsWith(TODAY.replace(/-/g,'/'));
 }
 function records(device){
  const list=Array.isArray(device.alarms)?device.alarms:Array.isArray(device.recentAlarms)?device.recentAlarms:(examples[device.code]||[]);
  return list.map((a,index)=>({...a,time:String(a.time||a.timestamp||''),message:a.message||a.desc||a.content||'设备本体告警',_order:index})).sort((a,b)=>{const at=(Date.parse(a.time)||Date.parse(a.time.replace(/-/g,'/'))),bt=(Date.parse(b.time)||Date.parse(b.time.replace(/-/g,'/')));return Number.isFinite(at)&&Number.isFinite(bt)?bt-at:a._order-b._order});
 }
 function todayRecords(device){
  return records(device).filter(a=>isToday(a.time));
 }
 const active=a=>isToday(a.time);
 function isAlarm(device){
  if(!device||device.conn!=='在线')return false;
  if(device.alarmStatus==='normal')return false;
  if(device.alarmStatus==='alarm')return true;
  if(typeof device.hasAlarm==='boolean')return device.hasAlarm;
  return todayRecords(device).length>0;
 }
 let anchor=null,panel=null,timer;
 function hide(){
  clearTimeout(timer);
  if(!anchor)return;
  anchor.setAttribute('aria-expanded','false');
  anchor.removeAttribute('aria-controls');
  panel.remove();panel=null;anchor=null;
 }
 window.JDDeviceAlerts={records,todayRecords,active,isAlarm,hide};
 if(!document.getElementById('deviceLedgerPage'))return;

 function scheduleHide(){clearTimeout(timer);timer=setTimeout(hide,220)}
 function append(parent,tag,text){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 function show(button){
  clearTimeout(timer);
  if(anchor===button)return;
  hide();
  const d=devices.find(d=>String(d.id)===button.dataset.healthId);
  if(!d||!isAlarm(d))return;
  anchor=button;
  panel=document.createElement('section');
  panel.id='healthPreview';
  panel.setAttribute('aria-label',d.name+'今日本体告警');
  button.setAttribute('aria-controls',panel.id);
  button.setAttribute('aria-expanded','true');
  const alarms=todayRecords(d);
  const head=append(panel,'header','');
  append(head,'strong','今日本体告警');
  append(head,'small',d.name);
  if(!alarms.length)append(panel,'p','今日暂未上报告警明细');
  for(const alarm of alarms.slice(0,2)){
   const row=append(panel,'article','');
   append(row,'span',alarm.message);
   const meta=append(row,'div','');
   append(meta,'time',alarm.time||'时间未上报');
  }
  const link=append(panel,'a','前往识别中心查看历史告警');
  link.href='识别结果管理.html?deviceName='+encodeURIComponent(d.name)+'#device';
  link.onkeydown=e=>{if(e.key==='Tab'&&e.shiftKey){e.preventDefault();button.focus()}};
  panel.onpointerenter=()=>clearTimeout(timer);
  panel.onpointerleave=scheduleHide;
  panel.onfocusin=()=>clearTimeout(timer);
  panel.onfocusout=scheduleHide;
  document.body.append(panel);
  const r=button.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
  panel.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';
  panel.style.top=Math.max(10,r.bottom+8+h<=innerHeight-10?r.bottom+8:r.top-h-8)+'px';
 }
 document.addEventListener('pointerover',e=>{
  const button=e.target.closest('[data-health-id]');
  if(button)show(button);
 });
 document.addEventListener('pointerout',e=>{
  if(anchor?.contains(e.target)&&!anchor.contains(e.relatedTarget))scheduleHide();
 });
 document.addEventListener('focusin',e=>{if(e.target.matches('[data-health-id]'))show(e.target)});
 document.addEventListener('focusout',e=>{if(anchor===e.target)scheduleHide()});
 document.addEventListener('keydown',e=>{
  if(!anchor)return;
  if(e.key==='Escape'){e.stopPropagation();if(panel.contains(document.activeElement))anchor.focus();hide()}
  else if(e.key==='Tab'&&!e.shiftKey&&e.target===anchor&&panel.querySelector('a')){
   e.preventDefault();panel.querySelector('a').focus();
  }
 },true);
 document.addEventListener('pointerdown',e=>{if(anchor&&!anchor.contains(e.target)&&!panel.contains(e.target))hide()},true);
 document.addEventListener('scroll',e=>{if(panel&&!panel.contains(e.target))hide()},true);
 window.addEventListener('resize',hide);
 document.addEventListener('DOMContentLoaded',()=>renderRows(),{once:true});
})();
