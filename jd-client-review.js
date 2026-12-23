/* Shared client-review refinements for the local prototype. */
(function(){'use strict';
const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)],read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},file=decodeURIComponent(location.pathname.split('/').pop()),searchIds=new Set(['deviceTypeFilter','vendorFilter','modelFilter','treeMapFilter','treeSecondaryFilter','eventFilter','deviceFilter','result-map','result-device','rp-plan-template']);
const css=document.createElement('link');css.rel='stylesheet';css.href='jd-client-review.css?v=20261105-13';if(!q('link[href^="jd-client-review.css"]'))document.head.append(css);
const reviewedPages=new Set(['设备统一管理.html','固定任务.html','任务编排列表.html','临时任务.html','任务结果.html','识别结果管理.html']);
const columnWidths={'剩余电量':110,'健康状态':110,'任务来源':96,'计划来源':96,'设备信息':260,'设备类型':100,'厂商 / 型号':160,'连接状态':100,'在线状态':100,'设备状态 / 作业':190,'能力':150,'最近在线':140,'模版编号':200,'计划编号':200,'模版名称':220,'计划名称':200,'关联模版':200,'关联地图':180,'绑定设备':180,'执行安排':190,'循环次数':90,'预计完成时长':130,'启用状态':140,'触发事件':140,'调度设备':180,'处置动作':260,'结果编号':210,'任务与地图':260,'任务类型':110,'执行设备':200,'执行时间':200,'执行状态':130,'执行结果':150,'现场抓拍':100,'识别算法':150,'识别结果':100,'关联任务':210,'关联位置':230,'处理状态':170,'识别时间':180,'识别设备':210,'告警级别':100,'设备名称':230,'设备序列号':200,'错误码':140,'原始错误码':140,'错误描述':320,'上报时间':180,'所属区域':220,'分组':180,'操作':152};
const planColumnWidths={'计划来源':96,'计划编号':180,'计划名称':180,'关联模版':180,'关联地图':170,'绑定设备':160,'执行安排':170,'循环次数':80,'预计完成时长':120,'启用状态':140,'操作':120};
function sizeColumns(table,heads){
 const compact=table.parentElement.clientWidth<1480;
 const deviceWidths=[196,74,88,76,134,88,88,136,86,138];
 const templateWidths=[184,200,174,174,104,134,132];
 const recognitionWidths=table.closest('[data-list-source="device"]')
   ? [164,122,108,108,178,168,158,110]
   : heads.length===8?[88,120,86,164,176,164,156,110]:null;
 const widths=heads.map((h,i)=>{
 if(compact&&file==='固定任务.html'&&heads.length===7)return templateWidths[i];
 if(compact&&file==='识别结果管理.html'&&recognitionWidths)return recognitionWidths[i];
 if(compact&&table.closest('#listContainer')&&heads.length===10)return deviceWidths[i];
 if(file==='任务编排列表.html'&&table.closest('#mapTaskTree')&&table.querySelector('colgroup'))return parseInt(table.querySelectorAll('col')[i].style.width,10);
 const text=[...h.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||h.textContent.trim();return (file==='任务编排列表.html'?planColumnWidths[text]:null)||columnWidths[text]||180});const opIndex=heads.findIndex(h=>h.textContent.trim()==='操作');if(opIndex>=0){const required=all('tbody tr',table).filter(r=>r.children.length===heads.length).map(r=>all('button,a',r.children[opIndex]).filter(b=>b.getBoundingClientRect().width).reduce((total,b)=>total+b.scrollWidth+4,24));widths[opIndex]=Math.max(widths[opIndex],...required)}const sum=widths.reduce((a,b)=>a+b,0);table.style.setProperty('min-width',sum+'px','important');table.style.setProperty('table-layout','fixed','important');heads.forEach((h,i)=>{for(const k of ['width','min-width'])h.style.setProperty(k,widths[i]+'px','important');h.style.setProperty('max-width','none','important')});all('tbody tr',table).forEach(row=>{if(row.children.length!==heads.length)return;[...row.children].forEach((td,i)=>{for(const k of ['width','min-width'])td.style.setProperty(k,widths[i]+'px','important');td.style.setProperty('max-width','none','important')})})}
function tables(){if(!reviewedPages.has(file))return;all('main table').forEach(t=>{if(!t.querySelector('thead')||t.closest('dialog,.modal,.drawer,.rp-modal-layer')||t.offsetWidth===0)return;const heads=all('thead th',t);if(heads.length<4)return;t.classList.add('client-reviewed-table');t.style.setProperty('width','100%','important');t.style.setProperty('max-width','none','important');sizeColumns(t,heads);let sc=t.parentElement;if(sc.classList.contains('jd-unified-list')||sc.id==='mapTaskTree'||sc.id==='listContainer'||sc.classList.contains('data-scroll')||sc.classList.contains('table-scroll')){sc.classList.add('client-reviewed-scroll');sc.style.setProperty('overflow','auto','important');sc.style.setProperty('padding','0','important')}
 const last=heads.at(-1);if(last.textContent.trim().startsWith('操作')){last.classList.add('client-fixed-operation');all('tbody tr',t).forEach(row=>{if(row.children.length===heads.length)row.lastElementChild.classList.add('client-fixed-operation')});
 all('.client-operation-legend',last).forEach(e=>e.remove());}


 all('td',t).forEach(td=>{if(!td.querySelector('button,input')&&!td.title&&td.textContent.trim().length>8)td.title=td.textContent.trim()});
});}
function operationCells(){
 all('table').forEach(table=>{const heads=all('thead th',table),index=heads.findIndex(h=>h.textContent.trim()==='操作');if(index<0)return;all('tbody tr',table).forEach(row=>{if(row.children.length===heads.length)row.children[index].classList.add('client-text-operation-cell')})});
}
let active=null;
function closeSearch(){if(!active)return;active.button.setAttribute('aria-expanded','false');active.panel.remove();active=null}
function searchable(select){if(select.dataset.clientSearch)return;select.dataset.clientSearch='1';const button=document.createElement('button');button.type='button';button.className='client-select-trigger';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');select.insertAdjacentElement('afterend',button);select.style.setProperty('display','none','important');select.setAttribute('aria-hidden','true');select.tabIndex=-1;
 const update=()=>{const text=select.selectedOptions[0]?.textContent||select.options[0]?.textContent||'请选择';if(button.textContent!==text+'⌄')button.replaceChildren(document.createTextNode(text),Object.assign(document.createElement('span'),{textContent:'⌄'}));button.title=text;button.setAttribute('aria-label',select.getAttribute('aria-label')||text);button.disabled=select.disabled};new MutationObserver(update).observe(select,{childList:true,subtree:true});select.addEventListener('change',update);setInterval(()=>{if(select.isConnected)update()},500);update();
 button.onclick=()=>{if(active?.select===select){closeSearch();return}closeSearch();const panel=document.createElement('section');panel.className='client-select-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','搜索并选择'+(select.labels?.[0]?.textContent?.trim()||'筛选项'));const input=document.createElement('input');input.type='search';input.placeholder='输入关键词搜索';input.setAttribute('aria-label','搜索选项');const list=document.createElement('div');list.className='client-select-options';panel.append(input,list);document.body.append(panel);active={select,button,panel};button.setAttribute('aria-expanded','true');const rect=button.getBoundingClientRect(),width=Math.min(Math.max(rect.width,240),innerWidth-24);panel.style.width=width+'px';panel.style.left=Math.max(12,Math.min(rect.left,innerWidth-width-12))+'px';panel.style.top=Math.max(12,Math.min(rect.bottom+6,innerHeight-310))+'px';
 function render(){list.replaceChildren();[...select.options].filter(o=>!o.disabled&&o.textContent.toLowerCase().includes(input.value.trim().toLowerCase())).forEach(o=>{const option=document.createElement('button');option.type='button';option.textContent=o.textContent;option.className=o.value===select.value?'is-selected':'';option.onclick=()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));update();closeSearch();button.focus()};list.append(option)});if(!list.children.length){const empty=document.createElement('p');empty.textContent='无匹配选项';list.append(empty)}}input.oninput=render;input.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus()}if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}};render();input.focus()};}
