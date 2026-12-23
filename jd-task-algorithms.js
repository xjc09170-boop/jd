/* Shared algorithm catalog for current fixed-task configuration. */
(function(){
 const global=[['roadWaste','路面垃圾识别','识别路面散落垃圾',.2,'edge'],['roadWater','路面积水识别','识别路面积水情况',.2,'edge'],['illegalParking','禁停区违停机动车识别','识别禁停区内违停的机动车',.2,'edge']];
 const point=[['intrusion','边界入侵识别','识别人员进入设定边界',.2,'edge'],['smoking','抽烟识别','识别现场抽烟行为',.2,'edge'],['overflow','垃圾桶溢出识别','识别垃圾桶满溢情况',.2,'edge'],['fire','烟火识别','识别烟雾与明火',.2,'edge'],['temperature','温度识别','识别目标温度，可选填上下限',.2,'edge']];
 point.push(...global);
 const roiAlgorithms=new Set(['intrusion','overflow']);
 const aliases={water:'roadWater',parking:'illegalParking',waste:'overflow'};
 function pointForDevice(deviceKey){
  return point.filter(([id])=>id!=='temperature'||['dog','unmanned'].includes(deviceKey));
 }
 function clean(values,scope,deviceKey){
  const catalog=scope==='global'?global:pointForDevice(deviceKey);
  const allowed=new Set(catalog.map(([id])=>id));
  return [...new Set((values||[]).map(id=>aliases[id]||id).filter(id=>allowed.has(id)))];
 }
 function normalize(t){
  if(!['dog','patrol','unmanned'].includes(t.deviceKey))return t;
  t.algorithms=clean(t.algorithms,'global');
  const keepAction=action=>t.deviceKey!=='patrol'||action.type!=='light';
  if(t.deviceKey==='patrol'&&t.globalActions)t.globalActions=t.globalActions.filter(keepAction);
  for(const p of t.points||[]){
   p.actions=(p.actions||[]).filter(action=>keepAction(action)&&action.type!=='evidence').flatMap(a=>{
    if(a.type!=='ai')return [a];
    const algorithms=clean(a.params?.algorithms,'point',t.deviceKey).filter(id=>!t.algorithms.includes(id));
    if(!algorithms.length)return [];
    const params={...a.params,algorithms};
    if(!algorithms.includes('temperature'))delete params.temperature;
    return [{...a,params,summary:window.JDTaskCameraControls?.summary('ai',params,point)||a.summary}];
   });
  }
  for(const segment of Object.values(t.segments||{})){
   segment.algorithms=clean(segment.algorithms,'global');
   segment.actions=(segment.actions||[]).filter(keepAction).flatMap(a=>{
    if(a.type!=='ai')return [a];
    const algorithms=clean(a.params?.algorithms,'global');
    return algorithms.length?[{...a,params:{...a.params,algorithms}}]:[];
   });
  }
  return t;
 }
 window.JDTaskAlgorithms={global,point,pointForDevice,clean,normalize,roiAlgorithms};
})();
