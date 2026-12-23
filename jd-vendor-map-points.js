/* Shared prototype snapshot of points supplied by the two device platforms. */
(function () {
  const storageKey = 'jd-jiushi-camera-disposal-points-v1';
  const areaStorageKey = 'jd-vendor-point-areas-v1';
  const groups = [
    {vendor:'wanwei',deviceCode:'DEV-CAR-2026-006',deviceName:'万为巡逻车 01',source:'万为 RMS',rows:[
      ['gate','园区正门岗',20,32,35],['dock','3号库装卸月台',36,46,90],
      ['fire','西侧消防通道',25,73,180],['charge','叉车充电区',73,61,90],
      ['warehouse','2号库卷帘门',69,33,270],['sorting','分拣中心入口',53,65,0]
    ]},
    {vendor:'jiushi',deviceCode:'DEV-RB-2026-001',deviceName:'九识无人车 01',source:'九识设备',rows:[
      ['gate','园区正门岗',18,30,34],['dock','3号库装卸月台',35,44,90],
      ['fire','西侧消防通道',23,72,180],['sorting','分拣中心入口',51,63,0],
      ['south','南门口处置点',54.5,85.625,322],['waste','垃圾房外围处置点',38.5,73.125,180],
      ['entry','分拣中心入口处置点',68.2,58.125,90]
    ]}
  ];
  const points = groups.flatMap(({rows,...group}) => rows.map(([legacyId,name,x,y,heading]) => ({
    ...group,id:group.vendor+'-'+legacyId,legacyId,name,position:[x,y],heading,mapId:'main',motherMapId:'mm1'
  })));

  function list(filter = {}) {
    return points.filter(point => Object.entries(filter).every(([key,value]) => point[key]===value))
      .map(point => ({...point,position:[...point.position]}));
  }
  function readBindings() {
    const defaults={'jiushi-south':['DEV-CAM-2026-033'],'jiushi-entry':['DEV-CAM-2026-035']};
    try {
      const data=JSON.parse(localStorage.getItem(storageKey)||'{}');
      if(data&&typeof data==='object'&&!Array.isArray(data)){
        const used=new Set(Object.values(data).flat());
        for(const [id,codes] of Object.entries(defaults)){
          if(!(id in data))data[id]=codes.filter(code=>!used.has(code));
        }
        return data;
      }
    } catch {}
    return defaults;
  }
  function cameras(pointId) {
    const bound=readBindings()[pointId];
    return Array.isArray(bound)?bound.filter(code=>typeof code==='string'):[];
  }
  function conflicts(pointId,cameraCodes,bindings=readBindings()) {
    const point=points.find(item=>item.id===pointId&&item.vendor==='jiushi');
    if(!point)return [];
    return points.filter(item=>item.id!==pointId&&item.deviceCode===point.deviceCode&&item.vendor==='jiushi')
      .flatMap(item=>cameraCodes.filter(code=>Array.isArray(bindings[item.id])&&bindings[item.id].includes(code))
        .map(cameraCode=>({pointId:item.id,pointName:item.name,cameraCode})));
  }
  function save(pointId,cameraCodes,confirmed=[]) {
    if(!points.some(point=>point.id===pointId&&point.vendor==='jiushi'))throw Error('请选择九识点位');
    const selected=[...new Set(cameraCodes)],bindings=readBindings(),currentConflicts=conflicts(pointId,selected,bindings);
    if(currentConflicts.some(item=>!confirmed.some(old=>old.pointId===item.pointId&&old.cameraCode===item.cameraCode)))
      return {conflicts:currentConflicts};
    for(const {pointId:oldId,cameraCode} of currentConflicts)bindings[oldId]=bindings[oldId].filter(code=>code!==cameraCode);
    bindings[pointId]=selected;
    localStorage.setItem(storageKey,JSON.stringify(bindings));
    return {conflicts:[]};
  }

  function readAreaSnapshots() {
    try {
      const stored=JSON.parse(localStorage.getItem(areaStorageKey)||'{}');
      if(stored&&typeof stored==='object'&&!Array.isArray(stored))return stored;
    } catch {}
    return {};
  }
  function areaSnapshot(motherMapId,versionId) {
    return readAreaSnapshots()[motherMapId]?.[versionId]||null;
  }
  function publishAreas(motherMapId,versionId,areas,bindings) {
    if(!points.some(point=>point.motherMapId===motherMapId))return;
    const snapshots=readAreaSnapshots();
    const versions=snapshots[motherMapId]??={};
    versions[versionId]={
      areas:areas.map(({id,name,desc,on})=>({id,name,desc,on})),
      bindings
    };
    localStorage.setItem(areaStorageKey,JSON.stringify(snapshots));
  }
  function removeAreaSnapshot(motherMapId,versionId) {
    const snapshots=readAreaSnapshots(),versions=snapshots[motherMapId];
    if(!versions)return;
    if(versionId)delete versions[versionId];else delete snapshots[motherMapId];
    localStorage.setItem(areaStorageKey,JSON.stringify(snapshots));
  }
  window.JDVendorMapPoints={list,cameras,readBindings,save,storageKey,areaStorageKey,areaSnapshot,publishAreas,removeAreaSnapshot};
})();
