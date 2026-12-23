/* Prototype PTZ state lives behind directional controls, without numeric form fields. */
(function(){
  'use strict';
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const number=v=>Number.isFinite(Number(v))?Number(v):0;
  function create(feed){
    let pose={pan:0,tilt:0,zoom:1};
    function render(){const scene=feed?.querySelector('.rp-camera-scene');if(!scene)return;scene.style.transform=`scale(${1.12*pose.zoom}) translate(${-pose.pan/30}%, ${pose.tilt/20}%)`;scene.style.transition='transform .15s ease'}
    function reset(params={}){pose={pan:clamp(number(params.pan),-180,180),tilt:clamp(number(params.tilt),-90,90),zoom:clamp(number(params.zoom)||1,1,20)};render()}
    function move(direction){if(direction==='home'){pose.pan=0;pose.tilt=0}else if(direction==='left')pose.pan=clamp(pose.pan-5,-180,180);else if(direction==='right')pose.pan=clamp(pose.pan+5,-180,180);else if(direction==='up')pose.tilt=clamp(pose.tilt+5,-90,90);else if(direction==='down')pose.tilt=clamp(pose.tilt-5,-90,90);render()}
    function zoom(direction){if(direction==='in')pose.zoom=clamp(pose.zoom+.25,1,20);else if(direction==='out')pose.zoom=clamp(pose.zoom-.25,1,20);render()}
    return {reset,move,zoom,snapshot:()=>({...pose})};
  }
  function summary(type,params={},algorithms=[]){
    const names=(params.algorithms||[]).map(id=>algorithms.find(a=>a[0]===id)?.[1]).filter(Boolean);
    const parts=[names.join('、')];
    if(params.executionSource!=='platform')parts.push(params.ptzSource==='point'?'使用点位已记录角度':'自行设置云台角度 · 镜头缩放');
    if(type==='ai'){
      if(params.roi||Object.keys(params.rois||{}).length)parts.push('ROI 已配置');
      if(params.temperature?.min!=null)parts.push('下限 '+params.temperature.min+' °C');
      if(params.temperature?.max!=null)parts.push('上限 '+params.temperature.max+' °C');
    }
    return parts.filter(Boolean).join(' · ');
  }
  function refreshSummaries(points,algorithms){(points||[]).forEach(p=>(p.actions||[]).forEach(a=>{if(['photo','ai'].includes(a.type))a.summary=summary(a.type,a.params,algorithms)}))}
  window.JDTaskCameraControls={create,summary,refreshSummaries};
})();
