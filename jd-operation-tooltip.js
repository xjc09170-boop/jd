/* Shared viewport tooltip: outside table clipping and above sticky headers. */
(function(){
 if(window.JDOperationTooltip)return;
 const tip=document.createElement('div');tip.id='jd-operation-tooltip';tip.setAttribute('role','tooltip');tip.setAttribute('popover','manual');tip.hidden=true;
 let target=null,timer=null;const renderers=new Map();
 function init(){document.body.appendChild(tip);document.documentElement.classList.add('jd-operation-tips')}
 function hide(){clearTimeout(timer);if(target){const ids=(target.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==tip.id);if(ids.length)target.setAttribute('aria-describedby',ids.join(' '));else target.removeAttribute('aria-describedby')}target=null;try{if(tip.matches(':popover-open'))tip.hidePopover()}catch(e){}tip.hidden=true}
 function show(button){
  if(button===target&&!tip.hidden)return;
  hide();if(button.disabled)return;
  const label=button.getAttribute('data-tooltip')||button.getAttribute('title');if(!label?.trim())return;
  // Native title bubbles would duplicate the shared tooltip.
  if(button.hasAttribute('title')){if(!button.hasAttribute('data-tooltip'))button.setAttribute('data-tooltip',label);button.removeAttribute('title')}
  target=button;
  timer=setTimeout(()=>{
   if(!target||!target.isConnected)return hide();
   const r=target.getBoundingClientRect();if(!r.width||!r.height)return hide();
   const renderer=renderers.get(target.dataset.tooltipRenderer);tip.replaceChildren();tip.dataset.variant=renderer?target.dataset.tooltipRenderer:'';if(renderer){const content=renderer(target);if(content instanceof Node)tip.appendChild(content);else tip.textContent=label}else tip.textContent=label;tip.hidden=false;
   try{tip.showPopover()}catch(e){}
   const w=tip.offsetWidth,h=tip.offsetHeight,pad=8,gap=9;
   const left=Math.max(pad,Math.min(innerWidth-w-pad,r.left+r.width/2-w/2));
   const above=r.top-h-gap>=pad;
   const top=above?r.top-h-gap:Math.min(innerHeight-h-pad,r.bottom+gap);
   tip.dataset.side=above?'top':'bottom';tip.style.left=left+'px';tip.style.top=Math.max(pad,top)+'px';
   tip.style.setProperty('--tip-arrow-x',Math.max(10,Math.min(w-10,r.left+r.width/2-left))+'px');
   const ids=(target.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);target.setAttribute('aria-describedby',[...new Set([...ids,tip.id])].join(' '));
  },100);
 }
 const selector='[data-tooltip],button[title]';
 function control(node){return node instanceof Element?node.closest(selector):null}
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const button=control(e.target);if(button&&!button.contains(e.relatedTarget))show(button)});
 document.addEventListener('pointerout',e=>{if(target&&target.contains(e.target)&&!target.contains(e.relatedTarget))hide()});
 document.addEventListener('focusin',e=>{const button=control(e.target);if(button)show(button)});
 document.addEventListener('focusout',e=>{if(target&&target.contains(e.target))hide()});
 document.addEventListener('pointerdown',hide,true);document.addEventListener('click',hide,true);
 document.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);window.addEventListener('blur',hide);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 window.JDOperationTooltip={hide,show,registerRenderer:(name,render)=>{if(typeof render==='function')renderers.set(name,render)}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
