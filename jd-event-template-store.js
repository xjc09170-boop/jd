/* Event template drafts are shared by the editor and list. */
(function(){
 const key='jd-event-templates-v1',copy=v=>JSON.parse(JSON.stringify(v));
 const deviceActions={
  '万为巡逻车 01':{id:'robot01',types:['speak','warning']},
  '九识无人车 01':{id:'agv03',types:['stay','speak','warning']}
 };
 const actionDefaults={
  stay:{name:'停留',params:{seconds:'30'}},
  speak:{name:'喊话',params:{content:'请远离危险区域，保持消防通道畅通',loops:'2',volume:'80'}},
  warning:{name:'警示灯',params:{seconds:'20'}}
 };
const seed=[
 {id:'TEMP-20261201-001',legacyId:'TEMP-001',name:'1号月台烟火告警处置',event:'烟火',device:'智元 D1 MAX 巡检狗 01',actions:['红蓝灯警示','喊话'],status:'on',updated:'2026-12-14 14:32'},
 {id:'TEMP-20261202-002',legacyId:'TEMP-002',name:'北门边界入侵处置',event:'边界入侵迹象',device:'万为巡逻车 01',actions:['喊话','警示灯'],status:'on',updated:'2026-12-13 10:18'},
 {id:'TEMP-20261204-003',legacyId:'TEMP-003',name:'消防通道违停劝离处置',event:'违停机动车迹象',device:'九识无人车 01',actions:['停留','喊话'],status:'off',updated:'2026-12-11 16:40'},
 {id:'TEMP-20261206-004',legacyId:'TEMP-004',name:'2号月台道路垃圾清扫处置',event:'道路垃圾',device:'有鹿清洁车 01',actions:['清洁'],status:'on',updated:'2026-12-10 09:20'}
];
 function removeLegacyPhoto(template){
  const labels=template.actions||[];
  const items=template.editorState?.items;
  const removed=index=>['photo','evidence'].includes(items?.[index]?.type)||['云台拍照','拍照','现场取证'].includes(labels[index]);
  template.actions=labels.filter((_,index)=>!removed(index));
  if(items)template.editorState.items=items.filter((_,index)=>!removed(index));
  if(!(items?template.editorState.items:template.actions).length&&template.status==='on')template.status='off';
  return template;
 }
 function normalizeWarningType(action){return action.type==='redblue'?{...action,type:'warning'}:action}
 function normalizeDeviceActions(template){
  const profile=deviceActions[template.device];
  if(!profile)return template;
  const existing=template.editorState?.items||(template.actions||[]).map(name=>({
   type:name==='红蓝灯警示'?'warning':profile.types.find(type=>actionDefaults[type].name===name)
  }));
  const items=existing.map(normalizeWarningType).filter(action=>profile.types.includes(action.type)).map(action=>{
   const defaults=actionDefaults[action.type].params;
   const params={...defaults,...action.params};
   if(action.type==='warning')delete params.mode;
   return {...action,params};
  });
  template.editorState={...template.editorState,device:profile.id,items};
  template.actions=items.map(action=>actionDefaults[action.type].name);
  if(!items.length&&template.status==='on')template.status='off';
  return template;
 }
 function getAll(){let list=copy(seed);try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))list=saved}catch(e){}list.forEach(t=>delete t.expectedMinutes);return list.map(t=>normalizeDeviceActions(removeLegacyPhoto({...t,legacyId:t.legacyId||t.id,id:JDTaskRules.observe(t.id)?t.id:JDTaskRules.number('TEMP','legacy:'+t.id),...(t.saveState==='draft'||t.status==='draft'?{status:'draft',saveState:'draft'}:{})})))}
 function write(list){localStorage.setItem(key,JSON.stringify(list))}
 function save(input){if(!input.name?.trim())throw Error('请填写模版名称');const list=getAll(),id=input.id||JDTaskRules.number('TEMP','new:'+Date.now()+':'+Math.random()),item={...copy(input),id,updated:new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}),name:input.name.trim()};if(item.saveState==='draft')item.status='draft';item.name=JDTaskRules.uniqueName(list,item.name,id,'模版名称');JDTaskRules.text(item.description,200,'模版说明',false);delete item.expectedMinutes;
  const profile=deviceActions[item.device];
  if(profile&&(item.editorState?.items||[]).some(action=>!profile.types.includes(normalizeWarningType(action).type)))throw Error('动作序列包含该设备不支持的动作');
  const enable=item.status==='on';
  normalizeDeviceActions(removeLegacyPhoto(item));
  if(enable&&!item.actions.length)throw Error('请至少配置一项处置动作后再启用');
  for(const a of item.editorState?.items||[])JDTaskRules.action(a.type,a.params);
  const i=list.findIndex(t=>t.id===id);if(i<0)list.push(item);else list[i]=item;write(list);return copy(item)}
 function setEnabled(id,on){const list=getAll(),t=list.find(t=>t.id===id);if(!t)throw Error('未找到模版');if(t.status==='draft'||t.saveState==='draft'){if(on)throw Error('草稿不能启用，请先正式保存');return copy(t)}if(on&&!t.actions.length)throw Error('请至少配置一项处置动作后再启用');t.status=on?'on':'off';write(list);return copy(t)}
 function hasPending(id){const t=getAll().find(t=>t.id===id);if(!t)return false;const ids=[t.id,t.legacyId,t.name];return JDTaskRules.runtime().concat(window.JDTaskResultSeed||[]).some(r=>r.type==='temp'&&ids.includes(r.templateId)&&['排队中','进行中','暂停中'].includes(r.status))}
 function remove(id){if(hasPending(id))throw Error('存在待完成的事件处置任务，无法删除');write(getAll().filter(t=>t.id!==id))}
 window.JDEventTemplateStore={getAll,save,setEnabled,remove,hasPending,actionTypes:device=>[...(deviceActions[device]?.types||[])],trigger(id,event){const t=getAll().find(t=>t.id===id);if(!t||t.status!=='on')throw Error('请选择已启用事件模版');if(!event?.location||!event?.coord)throw Error('事件缺少目标位置');return JDTaskRules.start({...t,online:event.online},{type:'temp',priority:event.priority??t.priority??1,navigationFailed:!!event.navigationFailed,location:event.location,coord:event.coord,map:event.map,mapId:event.mapId,mapVersionId:event.mapVersionId,mapVersion:event.mapVersion,scheduledAt:event.scheduledAt,steps:(t.editorState?.items||t.actions.map(name=>({type:name,params:{}}))).map((a,i)=>({name:t.actions?.[i]||a.type,params:a.params,...(a.type==='stay'?{type:a.type}:{})}))})}};
})();
