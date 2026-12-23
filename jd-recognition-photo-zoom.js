(function(){
 'use strict';
 const selector='[data-recognition-photo]';
 const initialized=new WeakSet();

 function mount(host){
  if(initialized.has(host))return;
  initialized.add(host);
  const toolbar=document.createElement('div');
  toolbar.className='jd-recognition-photo-tools';
  toolbar.setAttribute('role','group');
  toolbar.setAttribute('aria-label','抓拍图缩放');
  toolbar.hidden=true;
  toolbar.innerHTML='<button type="button" aria-label="缩小图片" title="缩小图片">−</button><button type="button" aria-label="恢复原大小" title="恢复原大小">100%</button><button type="button" aria-label="放大图片" title="放大图片">+</button>';
  host.append(toolbar);
  const [minus,reset,plus]=toolbar.querySelectorAll('button');
  let image,source='',scale=1,x=0,y=0,drag=null;
  const minScale=1,maxScale=4,step=.25;

  function bound(value,limit){return Math.max(-limit,Math.min(limit,value))}
  function paint(){
   if(!image)return;
   if(image.naturalWidth&&image.naturalHeight){
    const width=host.clientWidth,height=host.clientHeight;
    const fit=Math.min(image.clientWidth/image.naturalWidth,image.clientHeight/image.naturalHeight);
    x=bound(x,Math.max(0,(image.naturalWidth*fit*scale-width)/2));
    y=bound(y,Math.max(0,(image.naturalHeight*fit*scale-height)/2));
   }
   image.style.transform=scale===1?'':'translate('+x+'px,'+y+'px) scale('+scale+')';
   host.classList.toggle('jd-photo-zoomed',scale>1);
   minus.disabled=scale===minScale;
   plus.disabled=scale===maxScale;
   const percentage=Math.round(scale*100)+'%';
   if(reset.textContent!==percentage)reset.textContent=percentage;
  }
  function resetView(){
   scale=1;x=0;y=0;drag=null;
   host.classList.remove('jd-photo-dragging');
   paint();
  }
  function refresh(){
   const next=host.querySelector('img');
   const nextSource=next?.getAttribute('src')||'';
   const visible=!!(nextSource&&next.naturalWidth&&getComputedStyle(next).display!=='none');
   if(next!==image||nextSource!==source||!visible){
    image=next;source=nextSource;resetView();
   }
   toolbar.hidden=!visible;
   if(visible){
    if(toolbar.parentNode!==host)host.append(toolbar);
    paint();
   }
  }
  function zoom(delta){
   if(toolbar.hidden)return;
   scale=Math.max(minScale,Math.min(maxScale,scale+delta));
   if(scale===1)resetView();
   else paint();
  }
  minus.onclick=()=>zoom(-step);
  plus.onclick=()=>zoom(step);
  reset.onclick=resetView;
  host.addEventListener('wheel',event=>{
   if(toolbar.hidden||toolbar.contains(event.target)||event.ctrlKey||!event.deltaY)return;
   if(event.deltaY>0&&scale===minScale||event.deltaY<0&&scale===maxScale)return;
   event.preventDefault();
   zoom(event.deltaY<0?step:-step);
  },{passive:false});
  host.addEventListener('pointerdown',event=>{
   if(scale===1||toolbar.contains(event.target)||event.button!==0||!event.isPrimary)return;
   event.preventDefault();
   host.setPointerCapture(event.pointerId);
   drag={id:event.pointerId,x:event.clientX-x,y:event.clientY-y};
   host.classList.add('jd-photo-dragging');
  });
  host.addEventListener('pointermove',event=>{
   if(drag?.id!==event.pointerId)return;
   x=event.clientX-drag.x;y=event.clientY-drag.y;paint();
  });
  function endDrag(event){
   if(drag?.id!==event.pointerId)return;
   drag=null;
   host.classList.remove('jd-photo-dragging');
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(event,endDrag);
  host.addEventListener('dragstart',event=>event.preventDefault());
  host.addEventListener('load',refresh,true);
  host.addEventListener('error',refresh,true);
  host.addEventListener('recognition-photo-reset',()=>{resetView();refresh()});
  new MutationObserver(refresh).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
  refresh();
 }

 document.querySelectorAll(selector).forEach(mount);
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType!==1)continue;
   if(node.matches(selector))mount(node);
   node.querySelectorAll(selector).forEach(mount);
  }
 }).observe(document.body,{subtree:true,childList:true});
})();
