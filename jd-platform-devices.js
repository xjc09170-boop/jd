/* Single prototype device catalog shared by device management and access settings. */
(function(){
 const cameraCaps=['云台 PTZ 控制','云台拍照','云台录像','双向对讲'];
 const vehicleCaps={
  '万为':[...cameraCaps,'语音播报','红蓝灯警示'],
  '九识':[...cameraCaps,'车辆双闪','靠边停车']
 };
 const key='jd-platform-devices-v1',seed=[
  {
    "id": 1,
    "name": "九识无人车 01",
    "code": "DEV-RB-2026-001",
    "short": "车",
    "type": "无人车",
    "vendor": "九识",
    "model": "Z5",
    "conn": "在线",
    "biz": "任务中",
    "battery": 76,
    "health": "正常",
    "access": "统一接入",
    "rtc": "rtc-jd-rb-001",
    "last": "刚刚",
    "pos": "北门应急物资待命区",
    "caps": vehicleCaps['九识'],
    "channels": [
      "主视角",
      "后视角"
    ],
    "thumb": "https://picsum.photos/seed/DEV-RB-2026-001/400/240",
    "installedComponents": [
      {
        "type": "mainboard",
        "name": "设备本体",
        "model": "JDR-4A",
        "caps": [
          "导航",
          "运动控制"
        ]
      },
      {
        "type": "camera_dual",
        "name": "双光摄像头",
        "model": "CAM-DUAL-02",
        "caps": [
          "拍照取证",
          "全程录像"
        ]
      },
      {
        "type": "ptz",
        "name": "云台",
        "model": "PTZ-360",
        "caps": [
          "云台PTZ控制"
        ]
      },
      {
        "type": "speaker",
        "name": "喊话器",
        "model": "AUDIO-LIGHT-1",
        "caps": [
          "喊话广播"
        ]
      },
      {
        "type": "light",
        "name": "巡逻照明灯",
        "model": "LIGHT-JDR",
        "caps": [
          "灯光照明"
        ]
      },
      {
        "type": "sensor",
        "name": "通用传感器",
        "model": "SEN-MULTI-1",
        "caps": []
      }
    ],
    "loadedItems": [
      {
        "type": "extinguisher",
        "name": "灭火器",
        "qty": "1",
        "note": "干粉 4kg"
      },
      {
        "type": "first_aid",
        "name": "医疗急救包",
        "qty": "1",
        "note": "—"
      }
    ],
    "currentTask": {
      "name": "应急物资转运",
      "code": "T260917-08",
      "status": "执行中",
      "template": "消防通道占用应急处置",
      "progress": 62,
      "startTime": "10:22:04"
    },
    "upcomingTasks": [
      {
        "name": "应急物资补给",
        "code": "T260918-01",
        "status": "待执行",
        "startTime": "2026-10-10 22:00",
        "template": "应急物资补给"
      },
      {
        "name": "消防器材补给",
        "code": "T260918-02",
        "status": "待执行",
        "startTime": "2026-10-11 09:00",
        "template": "设备巡检模板"
      }
    ]
  },
  {
    "id": 2,
    "name": "智元 D1 MAX 巡检狗 01",
    "code": "DEV-DOG-2026-014",
    "short": "犬",
    "type": "巡检狗",
    "vendor": "智元",
    "model": "D1 MAX",
    "conn": "在线",
    "biz": "空闲",
    "battery": 42,
    "health": "通信异常",
    "access": "统一接入",
    "rtc": "rtc-dog-014",
    "last": "刚刚",
    "pos": "1号仓库装卸月台",
    "caps": [
      "云台 PTZ 控制",
      "云台拍照",
      "云台录像",
      "双向对讲",
      "语音播报",
      "红蓝灯警示",
      "爆闪",
      "照明"
    ],
    "channels": [
      "前视双光"
    ],
    "thumb": "https://picsum.photos/seed/DEV-DOG-2026-014/400/240",
    "installedComponents": [
      {
        "type": "mainboard",
        "name": "设备本体",
        "model": "D1 MAX",
        "caps": [
          "导航",
          "运动控制"
        ]
      },
      {
        "type": "camera_dual",
        "name": "双光摄像头",
        "model": "CAM-DUAL-Lite",
        "caps": [
          "拍照取证",
          "全程录像"
        ]
      },
      {
        "type": "ptz",
        "name": "云台",
        "model": "PTZ-Lite",
        "caps": [
          "云台PTZ控制"
        ]
      },
      {
        "type": "sensor",
        "name": "气体检测传感器",
        "model": "SEN-GAS-1",
        "caps": [
          "气体检测"
        ]
      }
    ],
    "loadedItems": [],
    "currentTask": null,
    "upcomingTasks": [
      {
        "name": "仓库月台安全巡检",
        "code": "T260919-01",
        "status": "待执行",
        "startTime": "2026-10-10 14:00",
        "template": "仓库月台安全巡检"
      }
    ]
  },
  {
    "id": 3,
    "name": "万为巡逻车 01",
    "code": "DEV-CAR-2026-006",
    "short": "车",
    "type": "巡逻车",
    "vendor": "万为",
    "model": "巡逻车",
    "conn": "在线",
    "biz": "充电中",
    "battery": 28,
    "health": "低电量",
    "access": "统一接入",
    "rtc": "rtc-car-006",
    "last": "刚刚",
    "pos": "南侧充电区",
    "caps": vehicleCaps['万为'],
    "channels": [
      "全景"
    ],
    "thumb": "https://picsum.photos/seed/DEV-CAR-2026-006/400/240",
    "installedComponents": [
      {
        "type": "mainboard",
        "name": "设备本体",
        "model": "万为巡逻车",
        "caps": [
          "导航",
          "运动控制"
        ]
      },
      {
        "type": "camera_dual",
        "name": "全景摄像头",
        "model": "CAM-PANO",
        "caps": [
          "拍照取证",
          "全程录像"
        ]
      },
      {
        "type": "ptz",
        "name": "云台",
        "model": "PTZ-Car",
        "caps": [
          "云台PTZ控制"
        ]
      },
      {
        "type": "light",
        "name": "照明灯",
        "model": "LIGHT-Car",
        "caps": [
          "灯光照明"
        ]
      }
    ],
    "loadedItems": [
      {
        "type": "signage",
        "name": "警示标识牌",
        "qty": "2",
        "note": "—"
      }
    ],
    "currentTask": {
      "name": "自动回充中",
      "code": "CHG-A3-001",
      "status": "回充中",
      "template": "回充流程",
      "progress": 50,
      "startTime": "10:18:32",
      "isCharging": true
    },
    "upcomingTasks": [
      {
        "name": "消防通道巡逻",
        "code": "T260918-03",
        "status": "待执行",
        "startTime": "2026-10-10 14:30",
        "template": "外围巡检模板"
      }
    ]
  },
  {
    "id": 4,
    "name": "有鹿清洁车 01",
    "code": "DEV-CLEAN-2026-021",
    "short": "洁",
    "type": "清洁车",
    "vendor": "有鹿",
    "model": "清洁车",
    "conn": "在线",
    "biz": "空闲",
    "battery": 61,
    "health": "正常",
    "access": "统一接入",
    "rtc": "rtc-clean-021",
    "last": "刚刚",
    "pos": "2号仓库月台充电位",
    "caps": [
      "云台 PTZ 控制",
      "云台拍照",
      "云台录像",
      "双向对讲",
      "语音播报",
      "红蓝灯警示",
      "爆闪",
      "照明"
    ],
    "channels": [
      "作业视角",
      "辅助视角"
    ],
    "thumb": "https://picsum.photos/seed/DEV-CLEAN-2026-021/400/240",
    "installedComponents": [
      {
        "type": "mainboard",
        "name": "设备本体",
        "model": "有鹿清洁车",
        "caps": [
          "导航",
          "运动控制"
        ]
      },
      {
        "type": "cleaner",
        "name": "清洁模组",
        "model": "CLN-Scrub-50",
        "caps": [
          "区域清扫"
        ]
      },
      {
        "type": "sensor",
        "name": "清洁传感器",
        "model": "SEN-CLN-1",
        "caps": [
          "状态采集"
        ]
      },
      {
        "type": "battery",
        "name": "电池组",
        "model": "BAT-LFP-50",
        "caps": []
      }
    ],
    "loadedItems": [],
    "currentTask": null,
    "upcomingTasks": []
  },
  {
    "id": 5,
    "name": "北门固定摄像头 01",
    "code": "DEV-CAM-2026-033",
    "short": "摄",
    "type": "固定摄像头",
    "vendor": "海康威视",
    "model": "DS-2CD7A",
    "conn": "在线",
    "biz": "监控中",
    "battery": null,
    "health": "正常",
    "access": "统一接入",
    "rtc": "—",
    "last": "刚刚",
    "pos": "北门立柱 · 固定",
    "caps": [
      "拍照取证",
      "全程录像"
    ],
    "channels": [
      "通道 01"
    ],
    "thumb": "https://picsum.photos/seed/DEV-CAM-2026-033/400/240",
    "installedComponents": [
      {
        "type": "camera",
        "name": "单目摄像头",
        "model": "DS-2CD7A",
        "caps": [
          "拍照取证",
          "全程录像"
        ]
      }
    ],
    "loadedItems": [],
    "currentTask": null,
    "upcomingTasks": [],
    "streamUrl": "rtsp://10.0.1.33/ch01",
    "resolution": "1920×1080 · 25fps",
    "storageDays": 30,
    "recordingPlan": {
      "mode": "全天录像",
      "startTime": "00:00",
      "endTime": "24:00",
      "retention": "保留 30 天",
      "codec": "H.265"
    },
    "aiEnabled": true,
    "area": "园区北门",
    "x": 215,
    "y": 118,
    "region": "北门"
  }
];
 const clone=x=>JSON.parse(JSON.stringify(x));
 const onlineDogSeed={...clone(seed.find(d=>d.code==='DEV-DOG-2026-014')),id:6,name:'智元 D1 MAX 巡检狗 02',code:'DEV-DOG-2026-015',conn:'在线',biz:'空闲',rtc:'rtc-dog-015',last:'刚刚',pos:'园区北门巡检区',currentTask:null,upcomingTasks:[]};
 delete onlineDogSeed.battery;delete onlineDogSeed.health;
 seed.push(onlineDogSeed);
 const chargingJiushiSeed={...clone(seed.find(d=>d.code==='DEV-RB-2026-001')),id:7,name:'九识无人车 02',code:'DEV-RB-2026-002',conn:'在线',biz:'充电中',battery:54,health:'正常',rtc:'rtc-jd-rb-002',last:'刚刚',pos:'南侧充电桩 02',currentTask:{name:'自动回充中',code:'CHG-JS-002',status:'回充中',template:'回充流程',progress:54,startTime:'10:42:15',isCharging:true},upcomingTasks:[]};
 seed.splice(1,0,chargingJiushiSeed);
 const pendingDogCode='DEV-DOG-2026-014';
 const pendingFixedSnapshot={id:'TASK-001',name:'仓库月台安全巡检',deviceKey:'dog',deviceCode:pendingDogCode,mapId:'dock',map:'马驹桥园区·仓库月台地图',mapVersionId:'dock-v3',mapVersion:'v3',remark:'注意月台作业车辆，检查消防设施状态。',points:[{id:'a',name:'园区正门岗',pos:[13.5,72.5],heading:0,actions:[]},{id:'b',name:'3号库装卸月台',pos:[25.5,63.2],heading:90,actions:[{type:'photo',params:{pan:32,tilt:-8,zoom:3}}]},{id:'c',name:'西侧消防通道',pos:[41,67],heading:180,actions:[{type:'stay',params:{duration:30}},{type:'photo',params:{pan:32,tilt:-8,zoom:3}},{type:'ai',params:{algorithms:['fire-equipment'],pan:32,tilt:-8,zoom:3}}]}]};
 const pendingEventSample={key:'device-preview:dog-event-001',code:'T261028-01',name:'1号月台烟火告警处置',type:'temp',status:'排队中',queuedAt:'2026-10-28 10:26:00',event:'烟火告警',mapId:'dock',map:'马驹桥园区·仓库月台地图',mapVersionId:'dock-v3',mapVersion:'v3',template:'1号月台烟火告警处置',steps:[{name:'云台拍照',type:'photo',params:{pan:32,tilt:-8,zoom:3}},{name:'红蓝灯警示',type:'warning',summary:'开启警示灯，提醒现场人员避让'},{name:'喊话',type:'shout',params:{content:'检测到烟火告警，请远离现场并保持通道畅通',volume:80}}]};
 function addPendingSamples(catalog){const dog=catalog.find(d=>d.code===pendingDogCode);if(!dog)return;dog.upcomingTasks=dog.upcomingTasks||[];if(!dog.upcomingTasks.some(t=>t.key===pendingEventSample.key||t.code===pendingEventSample.code))dog.upcomingTasks.push(clone(pendingEventSample));const fixed=dog.upcomingTasks.find(t=>t.code==='T260919-01');if(fixed&&!fixed.templateSnapshot){let saved=[];try{saved=JSON.parse(localStorage.getItem('jd-task-templates-v1'))||[]}catch{}const configured=Array.isArray(saved)&&saved.some(t=>(t.id===fixed.templateId||t.name===fixed.template)&&Array.isArray(t.points));if(!configured)fixed.templateSnapshot=clone(pendingFixedSnapshot)}}

 const pendingCleanerSample={key:'device-preview:cleaning-001',code:'T261028-02',name:'园区道路区域清扫',type:'fixed',status:'待执行',startTime:'2026-10-29 09:00',template:'园区道路清扫',templateSnapshot:{name:'园区道路清扫',deviceKey:'cleaner',deviceCode:'DEV-CLEAN-2026-021',mapId:'main',map:'马驹桥园区·园区总图',mapVersionId:'main-v12',mapVersion:'v12',cleanAreas:[{id:'clean-demo-1',areaId:'yard-a',name:'西侧道路清扫区'},{id:'clean-demo-2',areaId:'yard-b',name:'中央广场清扫区'},{id:'clean-demo-3',areaId:'yard-c',name:'东侧月台清扫区'}]}};
 // NVRs are directory containers; their channels remain ordinary camera devices.
 const nvrSeed=[{id:'NVR-001',code:'DEV-NVR-2026-001',name:'北门 NVR 01',type:'NVR',conn:'在线',groupName:'北门'},{id:'NVR-002',code:'DEV-NVR-2026-002',name:'仓库 NVR 01',type:'NVR',conn:'在线',groupName:'仓库'}];
 const cameraTemplate=seed.find(d=>d.code==='DEV-CAM-2026-033')||seed.find(d=>d.type==='固定摄像头');
 const channelSeed=[
  [601,'NVR-001','北门入口摄像头','DEV-CAM-2026-034','北门','园区北门','在线','通道 01'],
  [602,'NVR-001','北门出口摄像头','DEV-CAM-2026-035','北门','园区北门','在线','通道 02'],
  [603,'NVR-002','仓库月台摄像头','DEV-CAM-2026-036','仓库','1号仓库月台','在线','通道 01'],
  [604,'NVR-002','仓库通道摄像头','DEV-CAM-2026-037','仓库','1号仓库通道','在线','通道 02']
 ].map(([id,nvrId,name,code,groupName,area,conn,channel])=>({...clone(cameraTemplate),id,nvrId,name,code,type:'固定摄像头',groupName,region:groupName,area,pos:area,conn,health:conn==='在线'?'正常':'通信异常',channels:[channel],last:conn==='在线'?'刚刚':'8 分钟前',thumb:'',streamUrl:'',x:null,y:null}));
 const orgCameraSamples=[
  ['DEMO-CAM-ORG-01','产业园访客中心摄像头','产业园','访客中心入口','在线'],
  ['DEMO-CAM-ORG-02','产业园运营大厅摄像头','产业园','运营大厅','在线'],
  ['DEMO-CAM-ORG-03','华北区调度中心摄像头','产业园/华北区/马驹桥三期','调度中心入口','在线'],
  ['DEMO-CAM-ORG-04','华北区值班室摄像头','产业园/华北区/马驹桥三期','值班室走廊','在线']
 ];
 const snapshotCameraSamples=[
  ['DEMO-CAM-FRAME-01','7号楼负1层高压配电间1号枪机','产业园/华北区/马驹桥二期','7号楼负1层高压配电间','在线','camera-card-assets/power-room.jpg','2026-11-13 15:12:12'],
  ['DEMO-CAM-FRAME-02','11号楼顶层双电梯机房枪机','产业园/华北区/马驹桥二期','11号楼顶层双电梯机房','在线','camera-card-assets/elevator-room.jpg','2026-11-13 15:08:14']
 ];
 function addCameraSamples(catalog,samples){
  let id=Math.max(0,...catalog.map(d=>Number(d.id)||0));
  for(const [code,name,groupPath,area,conn,thumb="",snapshotAt] of samples){
   if(catalog.some(d=>d.code===code))continue;
   catalog.push({id:++id,code,name,groupPath,area,pos:area,type:'固定摄像头',conn,channels:[],thumb,snapshotAt,streamUrl:''});
  }
 }
 const migrationKey='jd-platform-camera-nvr-seed-v1';
 function normalizeCamera(d){
  const groupName=d.groupName||d.groupPath||d.group||d.region||d.area||'未分组';
  const path=cameraPath(d).join('/');
  const groupPath=path==='产业园/华北区'?'产业园/华北区/马驹桥三期':
   path==='产业园/华北区/马驹桥二期-2（产业）'?'产业园/华北区/马驹桥二期':d.groupPath;
  return {...d,groupName,groupPath};
 }
 function cockpitChannels(device,count,defaults){
  const channels=Array.isArray(device.channels)?device.channels.filter(Boolean):[];
  return [...new Set([...channels,...defaults])].slice(0,count);
 }
 function normalize(devices){return devices.map(d=>{
  if(d.type==='清洁车'){
   const channels=d.vendor==='有鹿'?cockpitChannels(d,2,['作业视角','辅助视角']):d.channels;
   return {...d,caps:['清洁'],channels};
  }
  if(d.type==='无人车')return d.vendor==='九识'
   ?{...d,caps:[...vehicleCaps['九识']],channels:cockpitChannels(d,2,['主视角','后视角'])}
   :{...d,caps:[]};
  if(d.type==='巡逻车'&&d.vendor==='万为')return {...d,caps:[...vehicleCaps['万为']],channels:cockpitChannels(d,1,['全景'])};
  return d.type==='固定摄像头'?normalizeCamera(d):d;
 })}
 function read(){
  let catalog=clone(seed);
  try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)&&saved.every(d=>d.code&&d.name))catalog=saved;
   if(!localStorage.getItem(migrationKey)){
    catalog.push(...clone(channelSeed).filter(c=>!catalog.some(d=>d.code===c.code)));
    localStorage.setItem(key,JSON.stringify(catalog));localStorage.setItem(migrationKey,'1');
   }
  }catch(e){catalog.push(...clone(channelSeed).filter(c=>!catalog.some(d=>d.code===c.code)))}
  const onlineDogMigration='jd-platform-online-dog-seed-v1';
  try{if(!localStorage.getItem(onlineDogMigration)){
   if(!catalog.some(d=>d.code===onlineDogSeed.code)){const added=clone(onlineDogSeed);if(catalog.some(d=>d.id===added.id))added.id=Math.max(0,...catalog.map(d=>Number(d.id)||0))+1;catalog.push(added)}
   localStorage.setItem(key,JSON.stringify(catalog));localStorage.setItem(onlineDogMigration,'1');
  }}catch(e){if(!catalog.some(d=>d.code===onlineDogSeed.code))catalog.push(clone(onlineDogSeed))}
  try{if(!localStorage.getItem('jd-device-pending-types-seed-v1')){addPendingSamples(catalog);localStorage.setItem(key,JSON.stringify(catalog));localStorage.setItem('jd-device-pending-types-seed-v1','1')}}catch(e){addPendingSamples(catalog)}
  try{if(!localStorage.getItem('jd-device-cleaning-preview-seed-v1')){const cleaner=catalog.find(d=>d.code==='DEV-CLEAN-2026-021');if(cleaner){cleaner.upcomingTasks=cleaner.upcomingTasks||[];if(!cleaner.upcomingTasks.some(t=>!['temp','event','临时任务','事件处置'].includes(t.type||t.taskType)))cleaner.upcomingTasks.push(clone(pendingCleanerSample))}localStorage.setItem(key,JSON.stringify(catalog));localStorage.setItem('jd-device-cleaning-preview-seed-v1','1')}}catch(e){}
  for(const [migration,samples] of [
   ['jd-platform-camera-org-samples-v1',orgCameraSamples],
   ['jd-platform-camera-snapshot-samples-v1',snapshotCameraSamples]
  ]){
   try{if(!localStorage.getItem(migration)){
    addCameraSamples(catalog,samples);
    localStorage.setItem(key,JSON.stringify(catalog));
    localStorage.setItem(migration,'1');
   }}catch(e){addCameraSamples(catalog,samples)}
  }
  try{if(!localStorage.getItem('jd-platform-jiushi-charging-seed-v1')){
   if(!catalog.some(d=>d.code===chargingJiushiSeed.code)){
    const added=clone(chargingJiushiSeed);
    if(catalog.some(d=>d.id===added.id))added.id=Math.max(0,...catalog.map(d=>Number(d.id)||0))+1;
    const idx=catalog.findIndex(d=>d.code==='DEV-RB-2026-001');
    if(idx>=0)catalog.splice(idx+1,0,added);else catalog.push(added);
   }
   localStorage.setItem(key,JSON.stringify(catalog));
   localStorage.setItem('jd-platform-jiushi-charging-seed-v1','1');
  }}catch(e){if(!catalog.some(d=>d.code===chargingJiushiSeed.code))catalog.push(clone(chargingJiushiSeed))}
  try{if(!localStorage.getItem('jd-platform-all-online-v1')){
   catalog.forEach(d=>{d.conn='在线';if(!d.last||d.last.includes('分钟前')||d.last.includes('昨天'))d.last='刚刚';});
   localStorage.setItem(key,JSON.stringify(catalog));
   localStorage.setItem('jd-platform-all-online-v1','1');
  }}catch(e){catalog.forEach(d=>{d.conn='在线';})}
  try{if(!localStorage.getItem('jd-platform-last-online-ganggang-v1')){
   catalog.forEach(d=>{if(d.conn==='在线'&&(!d.last||/秒前/.test(d.last)))d.last='刚刚';});
   localStorage.setItem(key,JSON.stringify(catalog));
   localStorage.setItem('jd-platform-last-online-ganggang-v1','1');
  }}catch(e){catalog.forEach(d=>{if(d.conn==='在线'&&(!d.last||/秒前/.test(d.last)))d.last='刚刚';})}
  try{if(catalog.some(d=>d.code==='DEV-DOG-2026-016')){
   catalog=catalog.filter(d=>d.code!=='DEV-DOG-2026-016');
   localStorage.setItem(key,JSON.stringify(catalog));
  }}catch(e){}
  try{if(!localStorage.getItem('jd-platform-caps-unified-v4')){
   const capMap={'云台PTZ控制':'云台 PTZ 控制','红蓝警示灯':'红蓝灯警示','喊话':'语音播报','警示灯':'车辆双闪'};
   catalog.forEach(d=>{if(Array.isArray(d.caps))d.caps=Array.from(new Set(d.caps.map(c=>capMap[c]||c)))});
   localStorage.setItem(key,JSON.stringify(catalog));
   localStorage.setItem('jd-platform-caps-unified-v4','1');
  }}catch(e){}
  try{if(!localStorage.getItem('jd-platform-fix-nvr-camera-type-v1')){
   const channelByCode=new Map(channelSeed.map(c=>[c.code,c]));
   let fixed=false;
   catalog=catalog.map(d=>{
    const tpl=channelByCode.get(d.code);
    if(tpl&&d.type!=='固定摄像头'){fixed=true;return clone(tpl);}
    return d;
   });
   if(fixed)localStorage.setItem(key,JSON.stringify(catalog));
   localStorage.setItem('jd-platform-fix-nvr-camera-type-v1','1');
  }}catch(e){}
  return normalize(catalog);
 }
 function save(devices){try{localStorage.setItem(key,JSON.stringify(devices))}catch(e){return false}window.dispatchEvent(new Event('jd-device-catalog-changed'));return true}
 function groups(){const devices=read();return [{id:'platform-robots',name:'机器人设备',devices:devices.filter(d=>d.type!=='固定摄像头').map(d=>({id:d.code,name:d.name,type:d.type}))},{id:'platform-cameras',name:'固定摄像头',devices:devices.filter(d=>d.type==='固定摄像头').map(d=>({id:d.code,name:d.name,type:d.type}))}]}
 const reportedCameraGroups=['北门','库区','仓库','充电区','主通道','物流区'];
 function cameraPath(d){const raw=d.groupPath||d.groupName||d.group||d.region||d.area||'未分组';return (Array.isArray(raw)?raw:String(raw).split(/\s*(?:\/|>|＞)\s*/)).map(x=>String(x).trim()).filter(Boolean)}
 function cameraGroupPaths(extra=[]){return [...new Set([...reportedCameraGroups.map(groupName=>({groupName})),...read().filter(d=>d.type==='固定摄像头'),...nvrSeed,...extra].map(d=>cameraPath(d).join('/')))]}
 function permissionTree(){
  const catalog=read(),leaf=d=>({id:d.code,name:d.name,type:'device',deviceType:d.type,children:[]}),root={id:'platform-cameras',name:'固定摄像头',type:'root',children:[]},folders=new Map([['',root]]);
  function folder(path){let parent=root,parts=[];path.forEach(name=>{parts.push(name);const key=parts.join('/');if(!folders.has(key)){const node={id:'camera-group:'+encodeURIComponent(key),name,type:'group',path:key,children:[]};folders.set(key,node);parent.children.push(node)}parent=folders.get(key)});return parent}
  cameraGroupPaths().forEach(path=>folder(path.split('/')));
  const nvrs=new Map();nvrSeed.forEach(nvr=>{const node={id:'camera-nvr:'+nvr.id,name:nvr.name,type:'nvr',children:[]};nvrs.set(nvr.id,node);folder(cameraPath(nvr)).children.push(node)});
  catalog.filter(d=>d.type==='固定摄像头').forEach(d=>{let parent=folder(cameraPath(d));if(d.nvrId){if(!nvrs.has(d.nvrId)){const node={id:'camera-nvr:'+d.nvrId,name:d.nvrName||d.nvrId,type:'nvr',children:[]};nvrs.set(d.nvrId,node);parent.children.push(node)}parent=nvrs.get(d.nvrId)}parent.children.push(leaf(d))});
  return [{id:'platform-robots',name:'机器人设备',type:'root',children:catalog.filter(d=>d.type!=='固定摄像头').map(leaf)},root];
 }
 function permissionIndex(tree=permissionTree()){
  const index=new Map();function walk(node,parent){const entry={node,parent,deviceIds:[],subtreeIds:[node.id]};index.set(node.id,entry);if(node.type==='device')entry.deviceIds.push(node.id);for(const child of node.children||[]){const sub=walk(child,node.id);entry.deviceIds.push(...sub.deviceIds);entry.subtreeIds.push(...sub.subtreeIds)}return entry}walk({id:'all',name:'全量设备',type:'root',children:tree},null);return index;
 }
 function permissionState(id,selected,tree=permissionTree()){
  const index=permissionIndex(tree),set=new Set(selected);function state(key){const entry=index.get(key);if(!entry)return {checked:false,partial:false};let current=entry;while(current){if(set.has(current.node.id))return {checked:true,partial:false};current=index.get(current.parent)}const children=entry.node.children||[];if(!children.length)return {checked:false,partial:false};const states=children.map(c=>state(c.id)),checked=states.every(s=>s.checked);return {checked,partial:!checked&&states.some(s=>s.checked||s.partial)}}return state(id);
 }
 function togglePermission(selected,id,checked,tree=permissionTree()){
  const index=permissionIndex(tree),target=index.get(id),set=new Set(selected);if(!target)return [...set];
  if(!checked){const ancestors=[];let entry=index.get(target.parent);while(entry){ancestors.push(entry);entry=index.get(entry.parent)}for(const ancestor of ancestors){if(!set.has(ancestor.node.id))continue;set.delete(ancestor.node.id);function preserve(node){for(const child of node.children||[]){const sub=index.get(child.id);if(child.id===id)continue;if(sub.subtreeIds.includes(id))preserve(child);else set.add(child.id)}}preserve(ancestor.node)}}
  target.subtreeIds.forEach(key=>set.delete(key));if(checked){let parent=index.get(target.parent),covered=false;while(parent){if(set.has(parent.node.id))covered=true;parent=index.get(parent.parent)}if(!covered)set.add(id)}return [...set];
 }
 function permissionScope(selected,tree=permissionTree()){
  const index=permissionIndex(tree),codes=new Set();selected.forEach(id=>index.get(id)?.deviceIds.forEach(code=>codes.add(code)));
  const grants=selected.filter(id=>index.has(id)&&id!=='all').filter(id=>{let parent=index.get(index.get(id).parent);while(parent){if(selected.includes(parent.node.id))return false;parent=index.get(parent.parent)}return true}).map(id=>index.get(id).node).filter(n=>n.type==='group'||n.type==='nvr'||n.type==='root').map(n=>({id:n.id,name:n.path||n.name,type:n.type}));
  return {codes,grants,unresolved:selected.filter(id=>!index.has(id))};
 }

 window.JDPlatformDevices={vehicleCapabilities:vendor=>[...(vehicleCaps[vendor]||[])],key,read,save,groups,cameraPath,cameraGroupPaths,permissionTree,permissionIndex,permissionState,togglePermission,permissionScope,nvrs:()=>clone(nvrSeed)};
})();
