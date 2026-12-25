/* Device-owned map preview and prototype activation/localization state. */
(function(){
 'use strict';
 const storageKey='jd-task-map-catalog-v1';
 let getDevice=null,selection=null,draft=null,detailTab='maps',boundCode=null,mapResizeObserver=null,stopAimTracking=null;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pairKey=p=>p?p.mapId+'|'+p.versionId:'';
 const notify=message=>window.toast?.(message);
 function device(){const current=getDevice?.();return current?{...current,...JDPlatformDevices.read().find(d=>d.code===current.code)}:null}
 function owned(d,data){
  const receipts=data.deliveries.filter(r=>r.deviceCode===d.code&&r.status==='success');
  const active=data.currentMaps[d.code];
  return data.maps.flatMap(map=>{
   const versions=(map.versions||[]).filter(version=>receipts.some(r=>r.mapId===map.id&&r.versionId===version.id));
   const version=(active?.mapId===map.id&&versions.find(v=>v.id===active.versionId))||versions[0];
   return version?[{mapId:map.id,mapName:map.name,versionId:version.id,version:version.name,preview:version.previewUrl||map.previewUrl||'园区地图.jpeg'}]:[];
  });
 }
 function state(d){const data=JDTaskMapCatalog.data(),maps=owned(d,data),saved=data.currentMaps[d.code],active=saved?maps.find(m=>pairKey(m)===pairKey(saved))||null:maps[0]||null,stored=data.localizations?.[d.code];const localization=active&&stored&&pairKey(stored)===pairKey(active)?stored:{status:active?'failed':'unknown'};return {data,maps,active,localization}}
 function commit(code,change){const data=JDTaskMapCatalog.data();change(data);try{localStorage.setItem(storageKey,JSON.stringify(data))}catch(e){notify('保存失败，请稍后重试');return false}window.dispatchEvent(new CustomEvent('jd-device-map-changed',{detail:{deviceCode:code}}));return true}
 const livePositions={
  'DEV-RB-2026-001':{mapName:'马驹桥园区·园区总图',x:540,y:255,heading:42,area:'北门应急物资待命区'},
  'DEV-RB-2026-002':{mapName:'马驹桥园区·园区总图',x:310,y:410,heading:180,area:'园区南侧充电桩 02'},
  'DEV-CAR-2026-006':{mapName:'马驹桥园区·园区总图',x:685,y:345,heading:125,area:'西侧消防通道充电位'},
  'DEV-CLEAN-2026-021':{mapName:'马驹桥园区·园区总图',x:430,y:320,heading:260,area:'1号仓库主通道'}
 };
 function liveInfo(d){
  const data=window.JDTaskMapCatalog?.data?.();
  const base=livePositions[d.code]||{mapName:'马驹桥园区·园区总图',x:500,y:310,heading:0,area:d.pos||'园区主干道'};
  const defaultMap=data?.maps?.[0];
  const preview=defaultMap?.versions?.[0]?.previewUrl||defaultMap?.previewUrl||'园区地图.jpeg';
  return {mapName:base.mapName||defaultMap?.name||'马驹桥园区·园区总图',preview,x:base.x,y:base.y,heading:base.heading,area:d.pos||base.area};
 }
 function section(d){if(!d||d.type==='固定摄像头')return '';return '<section class="section full dog-device-maps" id="dogDeviceMaps"><div class="section-head"><h3>'+(d.type==='巡检狗'?'设备地图':'实时位置')+'</h3><span class="dog-maps-section-note">'+(d.type==='巡检狗'?'预览与激活设备已有地图':'查看设备当前所在地图与实时位置')+'</span></div><div id="dogDeviceMapContent"></div></section>'}
 function renderLiveOnly(host,d){
  const online=d.conn==='在线',info=liveInfo(d);
  host.innerHTML=`<div class="dog-maps-layout is-live-only"><div class="dog-map-preview"><div class="dog-map-preview-head"><div><b>${esc(info.mapName)}</b><span>${esc(info.area)}</span></div><span class="dog-map-status ${online?'active':''}">${online?'实时定位中':'设备离线'}</span></div><div class="dog-map-stage" id="dogMapStage" aria-label="${esc(info.mapName)}实时位置"><div class="dog-map-canvas" id="dogMapCanvas"><img src="${esc(info.preview)}" alt="${esc(info.mapName)}" draggable="false"><div id="dogMapPose"><span class="dog-map-pose ${online?'is-live':'is-offline'}" style="left:${info.x/10}%;top:${info.y/6.2}%;--dog-heading:${info.heading}deg" aria-label="${esc(d.name)}当前位置"><i class="fa fa-location-arrow" aria-hidden="true"></i></span><span class="robot-live-pose-label" style="left:${info.x/10}%;top:${info.y/6.2}%">${esc(d.name)}</span></div></div></div><div class="dog-map-preview-foot"><span class="dog-localization-status"><i class="fa ${online?'fa-check-circle':'fa-info-circle'}" aria-hidden="true"></i>${online?'定位正常':'设备离线 · 显示最后上报位置'}</span><span>坐标 X ${info.x.toFixed(1)} · Y ${info.y.toFixed(1)}</span><small>更新于 ${esc(d.last||'刚刚')}</small></div></div></div>`;
  const stage=document.getElementById('dogMapStage'),img=document.querySelector('#dogMapCanvas img');
  if(stage&&img){img.onload=fitMapCanvas;mapResizeObserver=new ResizeObserver(fitMapCanvas);mapResizeObserver.observe(stage);fitMapCanvas()}
 }
 function render(){
  stopAimTracking?.();stopAimTracking=null;
  const host=document.getElementById('dogDeviceMapContent'),d=device();if(!host||!d||d.type==='固定摄像头')return;
  const current=getDevice?.();if(current&&current.conn!==d.conn){current.conn=d.conn;window.renderRows?.()}const header=document.getElementById('deviceHeaderStatus');if(header&&window.deviceHeaderStatus)header.innerHTML=window.deviceHeaderStatus(d);
  document.querySelectorAll('[data-dog-task-count]').forEach(el=>el.textContent=(d.upcomingTasks||[]).length);
  mapResizeObserver?.disconnect();mapResizeObserver=null;
  if(d.type!=='巡检狗'){renderLiveOnly(host,d);return}
  const view=state(d);if(selection?.code!==d.code||!view.maps.some(m=>pairKey(m)===selection.key))selection={code:d.code,key:pairKey(view.active||view.maps[0])};
  if(!view.maps.length){host.innerHTML='<div class="dog-map-empty"><i class="fa fa-map-o" aria-hidden="true"></i><b>设备暂无可用地图</b><span>成功下发到设备的地图将在这里显示</span></div>';return}
  const chosen=view.maps.find(m=>pairKey(m)===selection.key),active=pairKey(chosen)===pairKey(view.active),online=d.conn==='在线',failed=view.localization.status==='failed',canRelocate=active&&online&&failed;
  if(draft&&(!canRelocate||draft.code!==d.code||draft.key!==pairKey(chosen)))draft=null;
  const status=active?(view.localization.status==='success'?'定位正常':failed?'定位失败':'定位状态未知'):'未激活';
  host.innerHTML=`<div class="dog-maps-layout"><div class="dog-map-preview"><div class="dog-map-preview-head"><div><b>${esc(chosen.mapName)}</b><span>版本 ${esc(chosen.version)}</span></div><span class="dog-map-status ${active?'active':''}">${active?'已激活':'未激活'}</span></div><div class="dog-map-stage ${draft?'is-relocating':''}" id="dogMapStage" aria-label="${esc(chosen.mapName)}预览"><div class="dog-map-canvas" id="dogMapCanvas"><img src="${esc(chosen.preview)}" alt="${esc(chosen.mapName)}地图预览" draggable="false"><div id="dogMapPose"></div></div></div><div class="dog-map-preview-foot"><span class="dog-localization-status ${active&&failed?'failed':''}"><i class="fa ${active&&view.localization.status==='success'?'fa-check-circle':active&&failed?'fa-exclamation-circle':'fa-info-circle'}" aria-hidden="true"></i>${status}</span><span>${online?'设备在线':'设备离线'}</span>${!draft&&canRelocate?'<button class="btn sm" type="button" id="dogStartRelocation"><i class="fa fa-crosshairs" aria-hidden="true"></i>重定位</button>':''}${active&&!online?'<small>设备上线后可进行重定位</small>':''}</div><div id="dogRelocationEditor"></div></div><aside class="dog-map-directory" aria-label="设备已有地图"><div class="dog-map-directory-head">设备已有地图<span>${view.maps.length}</span></div><div class="dog-map-list">${view.maps.map(m=>{const isActive=pairKey(m)===pairKey(view.active),selected=pairKey(m)===pairKey(chosen);return `<div class="dog-map-item ${selected?'selected':''}"><button type="button" class="dog-map-select" data-dog-map="${esc(pairKey(m))}" aria-pressed="${selected}"><i class="fa fa-map-o" aria-hidden="true"></i><span><b>${esc(m.mapName)}</b><small>版本 ${esc(m.version)}</small></span></button><div class="dog-map-item-foot"><span class="dog-map-status ${isActive?'active':''}">${isActive?'已激活':'未激活'}</span>${isActive?'':'<button type="button" class="dog-map-activate" data-dog-activate="'+esc(pairKey(m))+'">激活</button>'}</div></div>`}).join('')}</div></aside></div>`;
  host.querySelectorAll('[data-dog-map]').forEach(button=>button.onclick=()=>{selection.key=button.dataset.dogMap;draft=null;render()});
  host.querySelectorAll('[data-dog-activate]').forEach(button=>button.onclick=()=>activate(button.dataset.dogActivate));
  document.getElementById('dogStartRelocation')?.addEventListener('click',()=>{const latest=device(),v=state(latest);if(latest.conn!=='在线'||v.localization.status!=='failed'||pairKey(v.active)!==selection.key){render();return}draft={code:d.code,key:selection.key,x:null,y:null,heading:0,phase:'pick'};render()});
  if(draft){const footer=host.querySelector('.dog-map-preview-foot');footer.classList.add('is-relocating');footer.innerHTML='<span id="dogRelocationHint" role="status">点击地图选择位置</span><div class="dog-map-relocation-buttons"><button type="button" class="btn sm" id="dogRepickLocation" hidden>重新打点</button><button type="button" class="btn sm" id="dogCancelRelocation">取消</button><button type="button" class="btn sm primary" id="dogConfirmRelocation" disabled>确认重定位</button></div>';

   const sync=()=>{if(!draft)return;const message=draft.phase==='pick'?'点击地图选择位置':draft.phase==='aim'?'移动鼠标调整朝向，再次点击锁定':'位置与朝向已选定';document.getElementById('dogRelocationHint').textContent=message;document.getElementById('dogRepickLocation').hidden=draft.phase==='pick';document.getElementById('dogConfirmRelocation').disabled=!validDraft()||draft.phase!=='ready';renderPose()};
   const updateHeading=e=>{if(!draft||draft.phase!=='aim')return;const box=document.getElementById('dogMapCanvas').getBoundingClientRect(),dx=e.clientX-(box.left+draft.x/1000*box.width),dy=e.clientY-(box.top+draft.y/620*box.height);if(Math.hypot(dx,dy)<5)return;draft.heading=Math.round((Math.atan2(dx,-dy)*180/Math.PI+360)%360);renderPose()};
   document.addEventListener('pointermove',updateHeading);stopAimTracking=()=>document.removeEventListener('pointermove',updateHeading);
   document.getElementById('dogMapStage').onclick=e=>{if(!draft)return;const box=document.getElementById('dogMapCanvas').getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom||!box.width||!box.height)return;if(draft.phase==='pick'){draft.x=Math.round((e.clientX-box.left)/box.width*10000)/10;draft.y=Math.round((e.clientY-box.top)/box.height*6200)/10;draft.phase='aim'}else if(draft.phase==='aim'){const dx=e.clientX-(box.left+draft.x/1000*box.width),dy=e.clientY-(box.top+draft.y/620*box.height);if(Math.hypot(dx,dy)<5)return;updateHeading(e);draft.phase='ready'}sync()};
   document.getElementById('dogRepickLocation').onclick=()=>{draft.x=null;draft.y=null;draft.heading=0;draft.phase='pick';sync()};
   document.getElementById('dogCancelRelocation').onclick=()=>{draft=null;render()};document.getElementById('dogConfirmRelocation').onclick=confirmRelocation;sync();
  }

  const stage=document.getElementById('dogMapStage'),img=document.querySelector('#dogMapCanvas img');if(stage&&img){img.onload=fitMapCanvas;mapResizeObserver=new ResizeObserver(fitMapCanvas);mapResizeObserver.observe(stage);fitMapCanvas()}
  renderPose();
 }
 function fitMapCanvas(){const stage=document.getElementById('dogMapStage'),canvas=document.getElementById('dogMapCanvas'),img=canvas?.querySelector('img');if(!stage||!canvas||!img)return;const width=stage.clientWidth,height=stage.clientHeight;if(!width||!height)return;const ratio=(img.naturalWidth||1000)/(img.naturalHeight||620),w=Math.min(width,height*ratio),h=w/ratio;Object.assign(canvas.style,{width:w+'px',height:h+'px',left:(width-w)/2+'px',top:(height-h)/2+'px'})}
 function setupTabs(){const buttons=[...document.querySelectorAll('[data-dog-detail-tab]')];function show(key,focus=false){if(!buttons.some(b=>b.dataset.dogDetailTab===key))key='maps';detailTab=key;for(const b of buttons){const active=b.dataset.dogDetailTab===key;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;if(active&&focus)b.focus()}document.querySelectorAll('[data-dog-detail-panel]').forEach(panel=>panel.hidden=panel.dataset.dogDetailPanel!==key);if(key!=='maps'&&draft){draft=null;render()}requestAnimationFrame(fitMapCanvas)}buttons.forEach((button,index)=>{button.onclick=()=>show(button.dataset.dogDetailTab);button.onkeydown=e=>{let next;if(e.key==='ArrowRight')next=(index+1)%buttons.length;else if(e.key==='ArrowLeft')next=(index+buttons.length-1)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else return;e.preventDefault();show(buttons[next].dataset.dogDetailTab,true)}});show(detailTab)}
 function validDraft(){return draft&&Number.isFinite(draft.x)&&draft.x>=0&&draft.x<=1000&&Number.isFinite(draft.y)&&draft.y>=0&&draft.y<=620&&Number.isFinite(draft.heading)&&draft.heading>=0&&draft.heading<=360}
 function renderPose(){const host=document.getElementById('dogMapPose'),d=device();if(!host||!d)return;const v=state(d),pose=draft&&validDraft()?draft:!draft&&pairKey(v.active)===selection?.key&&v.localization.status==='success'?v.localization.position:null;host.innerHTML=pose?`<span class="dog-map-pose ${draft?'draft':''}" style="left:${pose.x/10}%;top:${pose.y/6.2}%;--dog-heading:${pose.heading}deg" aria-label="${draft?'待确认位置':'设备定位位置'}，朝向${pose.heading}度"><i class="fa fa-location-arrow" aria-hidden="true"></i></span>`:''}
 function activate(key){const d=device(),v=state(d),chosen=v.maps.find(m=>pairKey(m)===key);if(!chosen||pairKey(v.active)===key)return;draft=null;if(commit(d.code,data=>{data.currentMaps[d.code]={mapId:chosen.mapId,versionId:chosen.versionId};data.localizations??={};data.localizations[d.code]={mapId:chosen.mapId,versionId:chosen.versionId,status:'failed'}})){selection={code:d.code,key};render();notify('已激活 '+chosen.mapName+' · '+chosen.version)}}
 function confirmRelocation(){const d=device(),v=state(d);if(!validDraft()||draft.phase!=='ready'||d.conn!=='在线'||v.localization.status!=='failed'||pairKey(v.active)!==draft.key){draft=null;render();notify('设备或地图状态已变化，请重新确认');return}const position={x:draft.x,y:draft.y,heading:draft.heading};if(commit(d.code,data=>{data.localizations??={};data.localizations[d.code]={mapId:v.active.mapId,versionId:v.active.versionId,status:'success',position}})){draft=null;render();notify('重定位已确认')}}
 function bind(getter){getDevice=getter;const code=getDevice()?.code;if(code!==boundCode){detailTab='maps';selection=null}boundCode=code;draft=null;setupTabs();render()}
 function close(){stopAimTracking?.();stopAimTracking=null;mapResizeObserver?.disconnect();mapResizeObserver=null;draft=null;selection=null;getDevice=null;detailTab='maps';boundCode=null}
 window.addEventListener('storage',e=>{if([storageKey,JDPlatformDevices.key].includes(e.key))render()});window.addEventListener('jd-device-catalog-changed',render);
 window.addEventListener('jd-device-telemetry',e=>{const p=e.detail||{},code=p.deviceCode||JDTaskMapCatalog.codes[p.device];if(!code)return;if(typeof p.online==='boolean'){const catalog=JDPlatformDevices.read(),d=catalog.find(d=>d.code===code);if(d){d.conn=p.online?'在线':'离线';JDPlatformDevices.save(catalog)}}if(!['success','failed'].includes(p.status)){render();return;}const data=JDTaskMapCatalog.data(),active=data.currentMaps[code]||JDTaskMapCatalog.current(code);if(!active)return;commit(code,data=>{data.localizations??={};data.localizations[code]={mapId:p.mapId||p.map||active.mapId,versionId:p.mapVersionId||active.versionId,status:p.status}});render()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&draft){e.preventDefault();draft=null;render()}});
 window.JDDeviceMaps={section,bind,close,refresh:render};
})();
