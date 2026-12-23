/* Point-based task execution: arrival receipts, ordered actions and their evidence. */
(function(){
 'use strict';
 const api=window.JDDetailRevision;if(!api)return;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const isWanwei=r=>r?.deviceKey==='patrol'||r?.templateSnapshot?.deviceKey==='patrol'||r?.deviceCode==='DEV-CAR-2026-006'||/万为巡逻车/.test(r?.device||'');
 const isJiushi=r=>r?.deviceKey==='unmanned'||r?.templateSnapshot?.deviceKey==='unmanned'||r?.deviceCode==='DEV-RB-2026-001'||/九识无人车/.test(r?.device||'');
 const evidenceOnly=r=>isWanwei(r)||isJiushi(r);
 const pointsOf=r=>r.tasks||r.points||[];
 let record=null,identity='',signature='',selected=-1,selectedEntry=null;let currentData={models:[],unassigned:[]},expandedIndex=null;const pageSize=10;let currentPage=1;
 let selectedAlertId=null;
 function timeText(value,r){if(!value||value==='—')return '';const text=String(value);return /^\d{2}:\d{2}/.test(text)?String(r.start||'').slice(0,10)+' '+text:text}
 function arrival(point,r){
  const nav=point.arrival||point.navigation||{},raw=point.arrivalStatus||point.navigationStatus||nav.status;
  const states={pending:'待前往',queued:'待前往',waiting:'待前往',not_started:'待前往','待前往':'待前往','未出发':'待前往','待执行':'待前往',running:'前往中',moving:'前往中',navigating:'前往中','前往中':'前往中',success:'已到达',arrived:'已到达',completed:'已到达','已到达':'已到达',failed:'到达失败',failure:'到达失败',error:'到达失败','到达失败':'到达失败','导航失败':'到达失败',skipped:'未执行',canceled:'未执行','未执行':'未执行'};
  let status=states[raw]||'未记录',at=point.arrivedAt||point.arrivalTime||nav.arrivedAt||nav.time||nav.at||'';
  if(!raw){const receipt=(point.atPoint||[]).find(a=>/^(到达|已到达|导航到达)/.test(a.text||'')&&JDPointActionLog.state(a)==='成功');if(receipt||['success','completed','已完成','已到达'].includes(point.status)){status='已到达';at=at||receipt?.time||point.time||''}else if((r.status==='执行失败'&&(!r.start||r.start==='—')))status='待前往';else if(r.status==='已取消'&&(!r.start||r.start==='—'))status='未执行'}
  if(((r.status==='执行失败'&&(!r.start||r.start==='—'))||r.interruptedByPriority)&&status!=='已到达')status='未执行';
  return {status,time:status==='已到达'?timeText(at,r):'',reason:status==='到达失败'?(point.navigationReason||point.arrivalReason||nav.failureReason||nav.reason||'未返回具体原因'):''};
 }
 function actionState(action,pointArrival,r){
  if(((r.status==='执行失败'&&(!r.start||r.start==='—'))||r.interruptedByPriority)&&!['失败','成功'].includes(action.status))return '未执行';
  if(['失败','成功','执行中','暂停中'].includes(action.status))return action.status;
  const raw=action.receipt?.resultStatus??action.receipt?.status??action.action?.status;
  if(['skipped','canceled','未执行','已取消'].includes(raw)||pointArrival.status==='到达失败'||(r.status==='已取消'&&(!r.start||r.start==='—')))return '未执行';
  if(['pending','queued','waiting','待执行'].includes(raw)||(r.status==='执行失败'&&(!r.start||r.start==='—'))||pointArrival.status==='待前往'||pointArrival.status==='前往中')return '待执行';
  return '未记录';
 }
 function pointTypeLabel(point,record){
  const template=record.templateSnapshot;
  if(evidenceOnly(record))return '';
  const configured=template?.points||[];
  const byId=point.id!=null?configured.find(candidate=>candidate.id===point.id):null;
  const byName=configured.filter(candidate=>candidate.name===(point.pointName||point.name));
  const snapshot=byId||(byName.length===1?byName[0]:null);
  const type=snapshot?.type??snapshot?.pointType??point.pointType??point.type;
  const labels={nav:'巡逻点',route:'巡逻点',action:'巡检点',calibrated:'巡检点','巡逻点':'巡逻点','巡检点':'巡检点'};
  return labels[type]||'';
 }
 function collect(r){
  const onlyEvidence=evidenceOnly(r),showPhotos=isJiushi(r),entries=api.feedItems(r),models=pointsOf(r).map((point,index)=>{
   const reached=arrival(point,r),actions=onlyEvidence?[]:JDPointActionLog.entries(point,r,index).map(action=>({...action,status:actionState(action,reached,r),evidence:[]}));
   return {point,index,name:point.pointName||point.name||'未命名点位',pointType:pointTypeLabel(point,r),arrival:reached,actions,extra:[]};
  }),unassigned=[],routeAlerts=[];
  for(const item of entries){
   if(onlyEvidence&&item.kind!=='recognition'&&(!showPhotos||item.raw.source==='transit'))continue;
   const source=item.raw.sourceRecord||item.raw;
   const isAlert=item.kind==='recognition'&&item.raw.type==='alert';
   const association=isAlert?api.alertAssociation(r,item.raw):item;
   const model=models[association.pointIndex];
   if(isAlert&&!model){
    if(!onlyEvidence||association.onRoute)routeAlerts.push({...item,onRoute:association.onRoute});
    continue;
   }
   if(!model){if(!onlyEvidence)unassigned.push(item);continue}
   if(onlyEvidence){if(!api.alertAssociation(r,item.raw).onRoute)model.extra.push(item);continue}
   let actionId=source.actionId||item.raw.actionId;
   if(!actionId&&item.kind==='photo'){
    const receipt=[...(model.point.atPoint||[]),...(model.point.transit||[]),...(model.point.actionResults||[])].find(a=>a.media?.url===item.image);
    actionId=receipt?.actionId||model.actions.find(a=>a.receipt?.media?.url===item.image)?.actionId;
   }
   const actionType=item.kind==='photo'?'photo':'ai';
   const actions=model.actions.filter(action=>action.type===actionType);
   const algorithm=item.raw.algorithm||source.algorithm;
   const candidates=actionId
    ?actions.filter(action=>action.actionId===actionId)
    :item.kind==='photo'
     ?actions
     :actions.filter(action=>algorithm&&(action.params?.algorithms||[]).includes(algorithm));
   if(candidates.length===1)candidates[0].evidence.push(item);
   else unassigned.push(item);
  }
  for(const model of models){for(const action of model.actions)action.evidence.sort((a,b)=>a.time.localeCompare(b.time));model.extra.sort((a,b)=>a.time.localeCompare(b.time))}
  return {models,unassigned,routeAlerts,onlyEvidence,showPhotos};
 }
 function badge(text,cls='point-execution-state'){const span=el('span',cls,text);span.dataset.state=text;return span}
 function applySelection(scroll=false){
  document.querySelectorAll('[data-result-alert-id]').forEach(marker=>{
   marker.classList.toggle('result-alert-selected',marker.dataset.resultAlertId===selectedAlertId);
  });
  document.querySelectorAll('[data-result-point]').forEach(node=>node.classList.toggle('result-point-selected',Number(node.dataset.resultPoint)===selected&&selected>=0));
  document.querySelectorAll('.point-execution-unit').forEach(unit=>{const index=Number(unit.dataset.pointIndex),open=expandedIndex===index;unit.classList.toggle('is-point-selected',index===selected);unit.classList.toggle('is-expanded',open);unit.querySelector('.point-execution-toggle')?.setAttribute('aria-expanded',String(open));const body=unit.querySelector('.point-inline-detail');if(body){body.hidden=!open;const inner=body.querySelector('.point-inline-scroll');if(open&&inner)inner.dataset.overflow=String(inner.scrollHeight>inner.clientHeight+1)}});
  document.querySelectorAll('.point-result-record').forEach(row=>row.classList.toggle('is-entry-selected',selectedEntry!==null&&Number(row.dataset.entryIndex)===selectedEntry));
  if(scroll&&selected>=0){const unit=document.querySelector('.point-execution-unit[data-point-index="'+selected+'"]'),list=unit?.closest('.point-execution-scroll');if(unit&&list){const a=unit.getBoundingClientRect(),b=list.getBoundingClientRect();list.scrollTop+=a.top-b.top-8}}
 }
 function selectPoint(index,entryIndex=null,fromRow=false){selectedAlertId=null;selected=index;selectedEntry=entryIndex;expandedIndex=index;const targetPage=index>=0?Math.floor(index/pageSize)+1:currentPage;if(targetPage!==currentPage){currentPage=targetPage;mountFeed(record,true)}applySelection(!fromRow)}
 function openEvidence(item){selectPoint(item.pointIndex,item.index,true);if(item.kind==='photo')openMediaModal(encodeURIComponent(JSON.stringify(item.raw)));else openRecognitionModal(-1,item.raw)}
 function evidence(item){
  const row=el('div','point-result-record');row.dataset.entryIndex=item.index;row.dataset.pointIndex=item.pointIndex;
  const preview=el('button','point-result-preview');preview.type='button';preview.setAttribute('aria-label','查看'+item.title+'详情');
  if(item.image){const img=el('img');img.src=item.image;img.alt=item.title+'现场图片';img.loading='lazy';preview.append(img)}else preview.append(el('i','fa fa-image'));
  const info=el('div','point-result-info'),heading=el('div','point-result-heading');const abnormal=item.kind==='recognition'&&item.raw.type==='alert';
  heading.append(el('b','',item.kind==='photo'?'现场拍照':item.title));if(item.kind==='recognition')heading.append(badge(abnormal?'异常':'正常','point-recognition-outcome'));
  info.append(heading,el('time','',item.time||'时间未记录'));
  if(item.kind==='photo'&&item.raw.photoRemark){const remark=el('p','point-photo-remark','拍照备注：'+item.raw.photoRemark);remark.title=item.raw.photoRemark;info.append(remark)}
  const link=el('button','point-result-link',item.kind==='photo'?'查看照片':'查看详情');link.type='button';link.onclick=()=>openEvidence(item);preview.onclick=()=>openEvidence(item);row.onclick=()=>selectPoint(item.pointIndex,item.index,true);info.append(link);row.append(preview,info);return row;
 }
 function actionParameters(action){
  const units={duration:' 秒',count:' 次',loops:' 次',volume:'%',pan:'°',tilt:'°',zoom:'×'};
  const labels={duration:'时长',count:'播放次数',loops:'播放次数',volume:'音量',pan:'水平角度',tilt:'俯仰角度',zoom:'缩放',remark:'备注'};
  return Object.entries(action.params||{}).flatMap(([key,value])=>{
   if(['algorithm','algorithms','executionSource','remark','roi'].includes(key)||value==null||value===''||typeof value==='object')return [];
   const unit=units[key]&&Number.isFinite(Number(value))?units[key]:'';
   return [(labels[key]||api.paramNames[key]||key)+' '+value+unit];
  }).join(' · ');
 }
 function actionRow(action,index,pointIndex){
  const row=el('li','point-execution-action'),line=el('div','point-action-heading'),name=el('div','point-action-name');name.append(el('span','point-action-order',String(index+1)),el('b','',action.name));line.append(name,badge(action.status));row.append(line);
  const params=actionParameters(action);
  if(params)row.append(el('p','point-execution-params',params));
  if(action.status==='失败'){
   const details=el('details','point-action-failure'),summary=el('summary','','查看原因');details.append(summary,el('p','',action.reason||'未返回具体失败原因'));row.append(details);
  }
  if(action.evidence.length){const records=el('div','point-action-evidence');action.evidence.forEach(item=>records.append(evidence(item)));row.append(records)}
  row.addEventListener('click',()=>{selected=pointIndex;applySelection()});return row;
 }
 function progress(model){
  const counts={total:model.actions.length,success:0,failed:0,running:0,paused:0,pending:0,skipped:0,unknown:0};
  const map={'成功':'success','失败':'failed','执行中':'running','暂停中':'paused','待执行':'pending','未执行':'skipped','未记录':'unknown'};
  for(const action of model.actions)counts[map[action.status]||'unknown']++;
  let text='无动作',state='none';
  if(counts.total){if(counts.failed){text=counts.success+'/'+counts.total+' · 失败'+counts.failed;state='failed'}else if(counts.running){text='执行中 '+counts.success+'/'+counts.total;state='running'}else if(counts.paused){text='暂停中';state='paused'}else if(counts.unknown===counts.total)text='未记录';else if(counts.skipped===counts.total)text='未执行';else if(counts.pending===counts.total)text='待执行';else{text='成功 '+counts.success+'/'+counts.total;state=counts.success===counts.total?'success':'pending'}}
  return {text,state,title:counts.total?'共 '+counts.total+' 个动作，成功 '+counts.success+' 个，失败 '+counts.failed+' 个，执行中 '+counts.running+' 个，待执行 '+counts.pending+' 个，未执行 '+counts.skipped+' 个，未记录 '+counts.unknown+' 个':'该点位未配置执行动作'};
 }
 function inlineDetail(model,evidenceLabel){
  const body=el('div','point-inline-detail');body.id='point-inline-detail-'+model.index;body.hidden=expandedIndex!==model.index;
  if(evidenceLabel){
   const list=el('div','point-inline-scroll');list.tabIndex=0;list.setAttribute('role','region');list.setAttribute('aria-label',model.name+'的'+evidenceLabel);
   if(model.extra.length)model.extra.forEach(item=>list.append(evidence(item)));
   else list.append(el('p','point-execution-no-actions','暂无'+evidenceLabel));
   body.append(list);return body;
  }
  if(model.index>=0){const meta=el('div','point-inline-meta');meta.append(el('span','','到达时间'),el('time','',model.arrival.time||'—'));if(model.actions.length)meta.append(el('span','point-inline-action-count',model.actions.length+' 个动作'));body.append(meta);if(model.arrival.reason)body.append(el('p','point-arrival-failure',model.arrival.reason))}
  const scroll=el('div','point-inline-scroll');scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',model.name+'的动作与结果');
  if(model.actions.length){const actions=el('ol','point-execution-actions');model.actions.forEach((action,index)=>actions.append(actionRow(action,index,model.index)));scroll.append(actions)}else if(model.index>=0)scroll.append(el('p','point-execution-no-actions','该点位未配置执行动作'));
  if(model.extra.length){const extra=el('div','point-unmatched-evidence');extra.append(el('div','point-actions-label',model.index>=0?'点位记录':'历史记录'));model.extra.forEach(item=>extra.append(evidence(item)));scroll.append(extra)}
  body.append(scroll);return body;
 }
 function togglePoint(index){selectedAlertId=null;selected=index;selectedEntry=null;expandedIndex=expandedIndex===index?null:index;applySelection(expandedIndex!==null)}
 function routeAlertControl(alerts){
  const control=el('div','route-alert-control');
  const trigger=el('button','route-alert-trigger','巡逻告警');
  trigger.type='button';
  if(alerts.length)trigger.append(el('span','route-alert-count',String(alerts.length)));

  const popover=el('section','route-alert-popover');
  popover.setAttribute('popover','auto');
  popover.setAttribute('aria-label','巡逻告警');
  trigger.popoverTargetElement=popover;
  popover.addEventListener('beforetoggle',event=>{
   if(event.newState!=='open')return;
   const rect=trigger.getBoundingClientRect();
   popover.style.left=Math.max(12,rect.right-Math.min(350,window.innerWidth-24))+'px';
   popover.style.top=(rect.bottom+8)+'px';
   popover.style.maxHeight=Math.max(72,window.innerHeight-rect.bottom-20)+'px';
  });
  const heading=el('h4','route-alert-heading','巡逻告警');
  const list=el('ul','route-alert-list');
  for(const item of alerts){
   const source=item.raw.sourceRecord||item.raw;
   const row=el('li');
   const button=el('button','route-alert-row');
   button.type='button';
   const preview=el('span','route-alert-preview');
   if(item.image){
    const image=el('img');
    image.src=item.image;
    image.alt='';
    image.loading='lazy';
    preview.append(image);
   }else{
    const icon=el('i','fa fa-image');
    icon.setAttribute('aria-hidden','true');
    preview.append(icon);
   }
   const info=el('span','route-alert-info');
   info.append(el('b','route-alert-title',item.title),el('time','route-alert-meta',item.time||item.raw.time||'时间未记录'));
   button.append(preview,info);
   button.onclick=()=>{
    popover.hidePopover();
    selected=-1;
    selectedAlertId=source.id==null?null:String(source.id);
    applySelection();
    openRecognitionModal(-1,item.raw);
   };
   row.append(button);
   list.append(row);
  }
  popover.append(heading,alerts.length?list:el('p','route-alert-empty','暂无巡逻告警'));
  control.append(trigger,popover);
  return control;
 }
 function mountFeed(r,force=false){
  if(!r||document.body.dataset.taskType==='temp'||r.workKind==='cleaning')return;
  const host=document.getElementById('result-detail-right-panel');if(!host)return;
  const key=r.key||r.displayId||r.rId||r.recordId||r;
  const data=collect(r),nextSignature=JSON.stringify([r.status,data.onlyEvidence,data.showPhotos,data.models.map(m=>[m.point.id,m.name,m.pointType,m.arrival,m.actions.map(a=>[a.name,a.status,a.reason,a.params,a.evidence.map(e=>[e.index,e.title,e.time,e.image,e.raw.photoRemark,e.raw.type])]),m.extra.map(e=>[e.index,e.title,e.time,e.image,e.raw.type,e.raw.photoRemark])]),data.unassigned.map(e=>e.index),data.routeAlerts]);
  const fresh=identity!==key;if(!force&&!fresh&&signature===nextSignature&&host.querySelector('.point-execution-panel')){record=r;currentData=data;return}
  if(fresh){selectedAlertId=null;identity=key;selectedEntry=null;const current=data.models.find(m=>m.arrival.status==='前往中'||m.actions.some(a=>a.status==='执行中')),failed=data.models.find(m=>m.arrival.status==='到达失败'||m.actions.some(a=>a.status==='失败'));selected=(current||failed||data.models.find(m=>m.actions.length||m.extra.length)||data.models[0])?.index??-1;expandedIndex=selected>=0?selected:null;currentPage=selected>=0?Math.floor(selected/pageSize)+1:1}
  currentPage=Math.max(1,Math.min(currentPage,Math.ceil(data.models.length/pageSize)||1));
  record=r;currentData=data;signature=nextSignature;const previous=host.querySelector('.point-execution-scroll')?.scrollTop||0,innerPrevious=host.querySelector('.point-execution-unit[data-point-index="'+expandedIndex+'"] .point-inline-scroll')?.scrollTop||0;
  let panel=host.querySelector('#unified-result-feed');
  if(!panel){Array.from(host.children).forEach(child=>{child.hidden=true;child.style.setProperty('display','none','important')});panel=el('section','point-execution-panel');panel.id='unified-result-feed';host.append(panel)}panel.className='point-execution-panel'+(data.onlyEvidence?' point-recognition-only':'');
  const header=el('header','point-execution-header');
  const headerText=el('div');
  const evidenceLabel=data.showPhotos?'识别与拍照记录':'识别记录';
  const titleText=data.onlyEvidence?'点位'+evidenceLabel:'点位执行情况';
  const vendorTemplate=isWanwei(r)&&(r.vendorTemplate||r.templateSnapshot?.vendorTemplate);
  const subtitle=vendorTemplate?.name?'设备任务模版 · '+vendorTemplate.name:'按路线顺序展示，每次展开一个点位';
  headerText.append(el('h3','',titleText),el('p','',subtitle));
  header.append(headerText,routeAlertControl(data.routeAlerts));
  const columns=el('div','point-execution-columns');columns.setAttribute('aria-hidden','true');for(const label of data.onlyEvidence?['点位',data.showPhotos?'记录':'识别记录','']:['点位','到达状态','动作执行',''])columns.append(el('span','',label));
  const list=el('div','point-execution-scroll');list.setAttribute('role','region');list.setAttribute('aria-label',titleText);list.tabIndex=0;
  for(const model of data.models.slice((currentPage-1)*pageSize,currentPage*pageSize)){
   const unit=el('article','point-execution-unit');unit.dataset.pointIndex=model.index;
   const row=el('button','point-execution-toggle point-execution-row');row.type='button';row.setAttribute('aria-controls','point-inline-detail-'+model.index);row.setAttribute('aria-expanded',String(expandedIndex===model.index));row.setAttribute('aria-label','展开或收起第 '+(model.index+1)+' 个点位 '+(model.pointType?model.pointType+' ':'')+model.name+' 的'+(data.onlyEvidence?evidenceLabel:'执行情况'));
   const title=el('span','point-execution-title'),name=el('b','',model.name);name.title=model.name;title.append(el('span','point-execution-order',String(model.index+1).padStart(2,'0')));
   if(model.pointType){
    const type=el('span','point-execution-type',model.pointType);
    type.dataset.kind=model.pointType;
    title.append(type);
   }
   title.append(name);
   const summary=data.onlyEvidence?{text:model.extra.length?model.extra.length+' 条记录':'暂无'+evidenceLabel,state:'none',title:''}:progress(model),status=el('span','point-execution-progress',summary.text);status.dataset.state=summary.state;status.title=summary.title;
   const icon=el('i','fa fa-angle-down point-execution-chevron');icon.setAttribute('aria-hidden','true');row.append(title);if(!data.onlyEvidence)row.append(badge(model.arrival.status));row.append(status,icon);row.onclick=()=>togglePoint(model.index);unit.append(row,inlineDetail(model,data.onlyEvidence?evidenceLabel:null));list.append(unit);
  }
  if(!data.models.length)list.append(el('p','point-execution-empty','本次任务未记录点位明细'));
  if(data.unassigned.length){const model={index:-1,name:'未关联点位的历史记录',arrival:{status:'未记录'},actions:[],extra:data.unassigned},unit=el('article','point-execution-unit');unit.dataset.pointIndex=-1;const row=el('button','point-unassigned-compact point-execution-toggle','未关联点位记录（'+data.unassigned.length+'）');row.type='button';row.setAttribute('aria-controls','point-inline-detail--1');row.setAttribute('aria-expanded',String(expandedIndex===-1));row.onclick=()=>togglePoint(-1);unit.append(row,inlineDetail(model));list.append(unit)}
  const pagination=el('footer','jd-list-pagination point-execution-pagination');pagination.setAttribute('aria-label','点位列表分页');
  const pages=Math.max(1,Math.ceil(data.models.length/pageSize)),hint=el('span'),controls=el('div','pagination-controls');
  hint.append(document.createTextNode('共 '),el('b','',String(data.models.length)),document.createTextNode(' 个点位'));
  const go=page=>{currentPage=Math.max(1,Math.min(pages,page));selectedEntry=null;expandedIndex=null;mountFeed(record,true);const scroll=panel.querySelector('.point-execution-scroll');if(scroll)scroll.scrollTop=0};
  const pageButton=(page,label,icon)=>{const button=el('button','page-btn'+(page===currentPage&&!icon?' current':''));button.type='button';button.dataset.page=String(page);button.setAttribute('aria-label',label);if(icon){const i=el('i','fa '+icon);i.setAttribute('aria-hidden','true');button.append(i);button.disabled=page<1||page>pages}else{button.textContent=String(page);if(page===currentPage)button.setAttribute('aria-current','page')}button.onclick=()=>go(page);return button};
  controls.append(pageButton(currentPage-1,'上一页','fa-angle-left'));
  const start=Math.max(1,Math.min(currentPage-2,pages-4)),end=Math.min(pages,start+4);
  for(let page=start;page<=end;page++)controls.append(pageButton(page,'第 '+page+' 页'));
  controls.append(pageButton(currentPage+1,'下一页','fa-angle-right'));pagination.append(hint,controls);
  panel.replaceChildren(header,columns,list,pagination);list.scrollTop=previous;const inner=host.querySelector('.point-execution-unit[data-point-index="'+expandedIndex+'"] .point-inline-scroll');if(inner&&!fresh)inner.scrollTop=innerPrevious;applySelection();
 }
 api.mountFeed=mountFeed;api.selectPoint=selectPoint;api.pointExecutionModels=collect;api.pointTypeLabel=pointTypeLabel;api.openPointDetail=index=>selectPoint(index);
 function preserveMapSelection(){const draw=window.drawInteractiveMap;if(typeof draw==='function')window.drawInteractiveMap=function(...args){const result=draw.apply(this,args);applySelection();return result}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',preserveMapSelection,{once:true});else preserveMapSelection();
})();
