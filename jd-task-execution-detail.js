/* Waiting details and controls share the same live records as the result list. */
(function(){
 'use strict';
 if(typeof currentRecordData==='undefined'||!currentRecordData)return;
 const r=currentRecordData,V=JDTaskExecutionView,$=id=>document.getElementById(id),node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const shortTime=value=>/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value||'')?value.slice(5,16):value||'—';
 const shortEndTime=(start,end)=>{
  const s=shortTime(start),e=shortTime(end);
  if(/^\d{2}-\d{2} \d{2}:\d{2}/.test(s)&&/^\d{2}-\d{2} \d{2}:\d{2}/.test(e)&&s.slice(0,5)===e.slice(0,5))return e.slice(6);
  return e;
 };
 const top=$('dt-status-text').closest('#page-details > .bg-white');top.classList.add('execution-info-bar');
 const info=node('div','execution-info-fields'),actions=node('div','execution-info-actions');
 // Keep moved nodes attached: getElementById cannot find nodes in a detached container.
 top.append(info,actions);info.tabIndex=0;info.setAttribute('aria-label','任务基础信息，可左右滚动查看全部字段');
 const moveField=id=>{const field=$(id).parentElement;field.classList.add('execution-info-field');info.append(field);return field};
 const addField=(label,value,before)=>{const field=node('div','execution-info-field');field.append(node('span','execution-field-label',label),node('span','execution-field-value',label.includes('时间')?shortTime(value):value||'—'));field.title=value||'—';before?info.insertBefore(field,before):info.append(field);return field};
 const back=top.querySelector('button[onclick="goBackToList()"]');if(back){back.classList.add('execution-back')}
 moveField('dt-task-name');
 if(r.type==='temp'){
  const alarmField=node('div','execution-info-field');
  alarmField.append(node('span','execution-field-label','关联告警ID'));
  const valWrap=node('span','execution-field-value');
  if(r.triggerRef){
   const btn=node('button','','');
   btn.type='button';btn.id='dt-alarm-id-btn';
   btn.style.cssText='display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;padding:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13.5px;font-weight:600;color:#E1251B;cursor:pointer;white-space:nowrap;';
   btn.title='点击查看关联告警详情';
   btn.innerHTML='<span>'+r.triggerRef+'</span><i class="fa fa-external-link" style="font-size:11px;"></i>';
   btn.onmouseenter=()=>{btn.style.textDecoration='underline'};
   btn.onmouseleave=()=>{btn.style.textDecoration='none'};
   btn.onclick=()=>window.openAssociatedAlarmModal&&window.openAssociatedAlarmModal(r.triggerRef);
   valWrap.append(btn);
  }else{
   valWrap.textContent='—';
  }
  alarmField.append(valWrap);
  info.append(alarmField);
 }
 const mapField=moveField('dt-task-map');mapField.querySelector('span').textContent='关联地图';
 const mapName=$('dt-task-map'),mapValue=node('div','execution-map-value');mapName.replaceWith(mapValue);mapValue.append(mapName);
 const mapVersion=r.mapVersion||r.templateSnapshot?.mapVersion;
 const version=node('span','execution-map-version',mapVersion||'版本未记录');mapValue.append(version);
 moveField('dt-task-device');
 addField('触发时间',r.queuedAt||r.createdAt||(r.start!=='—'?r.start:'—'));
 // dt-start is nested in the time value; move the entire labelled time field.
 const timeField=$('dt-start').parentElement.parentElement;timeField.classList.add('execution-info-field','execution-time-field');info.append(timeField);
 $('dt-start').textContent=shortTime(r.start);$('dt-start').title=r.start||'—';$('dt-end').textContent=shortEndTime(r.start,r.end);$('dt-end').title=r.end||'—';
 if(r.type==='temp'){
  addField('事件位置',r.eventLocation||r.location||r.points?.[0]?.pointName||'—');
  if(r.scheduledAt)addField('原定调度时间',r.scheduledAt);
 }

 if(r.type!=='temp'){addField('预计完成时长',(r.expectedMinutes??r.templateSnapshot?.expectedMinutes)?(r.expectedMinutes??r.templateSnapshot?.expectedMinutes)+' min':'—');const duration=moveField('dt-duration');duration.style.removeProperty('display');duration.querySelector('span').textContent='实际执行时长';$('dt-duration').textContent=V.unstarted(r)?'—':r.duration||'—'}
 const coverage=$('dt-coverage-cell');
 if(r.type==='temp'){coverage.style.display='none'}else{coverage.classList.add('execution-info-field');info.append(coverage)}
 if(V.roundLabel(r)){const progress=JDTaskRules.roundProgress(r);const round=addField('执行轮次',V.roundLabel(r));round.title=V.roundLabel(r)+'；'+(progress.stopped?'已停止剩余轮次':Math.max(0,(r.loopCount||1)-JDTaskRules.read('jd-task-runtime-records-v1',[]).filter(x=>x.executionGroup===r.executionGroup).length)+'轮尚未下发')}
 const status=$('dt-status-text').parentElement;status.classList.add('execution-status-field');info.append(status);
 const video=$('viewFullRecordingBtn'),report=document.querySelector('#page-details button[onclick="openReportModal()"]');
 actions.append(status,video,report);top.replaceChildren(...(back?[back]:[]),info,actions);if(r.status==='执行失败'&&!r.reason)r.reason='设备执行异常，无法继续任务';JDDetailRevision.renderStatus(r);
 const neverStarted=V.unstarted(r);document.body.dataset.executionWaiting=neverStarted?'true':'false';
 if(neverStarted){
  $('dt-coverage-text').textContent='—';
  const info=node('div','execution-waiting-note',r.reason||'本次任务未执行');info.setAttribute('role','status');$('trajectory-container').append(info);
  $('trajectory-svg').replaceChildren();
  const layers=$('layer-track').closest('label').parentElement;layers.hidden=true;layers.style.setProperty('display','none','important');
  const right=$('result-detail-right-panel');
  if(r.type==='temp'){
   right.prepend(node('p','execution-pending-title','本次未执行 · 以下为预置动作'));
   right.querySelectorAll('.action-sequence-kind').forEach(n=>{n.textContent='未执行';n.dataset.state='未执行'});
   const description=right.querySelector('.action-sequence-title p');if(description)description.textContent='本次未执行，以下为预置动作';
  }else{const section=node('section','execution-empty-results');section.append(node('h3','','本次未执行'),node('p','',r.reason||'本次任务未执行，未产生执行结果。'));right.replaceChildren(section)}
 }
 // Video belongs only to completed/failed results; missing media keeps the visible entry disabled.
 const videoAllowed=['已完成','执行失败'].includes(r.status);video.hidden=!videoAllowed;
 video.disabled=neverStarted||!r.fullVideo&&!r.fullVideoUrl;video.title=video.disabled?'本次任务暂无全程录像':'查看本次任务全程录像';
 if(neverStarted){report.disabled=true;report.title='尚无实际执行数据，暂无报告'}
 const tools=node('div','execution-detail-controls');tools.id='execution-detail-controls';actions.insertBefore(tools,report);
 const dialog=document.createElement('dialog');dialog.className='execution-control-dialog';dialog.setAttribute('aria-labelledby','execution-control-title');dialog.innerHTML='<h2 id="execution-control-title"></h2><p></p><footer><button type="button" data-back>返回</button><button type="button" data-submit>确认</button></footer>';document.body.append(dialog);let pending,previous;
 function buttons(){tools.replaceChildren();const choices=r.status==='进行中'?['pause','cancel']:r.status==='暂停中'?(JDTaskRules.canResume(r)?['resume','cancel']:['cancel']):[];for(const action of choices){const label={pause:'暂停',resume:'继续',cancel:'取消'}[action],button=node('button','execution-control-button');button.type='button';button.setAttribute('aria-label',label+'任务');button.setAttribute('data-tooltip',label);button.title=label;const icon=node('i','fa '+{pause:'fa-pause',resume:'fa-play',cancel:'fa-stop'}[action]);icon.setAttribute('aria-hidden','true');button.append(icon,node('span','',label));button.onclick=()=>{pending={action,status:r.status};previous=button;dialog.querySelector('h2').textContent='确认'+label+'任务';dialog.querySelector('p').textContent=action==='cancel'?V.cancelMessage(r):action==='pause'?'人工暂停当前执行并保留进度；高优先级任务仍可打断本次任务。':'继续当前任务，沿用暂停前的进度。';dialog.showModal()};tools.append(button)}}
 dialog.querySelector('[data-back]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>previous?.isConnected&&previous.focus());
 dialog.querySelector('[data-submit]').onclick=()=>{if(!pending)return;try{
  const updated=JDTaskRules.control(r.key,pending.action,pending.status);
  if(!updated){const cache=JDTaskRules.read('jd-unified-task-result-state-v1',{records:{},feedback:{}});cache.records||={};const waiting=r.status==='排队中';cache.records[r.key]={status:pending.action==='pause'?'暂停中':pending.action==='resume'?'进行中':'已取消',end:pending.action==='cancel'&&!waiting?JDTaskRules.now():'—',reason:pending.action==='cancel'?(waiting?'执行前取消':'用户取消本次作业'):r.reason,actionsState:pending.action==='pause'?'已暂停':pending.action==='resume'?'持续执行':'已停止'};JDTaskRules.write('jd-unified-task-result-state-v1',cache)}
  dialog.close();location.reload();
 }catch(e){dialog.close();showToast(e.message);setTimeout(()=>location.reload(),1500)}};
 buttons();
 const originalReport=window.openReportModal;window.openReportModal=function(){if(V.unstarted(r))return showToast('尚无实际执行数据，暂无报告');originalReport()};
 const originalVideo=window.viewCurrentFullRecording;window.viewCurrentFullRecording=function(){if(!videoAllowed||video.disabled)return showToast('本次任务暂无全程录像');originalVideo()};
 if(r.interruptedByPriority){const note=node('p','execution-priority-note',r.reason+'。本次剩余循环已停止，后续仍按原计划触发。');top.after(note)}
 const initialStatus=r.status;
 if(['进行中','暂停中'].includes(r.status))setInterval(()=>{const live=JDTaskRules.runtime().find(x=>x.key===r.key);if(live&&live.status!==initialStatus)location.reload()},2000);
})();
