/* One record per dispatched round. Display helpers shared by list and detail. */
(function(){
 const unstarted=r=>r.start==='—'||!r.start,waiting=r=>r.status==='待判定';
 const recordTime=r=>r.createdAt||r.queuedAt||r.start||'';
 const roundLabel=r=>r.type==='fixed'&&r.loopCount>1?'第 '+(r.round||1)+' / '+r.loopCount+' 轮':'';
 const cancelMessage=r=>(waiting(r)?'本次未执行，保留结果记录。':'取消后停止当前执行，保留已产生的结果。')+(r.type==='fixed'&&r.loopCount>1?'同时停止本次作业所有剩余轮次，不影响其他作业。':'');
 const cleaningCoverage=r=>{
  const value=r.coveragePercent;
  return value!=null&&value!==''&&Number.isFinite(Number(value))?Number(value)+'%':'—';
 };
 window.JDTaskExecutionView={waiting,unstarted,recordTime,roundLabel,cancelMessage,cleaningCoverage};
})();
