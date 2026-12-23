/* A point-bound angle is separate from robot heading and per-action manual PTZ. */
(function(){
 'use strict';
 function pose(value){if(!value||['pan','tilt','zoom'].some(k=>value[k]==null||String(value[k]).trim()===''||!Number.isFinite(Number(value[k]))))return null;const pan=Number(value.pan),tilt=Number(value.tilt),zoom=Number(value.zoom);return pan>=-180&&pan<=180&&tilt>=-90&&tilt<=90&&zoom>=1&&zoom<=20?{pan,tilt,zoom}:null}
 function create({host,kind,camera,getPoint,getRecordedAngle,onChange}){
  const field=document.createElement('section');field.className='rp-angle-source';field.setAttribute('role','radiogroup');field.setAttribute('aria-labelledby','rp-'+kind+'-angle-source-title');
  field.innerHTML='<span class="rp-angle-source-title" id="rp-'+kind+'-angle-source-title">云台角度来源</span><div class="rp-angle-source-options"><label><input type="radio" name="rp-'+kind+'-angle-source" value="manual" checked><span>自行设置</span></label><label><input type="radio" name="rp-'+kind+'-angle-source" value="point"><span>使用点位已记录角度</span></label></div><p class="rp-angle-source-hint" role="status" aria-live="polite"></p>';
  const modal=host.closest('.rp-modal-layer'),surface=modal.querySelector('.rp-modal');surface.insertBefore(field,surface.querySelector('[data-arrival]'));const hint=field.querySelector('p');let source='manual',manual={pan:0,tilt:0,zoom:1};
  const recorded=()=>pose(getRecordedAngle(getPoint()));
  function applyRecorded(){const angle=recorded();if(angle)camera.reset({...camera.snapshot(),...angle});return angle}
  function render(ready){const angle=recorded(),missing=source==='point'&&!angle;modal.dataset.angleSource=source;field.dataset.source=source;field.dataset.missing=String(missing);const message=source==='manual'?'通过 PTZ 控制调整水平与俯仰角度':angle?'水平 '+angle.pan+'° · 俯仰 '+angle.tilt+'° · 缩放 '+angle.zoom+'× · 已读取': '当前点位未完整记录云台角度与缩放倍率，请选择自行设置';if(hint.textContent!==message)hint.textContent=message;const description=modal.querySelector('.rp-modal>header span'),copy=kind==='photo'?(source==='point'?'使用点位已记录角度，可填写拍照备注后直接保存':'通过 PTZ 控制和镜头缩放调整拍照画面'):(source==='point'?'使用点位已记录角度，可配置识别算法':'调整识别画面、选择算法，并为需要关注局部的算法配置 ROI');if(description&&description.textContent!==copy)description.textContent=copy;
   field.querySelectorAll('input').forEach(input=>input.checked=input.value===source);
   modal.querySelectorAll('[data-ptz],[data-ai-ptz],[data-zoom],[data-ai-zoom]').forEach(button=>{button.disabled=!ready||source==='point';button.title=source==='point'?'使用点位已记录角度，无需手动调整':button.getAttribute('aria-label')||''});
   if(source==='point')modal.querySelectorAll('#rp-draw-roi,#rp-clear-roi').forEach(button=>button.disabled=true);
   const save=modal.querySelector(kind==='photo'?'#rp-save-photo':'#rp-save-ai');save.disabled=source==='point'?missing:!ready;const algorithmHint=modal.querySelector('.rp-algorithms-below .rp-side-title>span'),algorithmCopy=source==='point'&&!modal.hasAttribute('data-platform-point')?'可多选':'可多选；边界入侵和垃圾桶溢出需绘制 ROI';if(algorithmHint&&algorithmHint.textContent!==algorithmCopy)algorithmHint.textContent=algorithmCopy;
  }
  field.querySelectorAll('input').forEach(input=>input.onchange=()=>{if(!input.checked||input.value===source)return;if(source==='manual')manual=camera.snapshot();source=input.value;if(source==='point')applyRecorded();else camera.reset(manual);onChange();});
  return {reset(params={}){source=params.ptzSource==='point'?'point':'manual';manual=camera.snapshot();if(source==='point')applyRecorded();render(false)},render,isRecorded:()=>source==='point',valid:()=>source!=='point'||!!recorded(),snapshot(){if(source==='manual')return {...camera.snapshot(),ptzSource:'manual'};const angle=recorded();if(!angle)throw Error('当前点位未记录云台角度');return {...angle,ptzSource:'point',ptzPointId:getPoint()?.mapPointId||getPoint()?.id,pointPtzSnapshot:{...angle}}}};
 }
 window.JDTaskAngleSource={create};
})();
