(function(){
  'use strict';
  if(window.parent!==window&&new URLSearchParams(location.search).get('view')==='plan-preview')return;
  var templateKey='jd-task-templates-v1',planKey='jd-task-plans-v1',bridgePrefix='JD_TASK_EDITOR_V1:';
  const mainMap='马驹桥园区·园区总图';
  const wanweiTemplate={
    id:'WW-TPL-001',name:'园区周界巡逻',mapId:'main',versionId:'main-v12',
    points:[
      {id:'ww-1',name:'园区正门岗',pos:[18,30],actions:[]},
      {id:'ww-2',name:'西侧消防通道',pos:[23,72],actions:[]},
      {id:'ww-3',name:'3号库装卸月台',pos:[35,44],actions:[]}
    ]
  };
  const cleanerTask={id:'YL-CLEAN-002',name:'中央广场与东侧月台清扫',areaIds:['yard-b','yard-c']};
  const seed=[
    {
      id:'TASK-20261201-001',legacyId:'TASK-001',name:'仓库月台安全巡检',status:'saved',deviceKey:'dog',device:'智元 D1 MAX 巡检狗 01',
      online:true,mapId:'main',map:mainMap,mapVersionId:'main-v11',mapVersion:'v11',expectedMinutes:20,speed:50,returnCharge:true,
      points:[
        {id:'dog-gate',name:'园区正门岗',mapPointId:'gate',pos:[18,30],source:'地图已有点位',type:'nav',heading:0,actions:[]},
        {id:'dog-dock',name:'3号库装卸月台',mapPointId:'dock',pos:[35,44],source:'地图已有点位',type:'action',heading:90,actions:[
          {type:'stay',params:{duration:10},summary:'停留 10 秒'},
          {type:'photo',params:{ptzSource:'point',pan:32,tilt:-8,zoom:3,remark:'记录月台通行情况'}},
          {type:'ai',params:{ptzSource:'point',pan:32,tilt:-8,zoom:3,algorithms:['intrusion','fire']}}
        ]},
        {id:'dog-fire',name:'西侧消防通道',mapPointId:'fire',pos:[23,72],source:'地图已有点位',type:'action',heading:180,actions:[
          {type:'light',params:{duration:20},summary:'照明 20 秒'},
          {type:'strobe',params:{duration:5},summary:'爆闪 5 秒'}
        ]}
      ],
      algorithms:['roadWater'],segments:{'dog-gate->dog-dock':{actions:[{type:'ai',params:{algorithms:['roadWaste']}}],algorithms:['roadWaste']}}
    },
    {
      id:'TASK-20261201-002',legacyId:'TASK-002',name:'消防通道巡逻',status:'saved',deviceKey:'patrol',device:'万为巡逻车 01',
      online:true,mapId:'main',map:mainMap,mapVersionId:'main-v12',mapVersion:'v12',expectedMinutes:15,
      vendorTemplateId:wanweiTemplate.id,vendorTemplate:wanweiTemplate,
      points:wanweiTemplate.points.map(point=>({...point,source:'设备任务模版',type:'nav',
        actions:point.id==='ww-2'?[{type:'ai',params:{executionSource:'platform',algorithms:['fire']}}]:[]})),
      algorithms:['roadWaste']
    },
    {
      id:'TASK-20261202-003',legacyId:'TASK-006',name:'园区周界巡逻',status:'saved',deviceKey:'unmanned',device:'九识无人车 01',
      online:true,mapId:'main',map:mainMap,mapVersionId:'main-v12',mapVersion:'v12',expectedMinutes:12,
      points:[
        {id:'jiushi-gate',name:'园区正门岗',mapPointId:'gate',pos:[18,30],source:'设备已上报点位',type:'nav',actions:[
          {type:'photo',params:{ptzSource:'manual',pan:0,tilt:-6,zoom:1,remark:'记录正门岗现场通行情况'}},
          {type:'ai',params:{ptzSource:'manual',pan:0,tilt:-6,zoom:1,algorithms:['intrusion']}}
        ]},
        {id:'jiushi-dock',name:'3号库装卸月台',mapPointId:'dock',pos:[35,44],source:'设备已上报点位',type:'nav',actions:[
          {type:'speech',params:{content:'请保持月台通道畅通',volume:75,count:2},summary:'请保持月台通道畅通 · 音量 75% · 2 次'}
        ]}
      ],algorithms:['roadWater']
    },
    {
      id:'TASK-20261202-004',legacyId:'TASK-007',name:'中央广场与月台日常清扫',status:'saved',deviceKey:'cleaner',device:'有鹿清洁车 01',
      online:true,mapId:'main',map:mainMap,mapVersionId:'main-v12',mapVersion:'v12',expectedMinutes:30,
      cleaningTaskId:cleanerTask.id,cleaningTask:cleanerTask,
      cleanAreas:[
        {id:'YL-CLEAN-002-yard-b',areaId:'yard-b',name:'中央广场清扫区'},
        {id:'YL-CLEAN-002-yard-c',areaId:'yard-c',name:'东侧月台清扫区'}
      ]
    },
    {
      id:'TASK-20261203-005',legacyId:'TASK-008',name:'配电与充电区巡检模版（待配置）',status:'draft',enabled:false,
      deviceKey:'dog',device:'智元 D1 MAX 巡检狗 01',online:true,mapId:'main',map:mainMap,mapVersionId:'main-v11',mapVersion:'v11',
      points:[{id:'dog-charge-draft',name:'叉车充电区',mapPointId:'charge',pos:[71,59],source:'地图已有点位',type:'nav',heading:0,actions:[]}]
    }
  ];
  function normalizeCleanerTemplate(t){
    if(window.JDTaskAlgorithms)JDTaskAlgorithms.normalize(t);
    if(t.deviceKey!=='dog'){delete t.speed;delete t.returnCharge;}
    if(t.deviceKey==='unmanned'){
      t.globalActions=[];t.segments={};
      for(const point of t.points||[]){
        point.actions=(point.actions||[]).filter(action=>['stay','photo','ai','speech'].includes(action.type));
        for(const action of point.actions){
          if(!['photo','ai'].includes(action.type)||action.params?.ptzSource!=='point')continue;
          const {ptzPointId,pointPtzSnapshot,...params}=action.params;
          for(const key of ['pan','tilt','zoom']){
            if(params[key]==null&&pointPtzSnapshot?.[key]!=null)params[key]=pointPtzSnapshot[key];
          }
          action.params={...params,ptzSource:'manual'};
        }
      }
    }
    if(t.deviceKey!=='cleaner')return t;
    const configured=window.JDTaskMapCatalog.cleaningAreas(t.mapId);
    t.cleanAreas=(t.cleanAreas||[]).map(function(area){
      const boundary=area.boundary||configured.find(a=>a.id===area.areaId)?.boundary;
      return {id:area.id,areaId:area.areaId,name:area.name,...(boundary?{boundary}:{})};
    });
    const legacyTask=t.cleaningTaskId?{
      id:t.cleaningTaskId,name:t.cleaningTask?.name||t.cleaningTaskId,
      areaIds:t.cleaningTask?.areaIds||t.cleanAreas.map(area=>area.areaId)
    }:null;
    t.cleaningTasks=(Array.isArray(t.cleaningTasks)?t.cleaningTasks:legacyTask?[legacyTask]:[])
      .map(({id,taskNo,name,areaIds,pathIds})=>({
        id,
        ...(taskNo!=null?{taskNo}:{}),
        name,
        areaIds:[...(areaIds||[])],
        ...(Array.isArray(pathIds)&&pathIds.length?{pathIds:[...pathIds]}:{})
      }));
    t.cleaningTaskId=t.cleaningTasks[0]?.id||null;
    t.cleaningTask=t.cleaningTasks[0]||null;
    t.points=[];t.globalActions=[];t.segments={};t.algorithms=[];
    return t;
  }
  function clone(x){return JSON.parse(JSON.stringify(x))}
  function relDay(offset){
    var d=new Date(Date.now()+offset*86400000);
    return d.toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
  }
  var onceExamples=[
    {id:'PLAN-20261228-006',name:'重要访客路线临时巡检',templateId:'TASK-20261201-001',mode:'scheduled',repeat:'once',date:relDay(0),times:['14:30'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-007',name:'园区南门专项清扫',templateId:'TASK-20261202-004',mode:'scheduled',repeat:'once',date:relDay(1),times:['11:00'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-008',name:'凌晨外围周界安防巡逻',templateId:'TASK-20261202-003',mode:'scheduled',repeat:'daily',date:null,times:['01:30','04:30'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-009',name:'早高峰门岗通道巡检',templateId:'TASK-20261201-001',mode:'scheduled',repeat:'daily',date:null,times:['07:30','11:30'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-010',name:'中央广场早晚日常清扫',templateId:'TASK-20261202-004',mode:'scheduled',repeat:'daily',date:null,times:['06:30','13:30','19:00'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-011',name:'园区周界高频巡逻',origin:'mingyuan',templateId:'TASK-20261202-003',mode:'scheduled',repeat:'daily',date:null,times:['09:30','15:00','20:30'],weekDays:[],monthDays:[],loopCount:2,status:'saved',enabled:true},
    {id:'PLAN-20261228-012',name:'消防通道夜间重点巡逻',templateId:'TASK-20261201-002',mode:'scheduled',repeat:'daily',date:null,times:['18:30','22:00'],weekDays:[],monthDays:[],loopCount:2,status:'saved',enabled:true},
    {id:'PLAN-20261228-013',name:'配电室红外测温加巡',templateId:'TASK-20261201-001',mode:'scheduled',repeat:'once',date:relDay(0),times:['10:00'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-014',name:'东侧月台卸货区应急清扫',templateId:'TASK-20261202-004',mode:'scheduled',repeat:'once',date:relDay(0),times:['15:30'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-015',name:'库区夜间专项复检',origin:'mingyuan',templateId:'TASK-20261201-002',mode:'scheduled',repeat:'once',date:relDay(0),times:['21:15'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true},
    {id:'PLAN-20261228-016',name:'北门周界临时复核',templateId:'TASK-20261202-003',mode:'scheduled',repeat:'once',date:relDay(2),times:['10:15'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:true}
  ];
  var planSeed=[
    {id:'PLAN-20261208-005',legacyId:'PLAN-005',name:'北门夜巡待安排计划',templateId:'TASK-20261201-002',mode:'scheduled',repeat:'daily',date:null,times:[],weekDays:[],monthDays:[],loopCount:1,status:'draft',enabled:false},
    {id:'PLAN-20261202-001',legacyId:'PLAN-001',templateId:'TASK-20261201-001',mode:'scheduled',repeat:'daily',date:null,times:['09:00','16:00'],weekDays:[],monthDays:[],loopCount:2,status:'saved'},
    {id:'PLAN-20261203-002',legacyId:'PLAN-002',origin:'mingyuan',templateId:'TASK-20261201-002',mode:'scheduled',repeat:'weekly',date:null,times:['10:30'],weekDays:[1,3,5],monthDays:[],loopCount:3,status:'saved'},
    {id:'PLAN-20261205-004',legacyId:'PLAN-004',templateId:'TASK-20261201-002',mode:'scheduled',repeat:'once',date:'2026-12-12',times:['09:00'],weekDays:[],monthDays:[],loopCount:1,status:'saved',enabled:false,completedOnce:true},
    {id:'PLAN-20261204-003',legacyId:'PLAN-003',templateId:'TASK-20261201-002',mode:'scheduled',repeat:'monthly',date:null,times:['08:30'],weekDays:[],monthDays:[1,15],loopCount:2,status:'saved'},
    ...clone(onceExamples)
  ];
  var memory={templates:clone(seed),plans:clone(planSeed)},hasBridge=false;
  try{if(window.name.indexOf(bridgePrefix)===0){var bridged=JSON.parse(window.name.slice(bridgePrefix.length));if(Array.isArray(bridged.templates)&&Array.isArray(bridged.plans)){memory=bridged;hasBridge=true}}}
  catch(e){}
  try{{var stored=JSON.parse(localStorage.getItem(templateKey));if(Array.isArray(stored))memory.templates=stored;var plans=JSON.parse(localStorage.getItem(planKey));if(Array.isArray(plans))memory.plans=plans}}catch(e){}
  try{
    if(!localStorage.getItem('jd-plan-rich-examples-v2')){
      for(var ex of onceExamples){
        if(!memory.plans.some(function(p){return p.id===ex.id}))memory.plans.push(clone(ex));
      }
      localStorage.setItem(planKey,JSON.stringify(memory.plans));
      localStorage.setItem('jd-plan-rich-examples-v2','1');
    }
  }catch(e){}
  function migrateExamples(){
    const migrationKey='jd-fixed-task-examples-v2';
    if(memory.fixedTaskExamplesV2||JDTaskRules.read(migrationKey,false))return;
    const oldNames={
      'TASK-001':'仓库月台安全巡检','TASK-002':'消防通道巡逻','TASK-003':'配电与充电区巡检模版',
      'TASK-004':'1号仓库消防设施巡检','TASK-005':'北门与周界夜间巡逻'
    };
    const legacyId=item=>item.legacyId||item.id;
    const unmodified=template=>template&&oldNames[legacyId(template)]===template.name&&
      template.status==='saved'&&template.enabled!==false&&!template.remark&&
      !template.mingyuanReferenced&&!template.externalReferences?.length&&
      (template._configRevision||1)===1;
    const legacy=new Map(memory.templates.map(template=>[legacyId(template),template]));
    const queued=JDTaskRules.read('jd-task-pending-queue-v1',[]);
    const active=JDTaskRules.read('jd-task-runtime-records-v1',[]).filter(r=>['排队中','进行中','暂停中'].includes(r.status));
    const busy=template=>queued.some(job=>job.template?.id===template.id)||active.some(record=>record.templateId===template.id);
    const refersTo=(plan,template)=>plan.templateId===template.id||!!template.legacyId&&plan.templateId===template.legacyId;
    const retiredPlanTemplates={'PLAN-003':'TASK-004','PLAN-005':'TASK-005'};
    const replacement=legacy.get('TASK-002');
    for(const plan of memory.plans){
      const old=legacy.get(retiredPlanTemplates[legacyId(plan)]);
      const example=planSeed.find(item=>item.id===legacyId(plan));
      if(!replacement||!unmodified(old)||!refersTo(plan,old)||busy(old)||!example)continue;
      if(scheduleSignature(plan)!==scheduleSignature(example)||plan.status!==example.status)continue;
      plan.templateId=replacement.id;
      delete plan._confirmedConfigToken;
    }
    const retired=new Set(['TASK-003','TASK-004','TASK-005']);
    memory.templates=memory.templates.filter(template=>!retired.has(legacyId(template))||!unmodified(template)||
      busy(template)||memory.plans.some(plan=>refersTo(plan,template)));
    for(const example of seed){
      const old=legacy.get(example.id);
      if(old){
        if(unmodified(old)&&!old.points?.length&&!old.vendorTemplate){
          if(busy(old))continue;
          Object.assign(old,clone(example),{id:old.id,legacyId:old.legacyId});
        }
      }else if(!memory.templates.some(template=>template.name===example.name)){
        memory.templates.push(clone(example));
      }
    }
    memory.fixedTaskExamplesV2=true;
    JDTaskRules.write(migrationKey,true);
  }
  migrateExamples();
  function migrateIds(){
    const aliases={};memory.templates.forEach(t=>{const previous=t.id;if(!JDTaskRules.observe(previous)){t.legacyId=t.legacyId||previous;t.id=JDTaskRules.number('TASK','legacy:'+previous)}aliases[previous]=t.id;});
    memory.plans.forEach(p=>{p.templateId=aliases[p.templateId]||p.templateId;if(!JDTaskRules.observe(p.id)){p.legacyId=p.legacyId||p.id;p.id=JDTaskRules.number('PLAN','legacy:'+p.id)}});
  }
  migrateIds();
  migrateMapVersions();
  memory.templates.forEach(function(t){normalizeCleanerTemplate(t);if(t.status==='draft')t.enabled=false;if(typeof t.enabled!=='boolean')t.enabled=t.status!=='draft'&&t.status!=='disabled';if(t.status==='disabled')t.status='saved';delete t.version});
  memory.plans.forEach(function(p,i){if(!p.name){const base=memory.templates.find(t=>t.id===p.templateId)?.name||'固定任务计划';p.name=memory.plans.some(x=>x!==p&&x.name===base)?base+' '+(i+1):base}if(p.status==='draft')p.enabled=false;if(typeof p.enabled!=='boolean')p.enabled=p.status!=='draft'&&p.status!=='disabled';if(p.status==='disabled')p.status='saved';delete p.templateVersion});
  // Normalize IDs generated by the previous timestamp allocator after loading saved plans.
  function nextPlanId(){return JDTaskRules.number('PLAN','new:'+Date.now()+':'+Math.random())}
  var planIdsUpdated=false;
  memory.plans.forEach(function(p){if(/^PLAN-\d{10,}$/.test(p.id)){p.legacyId=p.legacyId||p.id;p.id=nextPlanId();planIdsUpdated=true}});
  initializeConfigTracking();
  persist();
  function resolveEnabled(input,old){if(input.status==='draft')return false;return typeof input.enabled==='boolean'?input.enabled:old&&old.status==='saved'?old.enabled:true}
  function persist(){
    try{localStorage.setItem(templateKey,JSON.stringify(memory.templates));localStorage.setItem(planKey,JSON.stringify(memory.plans))}catch(e){}
    // Same-tab bridge also keeps prototype handoff available when file storage is isolated.
    window.name=bridgePrefix+JSON.stringify(memory);
  }
  // Internal markers never appear as page fields. Each plan confirms independently.
  function migrateMapVersions(){if(!window.JDTaskMapCatalog)return;memory.templates.forEach(t=>{if(!t.mapVersionId){const p=JDTaskMapCatalog.legacy(t.deviceKey,t.mapId,t.deviceCode);if(p){t.mapVersionId=p.versionId;t.mapVersion=p.version}}})}
  function configToken(t){return t.id+':'+(t._configRevision||1)}
  function initializeConfigTracking(){
    memory.templates.forEach(t=>{if(!Number.isInteger(t._configRevision))t._configRevision=1});
    memory.plans.forEach(p=>{const t=memory.templates.find(t=>t.id===p.templateId);if(t&&!p._confirmedConfigToken)p._confirmedConfigToken=configToken(t)});
  }
  function canonical(value,key){
    if(Array.isArray(value))return value.map(v=>canonical(v,key));
    if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().filter(k=>value[k]!==undefined).map(k=>[k,canonical(value[k],k)]));
    if(['speed','duration','seconds','count','loops','volume','brightness','pan','tilt','zoom'].includes(key)&&typeof value==='string'&&value.trim()!==''&&Number.isFinite(Number(value)))return Number(value);
    return value;
  }
  function executionConfig(t){
    const cleaner=t.deviceKey==='cleaner',caps=JDTaskRules.deviceCapabilities(t),points=t.points||[];
    const action=a=>({type:a.type,params:a.params||{}});
    return JSON.stringify(canonical({vendorTemplateId:t.vendorTemplateId||null,expectedMinutes:t.expectedMinutes??null,deviceKey:t.deviceKey,deviceId:t.deviceId||t.deviceKey,mapId:t.mapId,mapVersionId:t.mapVersionId,
      speed:caps.speed?(t.speed??50):undefined,returnCharge:caps.returnCharge?t.returnCharge!==false:undefined,
      points:cleaner?[]:points.map(p=>({point:p.mapPointId||p.poiId||p.semanticId||p.pos||p.name,pos:p.pos,type:p.type,actions:(p.actions||[]).map(action)})),
      cleaningTasks:cleaner?(t.cleaningTasks||[]).map(task=>task.id):undefined,
      cleanAreas:cleaner?(t.cleanAreas||[]).map(a=>a.areaId||a.name):[],
      globalActions:cleaner?[]:(t.globalActions||[]).map(a=>action({...a,params:Object.fromEntries(Object.entries(a.params||{}).filter(([k])=>!['duration','count'].includes(k)))})),
      segments:cleaner?[]:points.slice(1).map((p,i)=>{const segment=(t.segments||{})[points[i].id+'->'+p.id]||{};return {actions:(segment.actions||[]).map(action),algorithms:[...(segment.algorithms||[])].sort()}}),
      algorithms:cleaner?[]:[...(t.algorithms||[])].sort()}));
  }
  function getTemplates(){syncStoredState();return clone(memory.templates).map(normalizeCleanerTemplate)}
  function getTemplate(id){if(!id)return null;return clone(memory.templates.find(x=>x.id===id||x.legacyId===id)||null)}
  function syncStoredState(){
    try{var templates=JSON.parse(localStorage.getItem(templateKey)),plans=JSON.parse(localStorage.getItem(planKey));if(Array.isArray(templates))memory.templates=templates.map(normalizeCleanerTemplate);if(Array.isArray(plans))memory.plans=plans;migrateExamples();migrateIds();migrateMapVersions();initializeConfigTracking()}catch(e){}
  }
  function getTemplateReferences(id,protectedOnly=false){
    JDTaskRules.runtime();syncStoredState();const t=getTemplate(id);if(!t)return [];
    const refs=memory.plans.filter(p=>p.templateId===t.id&&(!protectedOnly||(p.status!=='draft'&&p.enabled!==false&&!p.completedOnce)));
    refs.push(...JDTaskRules.queue().filter(job=>job.template.id===t.id).map(job=>({source:'queue',planId:job.options.planId})));
    refs.push(...JDTaskRules.read('jd-task-runtime-records-v1',[]).filter(r=>r.templateId===t.id&&['进行中','暂停中'].includes(r.status)).map(r=>({source:'execution',planId:r.planId})));
    if(t.mingyuanReferenced||(t.externalReferences||[]).length)refs.push({source:'mingyuan'});
    return clone(refs);
  }
  function getTemplateReview(planId,templateId,reviewedToken){
    syncStoredState();const t=getTemplate(templateId);if(!t)throw Error('关联模版不存在');
    const p=memory.plans.find(p=>p.id===planId),token=configToken(t);
    return {template:t,token,changed:!!((p?.templateId===t.id&&p._confirmedConfigToken!==token)||(reviewedToken&&reviewedToken!==token))};
  }
  function requireTemplateConfirmation(planId,templateId,reviewedToken,confirmedToken){
    const review=getTemplateReview(planId,templateId,reviewedToken);
    if(review.changed&&confirmedToken!==review.token){const e=Error('关联模版已发生修改，请查看最新配置，确认无误后继续');e.code='TEMPLATE_CHANGED';e.token=review.token;e.templateId=review.template.id;throw e}
    return review;
  }
  function nextTemplateId(){return JDTaskRules.number('TASK','new:'+Date.now()+':'+Math.random())}
  function saveTemplate(input){
    if(!input.name||!input.deviceKey||!input.mapId)throw Error('请完整填写模版名称、执行设备和关联地图');
    syncStoredState();
    input.name=JDTaskRules.text(input.name,50,'模版名称');
    if(window.JDTaskMapCatalog){const p=JDTaskMapCatalog.assertSelection(input.deviceKey,input.mapId,input.mapVersionId,input.deviceCode);input.map=p.mapName;input.mapVersion=p.version;}
    var old=getTemplate(input.id);
    input.remark=typeof input.remark==='string'?input.remark.trim():old?.remark||'';if(input.remark.length>200)throw Error('模版备注最多填写200字');
    JDTaskRules.parallelActionsValid(input.globalActions||[],'全程');
    for(const segment of Object.values(input.segments||{}))JDTaskRules.parallelActionsValid(segment.actions||[],'同一路段');
    normalizeCleanerTemplate(input);const capsInput=JDTaskRules.deviceCapabilities(input);if(!capsInput.speed)delete input.speed;if(!capsInput.returnCharge)delete input.returnCharge;
    const configChanged=!!old&&executionConfig(old)!==executionConfig(input);
    var fork=!!old&&getTemplateReferences(old.id,true).length>0&&(configChanged||input.name!==old.name||input.status!==old.status||input.remark!==(old.remark||''));
    if(fork&&input.name===old.name.trim())throw Error('当前引用不允许覆盖，请修改模版名称后另存');
    if(window.JDTaskAlgorithms)JDTaskAlgorithms.normalize(input);
    input.segments=Object.fromEntries(Object.entries(input.segments||{}).map(([key,segment])=>{
      const allowed=['ai','speech','warning','light','strobe'];
      const actions=(segment.actions||[]).map(a=>{if(!allowed.includes(a.type))throw Error('路段仅支持 AI 识别、语音播报、红蓝警示、照明和爆闪');const params=Object.fromEntries(Object.entries(a.params||{}).filter(([k])=>!['duration','seconds'].includes(k)));JDTaskRules.action(a.type,params);if(a.type==='ai'&&(!Array.isArray(params.algorithms)||!params.algorithms.length))throw Error('请选择路段识别算法');return {...a,params}});
      const selected=new Set(actions.filter(a=>a.type==='ai').flatMap(a=>a.params.algorithms||[])),legacy=(segment.algorithms||[]).filter(id=>!selected.has(id));if(legacy.length)actions.unshift({type:'ai',params:{algorithms:legacy}});
      return [key,{...segment,actions,algorithms:[...new Set(actions.filter(a=>a.type==='ai').flatMap(a=>a.params.algorithms||[]))]}];
    }));
    JDTaskRules.uniqueName(memory.templates,input.name,fork?null:old?.id,'模版名称');if(input.deviceKey!=='cleaner'){JDTaskRules.routeValid(input.points);JDTaskRules.algorithmsValid(input.algorithms,input.segments)}
    if(input.deviceKey!=='cleaner'){const globalTypes=new Set((input.globalActions||[]).map(a=>a.type));for(const a of input.globalActions||[])JDTaskRules.action(a.type,a.params,true);for(const p of input.points||[]){JDTaskRules.text(p.name,30,'点位名称');for(const a of p.actions||[]){if(globalTypes.has(a.type))throw Error('点位动作与全程动作冲突，请先移除同类点位动作');JDTaskRules.action(a.type,a.params)}}}
    input.globalActions=(input.globalActions||[]).map(a=>({...a,params:Object.fromEntries(Object.entries(a.params||{}).filter(([k])=>!['duration','count'].includes(k)))}));
    var item={id:fork||!input.id?nextTemplateId():old?.id||input.id,copiedFromTemplateId:fork?old.id:old&&old.copiedFromTemplateId||null,name:input.name,remark:input.remark,expectedMinutes:input.expectedMinutes??null,deviceKey:input.deviceKey,deviceId:input.deviceId||(old?.deviceKey===input.deviceKey?old?.deviceId:null)||input.deviceKey,device:input.device,online:input.online,deviceCode:input.deviceCode||window.JDTaskMapCatalog?.codes[input.deviceKey],mapId:input.mapId,map:input.map,mapVersionId:input.mapVersionId,mapVersion:input.mapVersion,mingyuanReferenced:fork?false:old?.mingyuanReferenced||false,externalReferences:fork?[]:old?.externalReferences||[],enabled:fork?input.status!=='draft':resolveEnabled(input,old),status:input.status||'saved',speed:input.speed,returnCharge:input.returnCharge,points:clone(input.points||[]),vendorTemplateId:input.vendorTemplateId||null,vendorTemplate:input.vendorTemplate?clone(input.vendorTemplate):null,cleaningTasks:input.deviceKey==='cleaner'?clone(input.cleaningTasks):undefined,cleanAreas:clone(input.cleanAreas||[]),globalActions:clone(input.globalActions||[]),segments:clone(input.segments||{}),algorithms:clone(input.algorithms||[])};
    const caps=JDTaskRules.deviceCapabilities(item);if(!caps.speed)delete item.speed;if(!caps.returnCharge)delete item.returnCharge;
    normalizeCleanerTemplate(item);
    item._configRevision=fork||!old?1:(old._configRevision||1)+(configChanged?1:0);
    var i=memory.templates.findIndex(function(x){return x.id===item.id});if(i<0)memory.templates.push(item);else memory.templates[i]=item;persist();return clone(item);
  }
  function executionInfo(p,records){
    const startedCount=new Set(records.filter(r=>r.planId===p.id&&r.start&&r.start!=='—'&&(!p.startDate||r.start.slice(0,10)>=p.startDate)).map(r=>r.executionGroup||r.key)).size;
    const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
    const expired=p.endMode==='count'?startedCount>=p.endCount:p.endMode==='date'&&p.endDate<today;
    return {startedCount,expired,enabled:expired?false:p.enabled};
  }
  function getPlans(){const records=JDTaskRules.runtime();syncStoredState();return clone(memory.plans).map(p=>({...p,...executionInfo(p,records),origin:p.origin||(planSeed.find(seed=>seed.id===(p.legacyId||p.id))?.origin)||'anghong'}))}
  function scheduleSignature(p){return JSON.stringify([p.mode,p.repeat,p.date,p.times,p.weekDays,p.monthDays])}
  function requireFutureSingle(p){
    if(p.mode!=='scheduled'||p.repeat!=='once')return;
    const date=String(p.date||''),time=(p.times||[])[0]||'',stamp=new Date(date+'T'+time+':00+08:00');
    const exact=Number.isFinite(stamp.getTime())&&stamp.toLocaleString('sv-SE',{timeZone:'Asia/Shanghai',hour12:false}).slice(0,16)===date+' '+time;
    if(!exact||stamp.getTime()<=Date.now())throw Error('请选择未来的执行日期和时间');
  }
  function savePlan(input){
    const currentResults=JDTaskRules.runtime();syncStoredState();const previousPlan=memory.plans.find(p=>p.id===input.id);
    if(previousPlan&&(previousPlan.mode==='immediate'||input.mode==='immediate')&&currentResults.some(r=>r.planId===input.id&&['排队中','进行中','暂停中'].includes(r.status)))throw Error('该计划仍有未结束任务，请完成或取消后再修改。');
    if(previousPlan?.completedOnce&&input.status!=='draft'){const future=input.mode==='scheduled'&&(input.repeat==='once'?new Date(input.date+'T'+(input.times?.[0]||'00:00')+':00+08:00').getTime()>Date.now():(input.times||[]).length>0);const changed=scheduleSignature(input)!==(previousPlan._completedScheduleSignature||scheduleSignature(previousPlan));if(!future||!changed)throw Error('请将执行时间调整到未来后保存');}
    var template=getTemplate(input.templateId);if(!template)throw Error('请选择关联任务模版');
    if(input.status!=='draft'&&(template.status!=='saved'||template.enabled===false))throw Error('关联模版未正式保存或已停用，请先完成并启用模版');
    if(!['immediate','scheduled'].includes(input.mode))throw Error('请选择执行模式');
    if(!Number.isInteger(input.loopCount)||input.loopCount<1||input.loopCount>99)throw Error('执行轮数须为1—99的整数');
    if(input.mode==='scheduled'&&input.status!=='draft'){
      if(!['once','daily','weekly','monthly'].includes(input.repeat))throw Error('请选择重复规则');
      var times=input.times||[];if(!times.length||times.some(function(t){return !/^([01]\d|2[0-3]):[0-5]\d$/.test(t)})||new Set(times).size!==times.length)throw Error('请填写有效且不重复的执行时间');
      if(input.repeat==='once'&&(times.length!==1||!/^\d{4}-\d{2}-\d{2}$/.test(input.date||'')))throw Error('单次执行须填写日期和一个时间点');
      if(input.repeat!=='once'){
        if(!input.startDate)throw Error('请选择开始日期');
        if(input.endMode==='date'&&(!input.endDate||input.endDate<input.startDate||input.endDate<new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})))throw Error('结束日期不得早于开始日期或今天');
        if(input.endMode==='count'&&(!Number.isSafeInteger(input.endCount)||input.endCount<1))throw Error('执行次数须为正整数');
      }
      requireFutureSingle(input);
      if(input.repeat==='weekly'&&(!(input.weekDays||[]).length||input.weekDays.some(function(d){return !Number.isInteger(d)||d<1||d>7})))throw Error('请选择有效的执行星期');
      if(input.repeat==='monthly'&&(!(input.monthDays||[]).length||input.monthDays.some(function(d){return !Number.isInteger(d)||d<1||d>31})))throw Error('请添加有效的每月执行日号');
    }
    const planName=JDTaskRules.uniqueName(memory.plans,input.name,input.id,'计划名称');
    const review=requireTemplateConfirmation(input.id,template.id,input.reviewedConfigToken,input.confirmedConfigToken);
    var item={_confirmedConfigToken:review.token,id:input.id||nextPlanId(),name:planName,origin:previousPlan?.origin||(planSeed.find(seed=>seed.id===(previousPlan?.legacyId||previousPlan?.id))?.origin)||input.origin||'anghong',completedOnce:input.status==='draft'?!!previousPlan?.completedOnce:false,templateId:template.id,enabled:input.status!=='draft',mode:input.mode,repeat:input.mode==='scheduled'?input.repeat:null,date:input.mode==='scheduled'&&input.repeat==='once'?input.date:null,times:input.mode==='scheduled'?clone(input.times||[]):[],weekDays:input.mode==='scheduled'&&input.repeat==='weekly'?clone(input.weekDays||[]):[],monthDays:input.mode==='scheduled'&&input.repeat==='monthly'?clone(input.monthDays||[]):[],loopCount:input.loopCount,status:input.status||'saved'};
    if(item.mode==='scheduled'&&item.repeat!=='once'){
      item.startDate=input.startDate;item.endMode=input.endMode||'never';
      if(item.endMode==='date')item.endDate=input.endDate;
      if(item.endMode==='count')item.endCount=input.endCount;
    }
    if(item.completedOnce)item._completedScheduleSignature=previousPlan._completedScheduleSignature||scheduleSignature(previousPlan);
    var previous=memory.plans.find(function(x){return x.id===item.id});if(previous&&previous.legacyId)item.legacyId=previous.legacyId;
    var i=memory.plans.findIndex(function(x){return x.id===item.id});if(i<0)memory.plans.push(item);else memory.plans[i]=item;persist();if(item.status!=='draft'&&item.mode==='immediate')runPlan(item.id);return clone(item);
  }
  function deleteTemplate(id){
    syncStoredState();
    if(getTemplateReferences(id).length)throw Error('该模版已被引用，无法删除');
    if(!memory.templates.some(function(t){return t.id===id}))throw Error('未找到对应模版');
    memory.templates=memory.templates.filter(function(t){return t.id!==id});persist();
  }
  function deletePlan(id){syncStoredState();if(!memory.plans.some(p=>p.id===id))throw Error('未找到对应计划');JDTaskRules.cancelPlan(id);syncStoredState();memory.plans=memory.plans.filter(p=>p.id!==id);persist()}
  function setEnabled(kind,id,value,options={}){
    JDTaskRules.runtime();syncStoredState();
    if(kind==='templates'&&!value&&getTemplateReferences(id,true).length)throw Error('模版存在已启用计划、待完成任务或外部引用，不能停用');
    if(typeof value!=='boolean')throw Error('启用状态无效');
    const item=memory[kind].find(x=>x.id===id);if(!item)throw Error('未找到对应记录');
    if(value&&item.completedOnce)throw Error('单次计划已执行完成，请编辑未来执行时间后保存');
    if(value&&item.status==='draft')throw Error('请先正式保存草稿');
    if(kind==='plans'&&value){
      if(executionInfo(item,JDTaskRules.runtime()).expired)throw Error('计划已结束，请先修改结束条件');
      requireFutureSingle(item);
      const t=getTemplate(item.templateId);if(!t||t.status!=='saved'||t.enabled===false)throw Error('关联模版未正式保存或已停用，请先完成并启用模版');
      const review=requireTemplateConfirmation(id,t.id,null,options.confirmedConfigToken);
      // Review synchronization can reload memory; mutate the current record only.
      const current=memory.plans.find(p=>p.id===id);current._confirmedConfigToken=review.token;current.enabled=true;persist();return clone(current);
    }
    item.enabled=value;persist();return clone(item);
  }
  function setTemplateEnabled(id,value){return setEnabled('templates',id,value)}
  function setPlanEnabled(id,value,options){return setEnabled('plans',id,value,options)}
  function runPlan(id,options={}){syncStoredState();const p=memory.plans.find(p=>p.id===id);if(!p||p.status==='draft'||p.completedOnce||p.enabled===false||executionInfo(p,JDTaskRules.runtime()).expired||p.startDate>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}))throw Error('该计划不能执行');if((p.mode==='immediate'||p.repeat==='once')&&(JDTaskRules.runtime().some(r=>r.planId===id&&['进行中','暂停中'].includes(r.status))||JDTaskRules.queue().some(j=>j.options.planId===id)))throw Error('该计划仍在执行中');const t=getTemplate(p.templateId);if(!t)throw Error('关联模版不存在');const r=JDTaskRules.start(t,{...options,origin:options.origin||p.origin||(planSeed.find(seed=>seed.id===(p.legacyId||p.id))?.origin)||'anghong',name:p.name||t.name,loopCount:p.loopCount,planId:p.id,singleUse:p.mode==='immediate'||p.repeat==='once'});syncStoredState();const current=memory.plans.find(x=>x.id===id);current.lastResultKey=r.key;persist();return r;}
  window.JDTaskStore={runPlan:runPlan,getTemplateReview:getTemplateReview,getTemplateReferences:getTemplateReferences,getTemplates:getTemplates,getTemplate:getTemplate,saveTemplate:saveTemplate,getPlans:getPlans,savePlan:savePlan,deleteTemplate:deleteTemplate,deletePlan:deletePlan,setTemplateEnabled:setTemplateEnabled,setPlanEnabled:setPlanEnabled};
})();
