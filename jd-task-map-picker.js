(function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 window.JDTaskMapPicker={create({getDevice,getSelection,onChoose}){
  const catalog=JDTaskMapCatalog,trigger=document.getElementById('rp-map-trigger'),label=document.getElementById('rp-map-label'),version=document.getElementById('rp-map-version'),hint=document.getElementById('rp-map-hint'),sync=document.getElementById('rp-map-sync');
  const dialog=document.createElement('dialog');dialog.id='rp-map-dialog';dialog.setAttribute('aria-labelledby','rp-map-dialog-title');
  dialog.innerHTML='<header><h2 id="rp-map-dialog-title">选择关联地图</h2><button type="button" data-close aria-label="关闭地图选择">×</button></header><div class="task-map-search"><input type="search" placeholder="搜索地图名称或编号" aria-label="搜索地图名称或编号"></div><div class="task-map-stages"><section class="task-map-choices" aria-label="选择地图"></section></div><footer><span class="task-map-summary" aria-live="polite"></span><button type="button" data-cancel>取消</button><button type="button" data-confirm>确认选择</button></footer>';
  document.body.append(dialog);const query=dialog.querySelector('input'),list=dialog.querySelector('.task-map-choices'),confirm=dialog.querySelector('[data-confirm]');let pending=null,selectedMap=null,owner=null;
  function renderChoices(){
   const key=getDevice(),choices=catalog.choices(key),search=query.value.trim().toLowerCase();
   // Each map is one selectable item with its available version attached.
   const maps=Array.from(new Set(choices.map(p=>p.mapId))).map(id=>choices.find(p=>p.mapId===id&&p.versionId===pending?.versionId)||choices.find(p=>p.mapId===id));
   const visible=maps.filter(p=>(p.mapName+' '+p.mapCode).toLowerCase().includes(search));
   list.innerHTML=(visible.map(p=>'<button type="button" class="task-map-group '+(p.mapId===selectedMap?'is-selected':'')+'" data-map-id="'+esc(p.mapId)+'" aria-pressed="'+(p.mapId===selectedMap)+'"><span><b>'+esc(p.mapName)+'</b><small>'+esc(p.mapCode)+'</small></span><span class="task-map-attached-version">'+esc(p.version)+'</span></button>').join('')||'<p class="task-map-empty">'+(search?'没有匹配的地图':'暂无可用地图')+'</p>');
   list.querySelectorAll('[data-map-id]').forEach(b=>b.onclick=()=>{selectedMap=b.dataset.mapId;pending=maps.find(p=>p.mapId===selectedMap);renderChoices()});
   confirm.disabled=!pending||!catalog.valid(key,pending.mapId,pending.versionId);
   dialog.querySelector('.task-map-summary').textContent=pending?pending.mapName+' · '+pending.version:'请选择地图';
  }
  query.oninput=renderChoices;
  trigger.onclick=()=>{if(getDevice()==='patrol')return;owner=trigger;const selected=getSelection();pending=catalog.pair(selected.mapId,selected.versionId);selectedMap=pending?.mapId||null;query.value='';renderChoices();trigger.setAttribute('aria-expanded','true');dialog.showModal();query.focus()};
  dialog.querySelector('[data-close]').onclick=dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
  confirm.onclick=()=>{if(!pending)return;try{const p=catalog.assertSelection(getDevice(),pending.mapId,pending.versionId);dialog.close();onChoose(p)}catch(e){pending=null;renderChoices();dialog.querySelector('.task-map-summary').textContent=e.message}};
  dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');if(owner?.isConnected)owner.focus({preventScroll:true})});
  sync.onclick=()=>{const p=catalog.current();if(p)onChoose(p)};
  function render(){const key=getDevice(),s=getSelection(),p=catalog.pair(s.mapId,s.versionId),ok=catalog.valid(key,s.mapId,s.versionId);label.textContent=p?.mapName||'请选择关联地图';version.textContent=p?'版本 '+p.version:'版本随地图自动带入';trigger.disabled=key==='patrol';if(trigger.disabled){trigger.style.setProperty('background','#f5f6f8','important');trigger.style.setProperty('border-color','transparent','important');trigger.style.setProperty('color','#697586','important')}else{['background','border-color','color'].forEach(k=>trigger.style.removeProperty(k))}trigger.classList.toggle('is-automatic',key==='patrol');sync.hidden=true;
   if(key==='patrol'){const now=catalog.current();hint.textContent=!now?'暂未获取到设备当前地图，无法保存':ok?'':'设备当前使用 '+now.mapName+' · '+now.version+'，请同步';sync.hidden=ok||!now}
   else hint.textContent=ok?'':(key==='dog'?'当前地图版本不可用，请重新选择':'请选择关联地图');
   hint.hidden=!hint.textContent;hint.classList.toggle('is-warning',!ok);trigger.setAttribute('aria-label',(key==='patrol'?'设备当前关联地图':'选择关联地图')+'：'+label.textContent+'，'+version.textContent);
  }
  return {render,dialog};
 }};
})();
