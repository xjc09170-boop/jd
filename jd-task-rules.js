/* Shared prototype business rules. Production references and scheduling remain server-owned. */
(function(){
 'use strict';
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
 const idKey='jd-task-business-numbers-v2';let memory=read(idKey,{counters:{},ids:{}});
 const now=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai',hour12:false});
 function number(prefix,key,date=now()){
  memory=read(idKey,memory);memory.counters||={};memory.ids||={};const token=prefix+':'+key;
  if(memory.ids[token])return memory.ids[token];
  const day=String(date).slice(0,10).replaceAll('-','');if(!/^\d{8}$/.test(day))throw Error('编号日期无效');
  const n=(memory.counters[prefix]||0)+1;memory.counters[prefix]=n;
  const id=prefix+'-'+day+'-'+String(n).padStart(3,'0');memory.ids[token]=id;write(idKey,memory);return id;
 }
 function observe(id){const m=/^(TASK|PLAN|TEMP|RESULT)-\d{8}-(\d{3,})$/.exec(id||'');if(m){memory=read(idKey,memory);memory.counters[m[1]]=Math.max(memory.counters[m[1]]||0,+m[2]);write(idKey,memory)}return !!m}
 function text(value,max,label,required=true){const v=String(value??'').trim();if(required&&!v)throw Error('请填写'+label);if(Array.from(v).length>max)throw Error(label+'最多'+max+'个字符');return v}
 function integer(value,min,max,label){const n=Number(value);if(value===null||typeof value==='boolean'||String(value??'').trim()===''||!Number.isInteger(n)||n<min||n>max)throw Error(label+'须为'+min+'至'+max+'的整数');return n}
 const presetTexts=Object.freeze([
    '请让一下，谢谢',
    '注意安全，请勿靠近',
    '前方施工，请绕行',
    '紧急撤离，请速离开',
    '任务执行中，请等待',
    '收到，已了解'
  ]);
 function action(type,p={},global=false){
  if(type==='tts'&&!presetTexts.includes(p.content))throw Error('请选择已有播报内容');
  if(p.content!==undefined)text(p.content,['speech','shout','speak'].includes(type)?50:200,['speech','shout','speak'].includes(type)?'播报内容':'通知内容');
  if(p.target!==undefined)text(p.target,50,'通知对象');
  for(const [k,v] of Object.entries(p)){
   if(['duration','seconds'].includes(k)&&!global)integer(v,1,type==='cargo'?600:3600,'时长（秒）');
   if(['count','loops'].includes(k)&&!global)integer(v,1,type==='photo'?20:99,'次数');
   if(['volume','brightness'].includes(k))integer(v,0,100,k==='volume'?'音量':'亮度');
  }
  return true;
 }
 function deviceCapabilities(device){const kind=typeof device==='string'?device:device?.deviceKey;if(kind!=='dog')return {speed:false,returnCharge:false};return {speed:true,returnCharge:true,...(device.capabilities||{})}}
 function siteEvidencePlan(){
  // Prototype camera profile. Use the selected device's calibrated limits and field of view during integration.
  const minPan=-165,maxPan=165,horizontalFov=90,targetOverlap=0.2;
  const count=Math.ceil(360/(horizontalFov*(1-targetOverlap)));
  const step=360/count,first=(minPan+maxPan)/2-(count-1)*step/2;
  return {count,horizontalFov,panAngles:Array.from({length:count},(_,index)=>first+index*step)};
 }
 function uniqueName(list,name,id,label){const value=text(name,50,label);if(list.some(x=>x.id!==id&&String(x.name||'').trim()===value))throw Error(label+'已存在，请更换名称');return value}
 function routeValid(points=[]){
  const identity=p=>p.mapPointId||p.poiId||p.semanticId||(Array.isArray(p.pos)?p.pos.join(','):p.name);
  for(let i=1;i<points.length;i++)if(identity(points[i])===identity(points[i-1]))throw Error('相邻点位不能是同一点位，请调整路线');return true;
 }
 function algorithmsValid(global=[],segments={}){const all=new Set(global);if(Object.values(segments).some(s=>(s.algorithms||[]).some(id=>all.has(id))))throw Error('全程与路段不能配置同一算法，请先移除冲突算法');return true}
 function parallelActionsValid(actions,scope){
  const types=new Set(),algorithms=new Set();
  for(const action of actions){
   if(action.type==='ai'){
    for(const id of action.params?.algorithms||[]){
     if(algorithms.has(id))throw Error(scope+'不能重复配置同一算法');
     algorithms.add(id);
    }
   }else{
    if(types.has(action.type))throw Error(scope+'不能重复配置同一动作');
    types.add(action.type);
   }
  }
 }
 const runtimeKey='jd-task-runtime-records-v1',queueKey='jd-task-pending-queue-v1',groupsKey='jd-task-execution-groups-v1';
 const copy=v=>JSON.parse(JSON.stringify(v));
 const active=s=>['进行中','暂停中'].includes(s);
 const priority=r=>Number.isFinite(Number(r.priority??r.templateSnapshot?.priority))?Number(r.priority??r.templateSnapshot?.priority):1;
 function normalizeRecord(r){if(['未执行','排队中'].includes(r.status)){r.status='执行失败';r.reason=r.reason||'本次任务未能开始执行';r.remainingLoopsStopped=true;r._nextScheduled=true}if(r.status==='异常中止')r.status='执行失败';return r}
 function runtime(){return read(runtimeKey,[]).map(normalizeRecord)}
 function lockPlan(r){if(!r.planId||!r.singleUse)return;const plans=read('jd-task-plans-v1',[]),p=plans.find(p=>p.id===r.planId);if(p){p.enabled=false;p.completedOnce=true;p._completedScheduleSignature=JSON.stringify([p.mode,p.repeat,p.date,p.times,p.weekDays,p.monthDays]);write('jd-task-plans-v1',plans)}}
 function buildRecord(template,options){
  const temp=options.type==='temp',areas=copy(template.cleanAreas||[]),date=options.missed?options.scheduledAt||now():now();
  const key=(temp?'temp':'fixed')+':runtime:'+Date.now()+':'+Math.random().toString(36).slice(2,8);
  const points=temp?[{pointName:options.location||'事件目标点位',coord:options.coord||{x:55,y:45},atPoint:[],transit:[]}]:areas.length?areas.map((a,i)=>({pointName:a.name,coord:{x:20+i*20,y:35+i*8},atPoint:[],transit:[]})):(template.points||[]).map(p=>({id:p.id,pointName:p.name,type:p.type,configuredActions:copy(p.actions||[]),coord:{x:p.pos?.[0]??50,y:p.pos?.[1]??50},atPoint:[],transit:[]}));
  return {key,type:temp?'temp':'fixed',origin:options.origin==='mingyuan'?'mingyuan':'anghong',recordId:number('RESULT',key,date),sourceId:key,name:options.name||template.name,templateId:template.id,templateSnapshot:copy(template),expectedMinutes:template.expectedMinutes??null,planId:options.planId,executionGroup:options.executionGroup,round:options.round||1,loopCount:options.loopCount||1,map:options.map||template.map||'—',mapId:options.mapId||template.mapId,mapVersionId:options.mapVersionId||template.mapVersionId,mapVersion:options.mapVersion||template.mapVersion||'',device:template.device,createdAt:date,priority:options.priority??template.priority??1,start:'—',end:'—',duration:'—',status:'待判定',reason:'',totalPoints:temp?1:points.length,successPoints:0,points,alerts:[],recognitions:[],steps:copy(options.steps||[]).map(s=>({...s,status:'未执行'})),workKind:areas.length?'cleaning':'patrol',cleanAreas:areas.map(a=>({...a,status:'待执行'})),singleUse:!!options.singleUse,actionsState:'未执行',navigationStatus:temp?'未出发':null,eventLocation:options.location||'',scheduledAt:options.scheduledAt||null,globalActions:copy(template.globalActions||[])};
 }
 function enqueue(group,list,queue){const round=group.nextRound++,options={...group.options,executionGroup:group.id,round,loopCount:group.count};const r=buildRecord(group.template,options);list.push(r);queue.push({key:r.key,template:copy(group.template),options});return r}
 function externalBusy(device,list){const patches=read('jd-unified-task-result-state-v1',{}).records||{};return (window.JDTaskResultSeed||[]).some(seed=>seed.device===device&&!list.some(r=>r.key===seed.key)&&['进行中','暂停中'].includes(patches[seed.key]?.status||seed.status))}
 const conditionsKey='jd-task-device-conditions-v1';
 function updateDeviceConditions(device,patch={}){if(!device)return;const all=read(conditionsKey,{});all[device]={...(all[device]||{}),...copy(patch),checkedAt:now()};write(conditionsKey,all)}
 function preflight(job,r){
  if(job.options.missed)return '定时服务漏触发';
  const t=job.template,all=read(conditionsKey,{}),latest=all[t.deviceCode]||all[t.device]||{},device=read('jd-platform-devices-v1',[]).find(d=>t.deviceCode?d.code===t.deviceCode:d.name===t.device);
  // Defaults are prototype samples; a real backend must obtain fresh device responses.
  const online=typeof latest.online==='boolean'?latest.online:device?device.conn==='在线':t.online!==false;
  if(!online)return '设备离线';
  if(latest.localized===false||['failed','失败','定位失败'].includes(latest.localizationStatus))return '设备定位无效';
  if(latest.targetReachable===false)return '目标位置不可达';
  const catalog=window.JDTaskMapCatalog;
  if(t.deviceKey&&catalog){try{catalog.assertSelection(t.deviceKey,r.mapId,r.mapVersionId,t.deviceCode)}catch(e){return '执行前校验失败：'+e.message}}
  if(t.deviceKey==='patrol'&&latest.mapVersionId&&latest.mapVersionId!==r.mapVersionId)return '设备当前地图版本与任务配置不一致';
  if(t.deviceKey==='patrol'&&latest.mapId&&latest.mapId!==r.mapId)return '设备当前地图与任务配置不一致';
  return job.options.navigationFailed?'导航失败':'';
 }
 function stopAfterFailure(r,groups){if(r.status==='执行失败'){const g=groups[r.executionGroup];if(g){g.stopRemaining=true;g.stopReason='本轮执行失败，停止剩余轮次'}}}
 function actionStepOutcome(step){
  const value=String(step.resultStatus??step.status??step.result??'').trim().toLowerCase();
  if(['success','succeeded','completed','成功','执行成功','已完成'].includes(value))return '成功';
  if(['failed','failure','error','失败','执行失败'].includes(value))return '失败';
  return '';
 }
 function finishSimulatedActions(r){
  (r.points||[]).forEach(p=>{if(!(p.configuredActions||[]).length)return;const receipts=p.actionResults||p.atPoint||[];p.actionResults=p.configuredActions.map((a,i)=>{
   const receipt=(a.id?receipts.find(x=>x.actionId===a.id||x.id===a.id):null)||(receipts.length===p.configuredActions.length?receipts[i]:null);
   if(receipt&&['success','failed','failure','error','成功','失败','已完成','执行失败'].includes(receipt.resultStatus||receipt.status||receipt.result))return copy(receipt);
   return {actionId:a.id,type:a.type,resultStatus:'success',time:now(),simulated:true};
  })});
  (r.steps||[]).forEach(s=>{if(!actionStepOutcome(s)){s.status='已完成';s.simulated=true}});
 }
 function launch(job,list,groups){const r=list.find(r=>r.key===job.key);if(!r||r.status!=='待判定')return;const reason=preflight(job,r);r.preflightCheckedAt=now();
  if(reason){r.status='执行失败';r.reason=reason;r.failureAt=now();r.end='—';r.simulationEndsAt=null;stopAfterFailure(r,groups);return}
  r.status='进行中';r.start=now();r.startedAt=Date.now();r.simulationEndsAt=Date.now()+(job.options.simulationDurationMs||15000);r.actionsState='持续执行';r.navigationStatus=r.type==='temp'?'自动导航至事件位置':null;
 }
 // Legacy waiting records become retained non-executed instances, never a backlog.
 function migrateQueue(list,queue,groups){for(const r of list)if(['排队中','未执行'].includes(r.status)){normalizeRecord(r);r.reason=r.reason||'本次任务未能开始执行';r._nextScheduled=true;const g=groups[r.executionGroup];if(g)g.stopRemaining=true}for(const r of list){const g=groups[r.executionGroup];if(r.remainingLoopsStopped&&g)g.stopRemaining=true}return queue.filter(j=>list.some(r=>r.key===j.key&&r.status==='待判定'))}
 function occupants(device,list){const patches=read('jd-unified-task-result-state-v1',{}).records||{};return [...list,...(window.JDTaskResultSeed||[]).filter(s=>!list.some(r=>r.key===s.key)).map(s=>({...s,...patches[s.key]}))].filter(r=>r.device===device&&active(r.status))}
 function stopForPriority(r,groups){const stamp=now();r.status='已取消';r.reason='被高优先级任务打断，本次执行已停止';r.interruptedByPriority=true;r.remainingLoopsStopped=true;r.end=stamp;r.canceledAt=stamp;r.actionsState='已停止';r.simulationEndsAt=null;r._nextScheduled=true;(r.steps||[]).forEach(s=>{if(!['已完成','成功','失败','执行失败'].includes(s.status))s.status='未执行'});(r.cleanAreas||[]).forEach(a=>{if(!['已完成','成功','失败','执行失败','success','completed','failed'].includes(a.status))a.status='未执行'});
  if(r.startedAt)r.duration=Math.max(0,Math.round((Date.now()-r.startedAt-(r.pausedMs||0)-(r.pausedAt?Date.now()-r.pausedAt:0))/1000))+'秒';
  const g=groups[r.executionGroup];if(g){g.stopRemaining=true;g.stopReason=r.reason}lockPlan(r);
  const cache=read('jd-unified-task-result-state-v1',{records:{}});cache.records||={};cache.records[r.key]={...r};write('jd-unified-task-result-state-v1',cache);
 }
 function dispatch(job,list,groups){const r=list.find(r=>r.key===job.key);if(!r||r.status!=='待判定')return;
  const failure=preflight(job,r);if(failure){launch(job,list,groups);return}
  const busy=occupants(r.device,list);if(busy.some(other=>priority(other)>=priority(r))){r.status='执行失败';r.failureAt=now();r.reason=busy.some(other=>priority(other)>priority(r))?'设备正在执行高优先级任务，本次任务未执行':'设备正在执行同优先级任务，本次任务未执行';r.actionsState='未执行';r._nextScheduled=true;r.remainingLoopsStopped=true;(r.cleanAreas||[]).forEach(a=>a.status='未执行');const g=groups[r.executionGroup];if(g)g.stopRemaining=true;lockPlan(r);return}
  busy.forEach(other=>stopForPriority(other,groups));launch(job,list,groups);
 }
 function canResume(r){return !r.interruptedByPriority&&!occupants(r.device,runtime()).some(other=>other.key!==r.key)}
 function saveState(list,queue,groups){write(runtimeKey,list);write(queueKey,queue);write(groupsKey,groups)}
 function refresh(){
  const list=runtime(),groups=read(groupsKey,{}),t=Date.now();let queue=migrateQueue(list,read(queueKey,[]),groups);
  for(const r of list){
   if(['进行中','暂停中'].includes(r.status)&&r.startedAt)r.duration=Math.max(0,Math.round((t-r.startedAt-(r.pausedMs||0)-(r.status==='暂停中'?t-r.pausedAt:0))/1000))+'秒';
   if(r.status==='进行中'&&r.type==='temp'&&t-r.startedAt-(r.pausedMs||0)>=5000&&r.navigationStatus!=='已到达'){r.navigationStatus='已到达';r.successPoints=1}
   if(r.status==='进行中'&&r.simulationEndsAt&&t>=r.simulationEndsAt){r.status='已完成';r.end=now();r.successPoints=r.totalPoints;r.duration=Math.max(1,Math.round((t-r.startedAt-(r.pausedMs||0))/1000))+'秒';r.actionsState='已结束';if(r.type==='temp'){r.navigationStatus='已到达';}r.cleanAreas?.forEach(a=>a.status='已完成');finishSimulatedActions(r)}
  }
  // Append the next round behind jobs already waiting, using the original snapshot.
  for(const r of list.slice())if(!active(r.status)&&r.status!=='待判定'&&!r._nextScheduled){r._nextScheduled=true;stopAfterFailure(r,groups);const g=groups[r.executionGroup];if(r.status==='已完成'&&g&&!g.canceled&&!g.stopRemaining&&g.nextRound<=g.count)enqueue(g,list,queue);else if(!g||((g.nextRound>g.count||g.canceled||g.stopRemaining)&&!list.some(x=>x.executionGroup===g.id&&active(x.status))))lockPlan(r)}
  for(const job of queue)dispatch(job,list,groups);
  for(const r of list){const g=groups[r.executionGroup];if(!active(r.status)&&g&&(g.nextRound>g.count||g.canceled||g.stopRemaining)&&!list.some(x=>x.executionGroup===g.id&&active(x.status)))lockPlan(r)}
  saveState(list,[],groups);return list;
 }
 function start(template,options={}){
  refresh();const id='execution:'+Date.now()+':'+Math.random().toString(36).slice(2,8),count=options.type==='temp'?1:integer(options.loopCount||1,1,99,'循环次数'),groups=read(groupsKey,{}),list=runtime(),queue=read(queueKey,[]);
  const group={id,template:copy(template),options:copy(options),count,nextRound:1,canceled:false};groups[id]=group;const first=enqueue(group,list,queue);saveState(list,queue,groups);return refresh().find(r=>r.key===first.key);
 }
 function control(key,operation,expectedStatus){const list=refresh(),r=list.find(x=>x.key===key);if(!r)return null;
  if(expectedStatus&&r.status!==expectedStatus)throw Error('任务状态已变化，请刷新后重新操作');
  const groups=read(groupsKey,{});let queue=read(queueKey,[]);
  if(operation==='pause'&&r.status==='进行中'){r.status='暂停中';r.pausedAt=Date.now();r.actionsState='已暂停'}
  else if(operation==='resume'&&r.status==='暂停中'){if(!canResume(r))throw Error('设备正在执行其他任务，当前无法继续');const delta=Date.now()-r.pausedAt;r.pausedMs=(r.pausedMs||0)+delta;r.simulationEndsAt+=delta;r.status='进行中';r.actionsState='持续执行'}
  else if(operation==='cancel'&&active(r.status)){const waiting=r.status==='排队中';const paused=r.status==='暂停中'?Date.now()-(r.pausedAt||Date.now()):0;if(r.startedAt)r.duration=Math.max(0,Math.round((Date.now()-r.startedAt-(r.pausedMs||0)-paused)/1000))+'秒';r.status='已取消';r.canceledAt=now();r.end=waiting?'—':r.canceledAt;r.actionsState='已停止';r.reason=waiting?'执行前取消':'用户取消本次作业';r._nextScheduled=true;const g=groups[r.executionGroup];if(g)g.canceled=true;queue=queue.filter(job=>job.options.executionGroup!==r.executionGroup);lockPlan(r)}
  else return null;saveState(list,queue,groups);refresh();return r;
 }
 function cancelPlan(planId){const list=refresh(),groups=read(groupsKey,{});for(const g of Object.values(groups))if(g.options.planId===planId)g.stopRemaining=true;for(const r of list)if(r.planId===planId&&r.status==='排队中'){r.status='已取消';r.canceledAt=now();r.end='—';r.reason='关联计划已删除';r.actionsState='未执行';r._nextScheduled=true}saveState(list,read(queueKey,[]).filter(j=>j.options.planId!==planId),groups);refresh()}
 function roundProgress(r){const list=runtime().filter(x=>x.executionGroup&&x.executionGroup===r.executionGroup),g=read(groupsKey,{})[r.executionGroup],total=r.loopCount||g?.count||1,ended=list.filter(x=>!active(x.status)).length;return {total,round:r.round||1,remaining:r.remainingLoopsStopped||g?.canceled||g?.stopRemaining?0:Math.max(0,total-ended),stopped:!!(r.remainingLoopsStopped||g?.canceled||g?.stopRemaining)}}
 window.addEventListener?.('jd-device-telemetry',e=>{const p=e.detail||{},code=p.deviceCode||window.JDTaskMapCatalog?.codes[p.device]||p.deviceName||p.device;if(code)updateDeviceConditions(code,{...(typeof p.online==='boolean'?{online:p.online}:{}),...(p.status?{localized:p.status==='success',localizationStatus:p.status}:{}),...(p.mapId||p.map?{mapId:p.mapId||p.map}:{}),...(p.mapVersionId?{mapVersionId:p.mapVersionId}:{}),...(typeof p.targetReachable==='boolean'?{targetReachable:p.targetReachable}:{})})});
 window.JDTaskRules={normalizeRecord,actionStepOutcome,priority,canResume,updateDeviceConditions,deviceCapabilities,siteEvidencePlan,presetTexts,number,observe,now,text,integer,action,uniqueName,routeValid,algorithmsValid,parallelActionsValid,read,write,runtime:refresh,start,control,cancelPlan,roundProgress,queue:()=>[]};
})();
