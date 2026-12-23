/* Read the map/version captured with this result, never the latest platform map. */
(function(){
 function resolve(record={},raw={}){
  record=record||{};raw=raw||{};
  const snapshot=record.templateSnapshot||{},mapName=raw.mapName||raw.map||record.map||record.mapName||snapshot.map||'—';
  const sameMap=raw.mapId&&record.mapId?raw.mapId===record.mapId:!(raw.mapName||raw.map)||mapName===(record.map||record.mapName||snapshot.map);
  const version=raw.mapVersion||raw.mapVersionName||(sameMap?record.mapVersion||snapshot.mapVersion:'')||'';
  return {mapName,version};
 }
 function label(record,raw){const p=resolve(record,raw);return p.mapName+' · '+(p.version||'版本未记录')}
 function render(target,record,raw){if(!target)return;const p=resolve(record,raw);target.replaceChildren();const name=document.createElement('span');name.textContent=p.mapName;target.append(name);const version=document.createElement('span');version.className='execution-map-version';version.textContent=p.version||'版本未记录';target.append(version);target.title=label(record,raw)}
 window.JDTaskMapMeta={resolve,label,render};
})();
