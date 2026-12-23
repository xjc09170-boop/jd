/* Prototype map versions and device delivery receipts; task selection never dispatches a map. */
(function(){
 'use strict';
 const codes={dog:'DEV-DOG-2026-014',patrol:'DEV-CAR-2026-006',unmanned:'DEV-RB-2026-001',cleaner:'DEV-CLEAN-2026-021'};
 const seed={maps:[
  {id:'main',name:'马驹桥园区·园区总图',code:'MAP-MAIN-01',versions:[{id:'main-v12',name:'v12'},{id:'main-v11',name:'v11'},{id:'main-v10',name:'v10'}]},
  {id:'warehouse',name:'马驹桥园区·1号仓库地图',code:'MAP-WH3-02',versions:[{id:'warehouse-v4',name:'v4'},{id:'warehouse-v3',name:'v3'}]},
  {id:'dock',name:'马驹桥园区·仓库月台地图',code:'MAP-DOCK-03',versions:[{id:'dock-v3',name:'v3'},{id:'dock-v2',name:'v2'}]},
  {id:'office',name:'马驹桥园区·配电与充电区地图',code:'MAP-OFC-04',versions:[{id:'office-v2',name:'v2'},{id:'office-v1',name:'v1'}]}
 ],deliveries:[
  {deviceCode:codes.dog,mapId:'main',versionId:'main-v11',status:'success'},
  {deviceCode:codes.dog,mapId:'main',versionId:'main-v10',status:'success'},
  {deviceCode:codes.dog,mapId:'main',versionId:'main-v12',status:'pending'},
  {deviceCode:codes.dog,mapId:'dock',versionId:'dock-v3',status:'success'},
  {deviceCode:codes.dog,mapId:'office',versionId:'office-v1',status:'success'},
  {deviceCode:codes.dog,mapId:'warehouse',versionId:'warehouse-v4',status:'failed'}
 ],currentMaps:{[codes.patrol]:{mapId:'main',versionId:'main-v12'}}};
 // Device cleaning area geometry on the prototype's park map, in map percentages.
 const parkCleaningAreas=[
  ['yard-a','西侧道路清扫区',8,41,21,19],
  ['yard-b','中央广场清扫区',35,34,23,21],
  ['yard-c','东侧月台清扫区',63,46,22,19],
  ['yard-d','1号楼北侧通道',23,14,23,15],
  ['yard-e','4号楼西侧作业区',50,17,20,15],
  ['yard-f','南侧主干道清扫区',25,62,29,17],
  ['yard-g','叉车充电与周转区',73,23,18,18]
 ];
 const parkCleaningPaths=[
  {id:'path-north',name:'北区点对点路径',points:[[14,26],[28,12],[46,12],[63,13]]},
  {id:'path-center',name:'中区干道点对点路径',points:[[18,56],[37,59],[56,60],[78,66]]}
 ];
 function cleaningAreas(mapId='main'){
  if(mapId!=='main')return [];
  return parkCleaningAreas.map(([id,name,x,y,width,height])=>({
   id,name,x,y,width,height,style:`left:${x}%;top:${y}%;width:${width}%;height:${height}%`,
   boundary:[{x,y},{x:x+width,y},{x:x+width,y:y+height},{x,y:y+height}]
  }));
 }
 function cleaningPaths(mapId='main'){
  if(mapId!=='main')return [];
  return parkCleaningPaths.map(p=>({id:p.id,name:p.name,points:p.points.map(pt=>[...pt])}));
 }
 const copy=v=>JSON.parse(JSON.stringify(v));
 const onlineDogCode='DEV-DOG-2026-015',onlineDogMap={mapId:'main',versionId:'main-v11'};
 const onlineDogDeliveries=[onlineDogMap,{mapId:'dock',versionId:'dock-v3'},{mapId:'office',versionId:'office-v1'}].map(p=>({deviceCode:onlineDogCode,...p,status:'success'}));
 function data(){
  let catalog=copy(seed);try{const x=JSON.parse(localStorage.getItem('jd-task-map-catalog-v1'));if(x&&Array.isArray(x.maps)&&Array.isArray(x.deliveries)&&x.currentMaps)catalog=copy(x)}catch{}
  try{if(!localStorage.getItem('jd-online-dog-maps-seed-v1')){
   onlineDogDeliveries.forEach(receipt=>{if(catalog.maps.some(m=>m.id===receipt.mapId&&m.versions?.some(v=>v.id===receipt.versionId))&&!catalog.deliveries.some(d=>d.deviceCode===onlineDogCode&&d.mapId===receipt.mapId&&d.versionId===receipt.versionId))catalog.deliveries.push(copy(receipt))});
   if(!catalog.currentMaps[onlineDogCode]&&catalog.deliveries.some(d=>d.deviceCode===onlineDogCode&&d.mapId===onlineDogMap.mapId&&d.versionId===onlineDogMap.versionId&&d.status==='success'))catalog.currentMaps[onlineDogCode]=copy(onlineDogMap);
   catalog.localizations??={};if(!catalog.localizations[onlineDogCode]&&catalog.currentMaps[onlineDogCode])catalog.localizations[onlineDogCode]={...copy(catalog.currentMaps[onlineDogCode]),status:'failed'};
   localStorage.setItem('jd-task-map-catalog-v1',JSON.stringify(catalog));localStorage.setItem('jd-online-dog-maps-seed-v1','1');
  }}catch{}
  return catalog;
 }
 function all(){return data().maps.flatMap(m=>(m.versions||[]).map(v=>({mapId:m.id,mapName:m.name,mapCode:m.code,versionId:v.id,version:v.name})))}
 function pair(mapId,versionId){return all().find(x=>x.mapId===mapId&&x.versionId===versionId)||null}
 function current(deviceCode=codes.patrol){const c=data().currentMaps[deviceCode];return c?pair(c.mapId,c.versionId):null}
 function choices(kind,deviceCode=codes[kind]){
  if(kind==='patrol'){const p=current(deviceCode);return p?.mapId==='main'?[p]:[]}
  const list=all().filter(p=>p.mapId==='main');if(kind!=='dog')return list;
  const receipts=data().deliveries.filter(d=>d.deviceCode===deviceCode&&d.status==='success');
  return list.filter(p=>receipts.some(d=>d.mapId===p.mapId&&d.versionId===p.versionId));
 }
 function valid(kind,mapId,versionId,deviceCode){return choices(kind,deviceCode).some(p=>p.mapId===mapId&&p.versionId===versionId)}
 function assertSelection(kind,mapId,versionId,deviceCode){
  if(!mapId||!versionId)throw Error(kind==='patrol'?'未获取到设备当前使用的地图及版本':'请选择关联地图及具体版本');
  if(!valid(kind,mapId,versionId,deviceCode))throw Error(kind==='dog'?'该地图版本未成功下发给所选机器狗，请重新选择':kind==='patrol'?'设备当前使用的地图已变化，请同步后重新编排':'该地图或版本已不可用，请重新选择');
  return pair(mapId,versionId);
 }
 function legacy(kind,mapId,deviceCode=codes[kind]){return choices(kind,deviceCode).find(p=>p.mapId===mapId)||all().find(p=>p.mapId===mapId)||null}
 window.JDTaskMapCatalog={codes,data,all,pair,current,choices,valid,assertSelection,legacy,cleaningAreas,cleaningPaths};
})();
