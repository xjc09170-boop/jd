/* Point hover/focus shows execution receipts in the configured order. */
(function(){
 'use strict';
 const names={tts:'语音播报',stay:'停留',photo:'拍照',ptz:'云台控制',video:'录像',ai:'AI识别',speech:'语音播报',shout:'喊话',speak:'喊话',warning:'红蓝警示',alarm:'红蓝警示',light:'照明',flash:'爆闪',strobe:'爆闪',cargo:'开启货箱',intercom:'双向对讲',clean:'清洁'};
 const algorithmNames={intrusion:'边界入侵识别',roadWater:'路面积水识别',illegalParking:'违停机动车识别',helmet:'头盔识别',ppe:'头盔识别',uniform:'反光衣识别',door:'卷帘门识别',gauge:'仪表读数',thermal:'仪器温度识别',fire:'烟火识别',face:'人脸识别',plate:'车牌识别',smoking:'抽烟识别',roadWaste:'路面垃圾识别',overflow:'垃圾桶溢出识别'};
 function actionName(action){
  const text=String(action.name||action.text||'');
  // Legacy samples contain arrival/alert/linkage logs mixed with configured actions.
  if(/边缘计算中心|触发告警|联动外设|联动设备|视觉识别/.test(text))return '';
  if(String(action.id||'').includes(':original:')&&action.type!=='photo')return /拍照|抓拍/.test(text)?'拍照':'';
  let type=action.actionType||action.type;
  if(!names[type]){if(action.media?.type==='image'||/拍照|抓拍/.test(text))type='photo';else return ''}
  if(type!=='ai')return names[type];
  const raw=action.params?.algorithms||action.algorithms||action.params?.algorithm||action.algorithm||[];
  const algorithms=(Array.isArray(raw)?raw:[raw]).map(item=>{
   const key=typeof item==='string'?item:item?.id||item?.key||item?.algorithm;
   const label=typeof item==='object'?item?.name||item?.label:'';
   const meta=typeof RECOGNITION_META!=='undefined'?RECOGNITION_META[key]:null;
   return meta?.name||algorithmNames[key]||(/[\u4e00-\u9fff]/.test(label||key||'')?label||key:'巡检算法');
  });
  return 'AI识别'+(algorithms.length?'：'+[...new Set(algorithms)].join('、'):'');
 }

 function state(raw){const value=raw?.resultStatus??raw?.status??raw?.result;if(['failed','failure','error','失败','执行失败',false].includes(value))return '失败';if(['success','succeeded','completed','成功','已完成',true].includes(value))return '成功';if(['running','进行中','执行中'].includes(value))return '执行中';if(['paused','暂停中'].includes(value))return '暂停中';return ''}
 function entries(point={},record={},index=0){
  if((point.type==='nav'||point.pointType==='route')&&!(point.configuredActions||point.actions||[]).length)return [];
  const snapshot=(record.templateSnapshot?.points||[]).find(p=>(p.id&&p.id===point.id)||(p.name&&p.name===point.pointName))||record.templateSnapshot?.points?.[index];
  const configured=point.configuredActions||point.actions||snapshot?.actions;
  const receipts=point.actionResults||point.atPoint||[];
  const list=configured?.length?configured:record.type==='temp'&&record.steps?.length?record.steps:receipts;
  return (list||[]).map((a,i)=>{
   let receipt=a;
   if(configured?.length){receipt=a.id?receipts.find(x=>x.actionId===a.id||x.id===a.id):null;if(!receipt&&receipts.length===configured.length)receipt=receipts[i];if(!receipt&&a.type){const occurrence=configured.slice(0,i).filter(x=>x.type===a.type).length;receipt=receipts.filter(x=>x.actionType===a.type||x.type===a.type)[occurrence]}}
   const unstarted=record.status==='执行失败'&&(!record.start||record.start==='—')||record.status==='已取消'&&(!record.start||record.start==='—');
   const completed=state(receipt)||state(a);const status=record.interruptedByPriority&&!['成功','失败'].includes(completed)?'未执行':completed||(unstarted?'未执行':'待回执');
   const name=actionName(a);return {name,status,type:name==='拍照'?'photo':a.actionType||a.type,actionId:a.id||receipt?.actionId,actionIndex:i,params:a.params||{},action:a,receipt,reason:status==='失败'?(receipt?.failReason||receipt?.failureReason||receipt?.reason||a.failReason||a.failureReason||''):''};
  }).filter(action=>action.name);
 }
 let card,anchor,hideTimer;
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function hide(){if(card)card.hidden=true;if(anchor)anchor.removeAttribute('aria-describedby');anchor=null}
 function delayHide(){clearTimeout(hideTimer);hideTimer=setTimeout(hide,160)}
 function position(){if(!anchor||!card||card.hidden)return;const rect=anchor.getBoundingClientRect(),width=card.offsetWidth||340,height=card.offsetHeight||240,pad=12;let left=rect.right+12;if(left+width>window.innerWidth-pad)left=rect.left-width-12;left=Math.max(pad,Math.min(left,window.innerWidth-width-pad));const top=Math.max(pad,Math.min(rect.top-20,window.innerHeight-height-pad));card.style.left=left+'px';card.style.top=top+'px'}
 function show(target,point,record,index){
  clearTimeout(hideTimer);if(anchor&&anchor!==target)anchor.removeAttribute('aria-describedby');anchor=target;
  if(!card){card=make('section','point-action-log');card.id='point-action-log';card.setAttribute('role','tooltip');card.onpointerenter=()=>clearTimeout(hideTimer);card.onpointerleave=delayHide;document.body.append(card);window.addEventListener('resize',hide);window.addEventListener('scroll',e=>{if(!card.contains(e.target))hide()},true);document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})}
  const title=make('header','point-action-log-heading');title.append(make('h3','',point.pointName||point.name||'任务点位'),make('span','','配置动作'));
  const list=make('ol','point-action-log-list');const actions=entries(point,record,index);
  for(const [i,a]of actions.entries()){
   const row=make('li','point-action-log-row'),order=make('span','point-action-log-order',String(i+1)),body=make('div','point-action-log-body'),line=make('div','point-action-log-line'),status=make('span','point-action-log-state',a.status);status.dataset.state=a.status;line.append(make('b','',a.name),status);body.append(line);row.append(order,body);list.append(row);
  }
  if(!actions.length)list.append(make('li','point-action-log-empty','该点位未配置执行动作'));
  card.replaceChildren(title,list);card.hidden=false;target.setAttribute('aria-describedby',card.id);position();
 }
 function bind(target,point,index,record){target.tabIndex=0;target.setAttribute('aria-label',(point.pointName||point.name||'任务点位')+'，查看配置动作与执行状态');target.classList.add('has-action-log');target.onpointerenter=()=>show(target,point,record,index);target.onpointerleave=delayHide;target.onfocus=()=>show(target,point,record,index);target.onblur=delayHide;target.onkeydown=e=>{if(e.key==='Escape'){hide();e.stopPropagation()}}}
 window.JDPointActionLog={entries,state,bind,hide};
})();