document.addEventListener('pointerdown',e=>{if(active&&!active.panel.contains(e.target)&&e.target!==active.button&&!active.button.contains(e.target))closeSearch()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){const b=active.button;closeSearch();b.focus()}});window.addEventListener('resize',closeSearch);
// One detached popup for the list filters. Keep the original select as the data source.
const ledgerTriggers=new WeakMap();
let popup=null;
function dismissFilter(restore=false){
 if(!popup)return;
 const {button,panel}=popup;
 popup=null;
 button.setAttribute('aria-expanded','false');
 panel.remove();
 if(restore&&button.isConnected)button.focus({preventScroll:true});
}
function syncLedgerSelect(select){
 let button=ledgerTriggers.get(select);
 if(!button){
   button=document.createElement('button');
   button.type='button';
   button.className='client-select-trigger ledger-trigger';
   button.setAttribute('aria-haspopup','dialog');
   button.setAttribute('aria-expanded','false');
   button.innerHTML='<span class="ledger-value"></span><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
   select.dataset.clientSearch='1';
   select.style.setProperty('display','none','important');
   select.after(button);
   ledgerTriggers.set(select,button);
   button.onclick=e=>{e.preventDefault();if(popup?.button===button)dismissFilter();else openFilter(select,button)};
   button.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();openFilter(select,button)}};
 }
 const selected=Array.from(select.selectedOptions,o=>o.text);
 const label=select.getAttribute('aria-label')||select.options[0]?.text||'筛选';
 const value=select.multiple?(selected.length>1?'已选 '+selected.length+' 项能力':selected[0]||select.dataset.empty):selected[0]||select.options[0]?.text||label;
 if(button.firstChild.textContent!==value)button.firstChild.textContent=value;
 button.title=selected.join('、')||value;
 button.setAttribute('aria-label',label+'，'+value);
 button.disabled=select.disabled;
}
function openFilter(select,button){
 dismissFilter();
 const panel=document.createElement('section'),search=document.createElement('input'),list=document.createElement('div');
 panel.className='client-select-panel ledger-menu';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label',button.getAttribute('aria-label'));
 const searchable=select.multiple||searchIds.has(select.id)||select.id==='result-keyword'||select.closest('.recognition-single-line')&&select.getAttribute('aria-label')!=='识别结果';
 search.type='search';search.placeholder=select.id==='result-keyword'?'搜索任务名称或编号':'输入关键词搜索';search.setAttribute('aria-label',search.placeholder);
 list.className='client-select-options';
 if(searchable)panel.append(search);
 panel.append(list);
 const rect=button.getBoundingClientRect();
 const width=Math.min(innerWidth-24,Math.max(rect.width,select.id==='result-keyword'?340:searchable?260:160));
 panel.style.width=width+'px';
 panel.style.left=Math.max(12,Math.min(rect.left,innerWidth-width-12))+'px';
 if(innerHeight-rect.bottom<275&&rect.top>innerHeight/2)panel.style.bottom=innerHeight-rect.top+5+'px';
 else panel.style.top=rect.bottom+5+'px';
 popup={button,panel};button.setAttribute('aria-expanded','true');
 const apply=()=>{select.dispatchEvent(new Event('change',{bubbles:true}));syncLedgerSelect(select)};
 function render(){
   list.replaceChildren();
   for(const option of select.options){
     if(option.disabled||!option.text.toLowerCase().includes(search.value.trim().toLowerCase()))continue;
     const entry=document.createElement('button');
     entry.type='button';entry.textContent=option.text;
     entry.classList.toggle('is-selected',option.selected);entry.setAttribute('aria-pressed',String(option.selected));
     entry.onclick=()=>{
       if(select.multiple){
         option.selected=!option.selected;apply();
         entry.classList.toggle('is-selected',option.selected);entry.setAttribute('aria-pressed',String(option.selected));
       }else{
         select.value=option.value;apply();dismissFilter(true);
       }
     };
     list.append(entry);
   }
   if(!list.children.length){const p=document.createElement('p');p.textContent='无匹配选项';list.append(p)}
 }
 if(select.multiple){
   panel.classList.add('ledger-multiple');
   const footer=document.createElement('footer');
   footer.innerHTML='<button type="button">清空</button><button type="button">完成</button>';
   footer.firstChild.onclick=()=>{select.selectedIndex=-1;apply();render();search.focus()};
   footer.lastChild.onclick=()=>dismissFilter(true);panel.append(footer);
 }
 search.oninput=render;
 panel.onkeydown=e=>{
   const options=[...list.querySelectorAll('button')],index=options.indexOf(e.target);
   if(e.key==='Enter'&&e.target===search){e.preventDefault();options[0]?.click()}
   if(['ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault();
     if(e.key==='ArrowUp'&&index===0&&searchable)search.focus();
     else options[(index+(e.key==='ArrowDown'?1:-1)+options.length)%options.length]?.focus();
   }
 };
 render();document.body.append(panel);
 (searchable?search:list.querySelector('.is-selected')||list.firstChild)?.focus({preventScroll:true});
}
if(document.body.hasAttribute('data-ledger-ui')){
 const syncAll=()=>all('.recognition-single-line select,.result-filters select,.device-filter-panel select,.tree-filter select,.tt-page>.filter select').forEach(syncLedgerSelect);
 document.addEventListener('pointerdown',e=>{if(popup&&!popup.panel.contains(e.target)&&!popup.button.contains(e.target))dismissFilter()},true);
 document.addEventListener('focusin',e=>{if(popup&&!popup.panel.contains(e.target)&&!popup.button.contains(e.target))dismissFilter()});
 document.addEventListener('keydown',e=>{if(popup&&e.key==='Escape'){e.preventDefault();dismissFilter(true)}});
 document.addEventListener('scroll',e=>{if(popup&&!popup.panel.contains(e.target))dismissFilter()},true);
 window.addEventListener('resize',()=>dismissFilter());
 window.addEventListener('hashchange',()=>dismissFilter());
 document.addEventListener('change',()=>queueMicrotask(syncAll));
 document.addEventListener('click',e=>{
   if(e.target.matches('.jd-compact-date-row input[type=date]')&&e.isTrusted){
     try{e.target.showPicker?.()}catch{}
   }
   if(e.target.closest('.jd-compact-filters'))queueMicrotask(syncAll);
 });
 syncAll();
}

function filters(){if(document.body.hasAttribute('data-ledger-ui'))all('.recognition-single-line select,.result-filters select,.device-filter-panel select,.tree-filter select,.tt-page>.filter select').forEach(syncLedgerSelect);if(!reviewedPages.has(file)&&file!=='编辑任务计划.html')return;all('select').filter(s=>(searchIds.has(s.id)||s.closest('.toolbar')&&/地图|语义/.test(s.options[0]?.textContent||''))&&!s.closest('.combo-filter')).forEach(searchable);}
function nav(){const side=q('.jd-sidenav');if(!side||side.dataset.clientNav)return;side.dataset.clientNav='1';if(innerWidth<=900&&localStorage.getItem('jd-unified-nav-collapsed')===null){side.classList.add('collapsed');document.body.classList.add('jd-nav-collapsed')}document.documentElement.style.setProperty('--jd-client-nav-width','240px');const toggle=document.createElement('button');toggle.type='button';toggle.className='client-nav-expand';toggle.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path data-client-nav-direction d="m12 4-6 6 6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';side.append(toggle);const menu=q('.jd-sidenav-menu',side);if(menu){menu.id='client-main-navigation';toggle.setAttribute('aria-controls',menu.id)}const sync=()=>{const collapsed=side.classList.contains('collapsed')||document.body.classList.contains('jd-nav-collapsed');toggle.querySelector('[data-client-nav-direction]').setAttribute('d',collapsed?'m8 4 6 6-6 6':'m12 4-6 6 6 6');toggle.title=collapsed?'展开导航':'折叠导航';toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-expanded',String(!collapsed))};toggle.onclick=e=>{e.stopPropagation();const collapsed=!side.classList.contains('collapsed');side.classList.toggle('collapsed',collapsed);document.body.classList.toggle('jd-nav-collapsed',collapsed);localStorage.setItem('jd-unified-nav-collapsed',collapsed?'1':'0');sync()};new MutationObserver(sync).observe(side,{attributes:true,attributeFilter:['class']});sync();
}
function splits(){if(!['编辑固定任务.html','编辑任务计划.html','任务结果详情.html'].includes(file))return;const right=q('#result-detail-right-panel'),stage=q('#rp-edit-stage')||(right?.parentElement),panel=stage?.querySelector('.rp-route-panel')||right;if(!stage||!panel||stage.dataset.clientSplit||getComputedStyle(stage).display!=='grid')return;stage.dataset.clientSplit='1';stage.classList.add('client-resizable-stage');const grip=document.createElement('div');grip.className='client-panel-grip';grip.setAttribute('role','separator');grip.setAttribute('aria-label','调整左右分栏宽度');grip.setAttribute('aria-orientation','vertical');grip.tabIndex=0;stage.append(grip);function set(w){const box=stage.getBoundingClientRect(),value=Math.max(280,Math.min(box.width-280,w));stage.style.setProperty('grid-template-columns','minmax(0,1fr) '+value+'px','important');[...stage.children].filter(x=>x!==grip).forEach(x=>x.style.setProperty('grid-column','auto','important'));grip.style.right=(value+5)+'px'}set(panel.getBoundingClientRect().width);grip.onpointerdown=e=>{e.preventDefault();grip.setPointerCapture(e.pointerId);const move=ev=>set(stage.getBoundingClientRect().right-ev.clientX);grip.addEventListener('pointermove',move);const up=()=>{grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',up)};grip.addEventListener('pointerup',up)};grip.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();set(panel.getBoundingClientRect().width+(e.key==='ArrowLeft'?16:-16))}};}
function cameraSplit(){const panel=q('.camera-org-panel');if(!panel||panel.dataset.clientCameraGrip)return;panel.dataset.clientCameraGrip='1';panel.classList.add('client-camera-resize');const grip=document.createElement('div');grip.className='client-camera-grip';grip.setAttribute('role','separator');grip.setAttribute('aria-label','调整摄像头组织架构宽度');grip.setAttribute('aria-orientation','vertical');grip.tabIndex=0;panel.append(grip);const set=w=>{if(innerWidth<=900)return;const value=Math.max(160,Math.min(340,w));panel.style.setProperty('flex-basis',value+'px','important');panel.style.setProperty('width',value+'px','important')};grip.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();set(panel.getBoundingClientRect().width+(e.key==='ArrowRight'?16:-16))}};grip.onpointerdown=e=>{e.preventDefault();grip.setPointerCapture(e.pointerId);const move=ev=>set(ev.clientX-panel.getBoundingClientRect().left);grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',()=>grip.removeEventListener('pointermove',move),{once:true})}}
let timer;function refresh(){clearTimeout(timer);timer=setTimeout(()=>{operationCells();tables();filters();nav();splits();cameraSplit()},80)}
new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});window.addEventListener('hashchange',refresh);window.addEventListener('resize',refresh);refresh();
})();
