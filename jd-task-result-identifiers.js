(function(){
 const ids={};function register(records){[...records].sort((a,b)=>String(a.createdAt||a.queuedAt||a.start).localeCompare(String(b.createdAt||b.queuedAt||b.start))||a.key.localeCompare(b.key)).forEach(r=>{if(!r.key)return;ids[r.key]=/^RESULT-\d{8}-\d{3,}$/.test(r.recordId||'')?r.recordId:JDTaskRules.number('RESULT',r.key,r.createdAt||r.queuedAt||r.start)});return {...ids}}
 function get(r){if(!ids[r.key])register([r]);return ids[r.key]||'—'}
 register(window.JDTaskResultSeed||[]);window.JDResultIds={get,register,resolve:key=>ids[key]||null};
})();
