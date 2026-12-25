/* Device health status (realtime stream for Youlu/Jiushi, rolling 24h for Zhiyuan/Wanwei). */
(function(){
 function fmtOffset(hoursAgo){
  const dt=new Date(Date.now()-hoursAgo*3600000);
  const y=dt.getFullYear(),m=String(dt.getMonth()+1).padStart(2,'0'),d=String(dt.getDate()).padStart(2,'0');
  const hh=String(dt.getHours()).padStart(2,'0'),mm=String(dt.getMinutes()).padStart(2,'0'),ss=String(dt.getSeconds()).padStart(2,'0');
  return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
 }
 const STREAM_VENDORS=new Set(['有鹿','九识']);
 const examples={
  'DEV-DOG-2026-014':[
   {id:'D001',errorCode:'DEV-5001',rawErrorCode:'0xFF23',time:fmtOffset(2.5),message:'右前腿关节电机过温故障（0xFF23）'},
   {time:fmtOffset(5),message:'电池 BMS 采样异常，请检查电池模块'},
   {time:fmtOffset(30),message:'IMU 姿态传感器校准异常'}
  ],
  'DEV-CAR-2026-006':[
   {id:'D002',errorCode:'DEV-5002',rawErrorCode:'0xFE15',time:fmtOffset(4),message:'触发系统急停告警，请确认现场安全'}
  ],
  'DEV-RB-2026-001':[
   {id:'D003',errorCode:'DEV-5003',rawErrorCode:'0xFF99',time:fmtOffset(0.3),message:'碰撞停车保护触发，车辆已安全驻停',active:true}
  ],
  'DEV-CLEAN-2026-021':[
   {id:'D004',errorCode:'DEV-5004',rawErrorCode:'0xFD02',time:fmtOffset(0.8),message:'集尘盒已满，到达卸尘点等待倾倒',active:true}
  ]
 };
 function isStreamDevice(device){
  if(!device)return false;
  return STREAM_VENDORS.has(device.vendor)||device.type==='清洁车'||device.type==='无人车';
 }
 function parseTime(timeStr){
  const s=String(timeStr||'').trim();
  const t=Date.parse(s)||Date.parse(s.replace(/-/g,'/'));
  return Number.isFinite(t)?t:NaN;
 }
 function isWithin24h(timeStr){
  const t=parseTime(timeStr);
  if(!Number.isFinite(t))return false;
  const diff=Date.now()-t;
  return diff>=0&&diff<=24*3600000;
 }
 function records(device){
  const list=Array.isArray(device.alarms)?device.alarms:Array.isArray(device.recentAlarms)?device.recentAlarms:(examples[device.code]||[]);
  return list.map((a,index)=>({...a,time:String(a.time||a.timestamp||''),message:a.message||a.desc||a.content||'设备本体告警',_order:index})).sort((a,b)=>{const at=parseTime(a.time),bt=parseTime(b.time);return Number.isFinite(at)&&Number.isFinite(bt)?bt-at:a._order-b._order});
 }
 function activeRecords(device){
  const list=records(device);
  if(isStreamDevice(device)){
   return list.filter(a=>a.active===true||a.status==='active');
  }
  return list.filter(a=>isWithin24h(a.time));
 }
 const active=a=>a.active===true||a.status==='active'||isWithin24h(a.time);
 function isAlarm(device){
  if(!device||device.conn!=='在线')return false;
  if(device.alarmStatus==='normal')return false;
  if(device.alarmStatus==='alarm')return true;
  if(typeof device.hasAlarm==='boolean')return device.hasAlarm;
  return activeRecords(device).length>0;
 }
 let anchor=null,panel=null,timer;
 function hide(){
  clearTimeout(timer);
  if(!anchor)return;
  anchor.setAttribute('aria-expanded','false');
  anchor.removeAttribute('aria-controls');
  panel.remove();panel=null;anchor=null;
 }
 window.JDDeviceAlerts={records,activeRecords,isStreamDevice,active,isAlarm,hide};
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
  const stream=isStreamDevice(d);
  const title=stream?'当前实时故障':'近 24 小时本体告警';
  panel=document.createElement('section');
  panel.id='healthPreview';
  panel.setAttribute('aria-label',d.name+title);
  button.setAttribute('aria-controls',panel.id);
  button.setAttribute('aria-expanded','true');
  const alarms=activeRecords(d);
  const head=append(panel,'header','');
  append(head,'strong',title);
  append(head,'small',d.name);
  if(!alarms.length)append(panel,'p','暂未上报告警明细');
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
