/* Shared presentation for execution status and the chronological result feed. */
(function(){
 'use strict';
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 let activeRecord=null,selectedPoint=-1,selectedEntry=null;
 function pointIndex(record,raw){const source=raw.sourceRecord||raw,points=record.tasks||record.points||[];const id=source.pointId||source.nodeId;let matches=[];
  if(!id&&source.actionId){const found=points.map((p,i)=>[p,i]).filter(([p])=>(p.configuredActions||p.actions||[]).some(a=>a.id===source.actionId));if(found.length===1)return found[0][1]} 
  if(id!=null)matches=points.map((p,i)=>[p,i]).filter(([p])=>p.id===id||p.pointId===id);if(id==null||!matches.length&&points.every(p=>!p.id&&!p.pointId)) {const name=source.pointName||source.location||raw.location;if(name)matches=points.map((p,i)=>[p,i]).filter(([p])=>(p.pointName||p.name)===name);if(matches.length!==1){const c=source.grid||source.coord;if(c)matches=points.map((p,i)=>[p,i]).filter(([p])=>p.coord&&p.coord.x===c.x&&p.coord.y===c.y)}}return matches.length===1?matches[0][1]:-1;
 }
 function alertAssociation(record, raw) {
  const alert = raw.sourceRecord || raw;
  const onRoute = [alert.source, alert.phase].some(value => ['transit', 'segment', 'route'].includes(value))
   || Boolean(alert.segmentId || (alert.fromPointId && alert.toPointId));
  return {onRoute, pointIndex: onRoute ? -1 : pointIndex(record, raw)};
 }
 function selectPoint(index,entryIndex=null,fromRow=false){
  selectedPoint=index;selectedEntry=entryIndex;
  document.querySelectorAll('[data-result-point]').forEach(n=>n.classList.toggle('result-point-selected',Number(n.dataset.resultPoint)===index&&index>=0));
  const rows=[...document.querySelectorAll('.unified-feed-row')],matched=rows.filter(n=>Number(n.dataset.pointIndex)===index&&index>=0);
  rows.forEach(n=>{n.classList.toggle('is-point-selected',matched.includes(n));n.classList.toggle('is-entry-selected',entryIndex!==null&&Number(n.dataset.entryIndex)===entryIndex)});
  const note=document.getElementById('result-link-note');if(note){note.textContent=index<0?'该记录暂无关联点位':matched.length?'':'该点位暂无拍照或识别结果';note.hidden=!note.textContent}
  if(!fromRow&&matched.length){const list=matched[0].parentElement;list.scrollTop+=matched[0].getBoundingClientRect().top-list.getBoundingClientRect().top-8}
 }
 const normalizedTime=(time,start)=>{const t=String(time||'').trim();return /^\d{2}:\d{2}/.test(t)?String(start||'').slice(0,10)+' '+t:/^\d{4}-\d{2}-\d{2}/.test(t)?t:''};
 function feedItems(record){
  const items=[],seen=new Set();
  buildRecognitionItems(record).forEach(raw=>{
   const key=raw.sourceRecord?.id||[raw.img,raw.algorithm,raw.time,raw.type].join('|');if(seen.has(key))return;seen.add(key);
   items.push({pointIndex:pointIndex(record,raw),kind:'recognition',time:normalizedTime(raw.time,record.start),image:raw.img||raw.originalImg,title:RECOGNITION_META[raw.algorithm]?.name||raw.title||'识别结果',location:raw.location||(record.tasks||record.points||[])[pointIndex(record,raw)]?.pointName||'—',raw});
  });
  (record.tasks||record.points||[]).forEach((point,pi)=>['atPoint','transit'].forEach(phase=>(point[phase]||[]).forEach((action,ai)=>{
   if(action.media?.type!=='image')return;
   const snapshot=(record.templateSnapshot?.points||[]).find(p=>p.id&&p.id===point.id)||(record.templateSnapshot?.points||[]).find(p=>p.name===point.pointName);const actions=point.configuredActions||point.actions||snapshot?.actions||[];
   const bound=window.JDPointActionLog?.entries(point,record,pi).find(a=>a.type==='photo'&&(a.receipt===action||a.receipt?.media?.url===action.media.url));
   const photos=(point[phase]||[]).filter(a=>a.media?.type==='image'),photoActions=actions.filter(a=>a.type==='photo');
   const matched=(action.actionId?actions.find(a=>a.id===action.actionId):null)||bound?.action||(photoActions.length===photos.length?photoActions[photos.indexOf(action)]:null)||(photoActions.length===1?photoActions[0]:null);
   const snapshotAction=matched?.id?snapshot?.actions?.find(a=>a.id===matched.id):null;
   const raw={...action.media,photoRemark:action.media.photoRemark??action.photoRemark??action.params?.remark??matched?.params?.remark??snapshotAction?.params?.remark??'',pointName:point.pointName,actionText:action.text,nodeTime:point.time,mapName:action.media.mapName||record.map,mapVersion:JDTaskMapMeta.resolve(record,action.media).version,semantics:action.media.semantics||point.semantics||point.semanticTags||[],source:phase==='transit'?'transit':'point'};
   items.push({pointIndex:pi,kind:'photo',time:normalizedTime(raw.time||point.time,record.start),image:raw.url,title:'点位拍照',location:point.pointName||'—',raw});
  })));
  return items.map((x,index)=>({...x,index})).sort((a,b)=>b.time.localeCompare(a.time)||a.index-b.index);
 }
 function mountFeed(record){
  if(!record||document.body.dataset.taskType==='temp'||record.workKind==='cleaning')return;
  const panel=document.getElementById('result-detail-right-panel');if(!panel)return;
  let feed=document.getElementById('unified-result-feed');
  if(!feed){Array.from(panel.children).forEach(child=>{child.hidden=true;child.style.setProperty('display','none','important')});feed=el('section','unified-result-feed');feed.id='unified-result-feed';panel.append(feed)}
  if(activeRecord!==record){activeRecord=record;selectedPoint=-1;selectedEntry=null}const entries=feedItems(record),header=el('header','unified-feed-header'),heading=el('div');heading.append(el('h3','','识别与拍照'),el('p','',entries.length+' 条记录 · 时间从新到旧'));header.append(heading);
  const note=el('p','result-link-note');note.id='result-link-note';note.hidden=true;note.setAttribute('role','status');
  const list=el('div','unified-feed-list');
  entries.forEach(item=>{
   const row=el('article','unified-feed-row'),preview=el('button','unified-feed-preview');preview.type='button';preview.setAttribute('aria-label','查看'+item.title+'：'+item.time);
   row.dataset.pointIndex=item.pointIndex;row.dataset.entryIndex=item.index;row.tabIndex=0;row.setAttribute('aria-label',item.title+'，关联'+item.location);row.onclick=()=>selectPoint(item.pointIndex,item.index,true);row.onkeydown=e=>{if(e.target===row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectPoint(item.pointIndex,item.index,true)}};
   if(item.image){const img=el('img');img.src=item.image;img.alt=item.title+'现场图片';img.loading='lazy';preview.append(img)}else preview.append(el('span','','暂无图片'));
   const info=el('div','unified-feed-info'),top=el('div','unified-feed-title');top.append(el('h4','',item.title));
   const abnormal=item.kind==='recognition'&&item.raw.type==='alert';
   top.append(el('span','unified-feed-kind'+(abnormal?' is-abnormal':''),item.kind==='photo'?'拍照':abnormal?'异常识别':'正常识别'));
   info.append(top,el('time','unified-feed-time',item.time||'时间未记录'),el('p','unified-feed-location',item.location));

   const open=()=>{selectPoint(item.pointIndex,item.index,true);item.kind==='photo'?openMediaModal(encodeURIComponent(JSON.stringify(item.raw))):openRecognitionModal(-1,item.raw)};
   preview.onclick=open;const link=el('button','unified-feed-link','查看详情');link.type='button';link.onclick=open;info.append(link);row.append(preview,info);list.append(row);
  });
  if(!entries.length)list.append(el('p','unified-feed-empty','本次任务暂无识别或拍照记录'));
  const previous=feed.querySelector('.unified-feed-list')?.scrollTop||0;feed.replaceChildren(header,note,list);list.scrollTop=previous;if(selectedPoint>=0)selectPoint(selectedPoint,selectedEntry,true);
 }
 function mountCleaning(record){
  if(!record||record.workKind!=='cleaning')return;
  const host=document.getElementById('result-detail-right-panel');if(!host)return;
  const previous=host.querySelector('.cleaning-results-scroll')?.scrollTop||0;
  const areas=Array.isArray(record.cleanAreas)?record.cleanAreas:[];
  const panel=el('section','cleaning-results-panel');panel.setAttribute('aria-labelledby','cleaning-results-title');
  const header=el('header','cleaning-results-header'),heading=el('div','cleaning-results-heading');
  const title=el('h3','','清扫区域');title.id='cleaning-results-title';
  heading.append(title,el('p','','按任务配置顺序展示'));
  header.append(heading);panel.append(header);
  if(areas.length){
   const columns=el('div','cleaning-results-columns');columns.setAttribute('aria-hidden','true');
   columns.append(el('span','','序号'),el('span','','清扫区域'));
   const scroll=el('div','cleaning-results-scroll'),list=el('ol','cleaning-results-list');list.setAttribute('aria-label','任务清扫区域');
   areas.forEach((area,index)=>{
    const row=el('li','cleaning-results-row'),order=el('span','cleaning-results-order',String(index+1));order.setAttribute('aria-label','第'+(index+1)+'个区域');
    const name=el('span','cleaning-results-name',area.name||'未命名区域');
    row.append(order,name);list.append(row);
   });
   scroll.append(columns,list);panel.append(scroll);host.replaceChildren(panel);scroll.scrollTop=previous;
  }else{
   panel.append(el('p','cleaning-results-empty','本次任务暂无清扫区域'));host.replaceChildren(panel);
  }
 }
 function renderStatus(record){
  const status=document.getElementById('dt-status-text');if(!status)return;
  if(record.status==='异常中止')record.status='执行失败';
  status.className='detail-status-pill';status.dataset.state=record.status;status.textContent=record.status||'—';status.setAttribute('aria-live','polite');
  let note=document.getElementById('detail-execution-note');
  if(!note){note=el('div','detail-execution-note');note.id='detail-execution-note';status.parentElement.append(note)}
  note.replaceChildren();
  if(record.reason&&['执行失败','已取消'].includes(record.status))note.append(el('p','detail-failure-reason',(record.status==='执行失败'?'失败原因：':'原因：')+record.reason));
  note.hidden=!note.childElementCount;note.title=note.textContent;
 }
 window.JDDetailRevision={selectPoint,feedItems,alertAssociation,mountFeed,mountCleaning,renderStatus,paramNames:{duration:'时长（秒）',count:'次数',text:'播报内容',content:'内容',volume:'音量',brightness:'亮度',angle:'角度',speed:'速度',pan:'水平角度',tilt:'俯仰角度',zoom:'变倍',target:'通知对象',message:'通知内容',mode:'模式',interval:'间隔（秒）',loopCount:'循环次数'}};
})();
