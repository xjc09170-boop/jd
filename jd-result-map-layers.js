/* Reference spatial layers from unified-map-1105; independent of task execution overlays. */
(function(){
'use strict';
const referenceScene={
  zones:[
   {name:'主干道施工禁行区',type:'ban',pts:[[120,294],[880,294],[880,336],[120,336]]},
   {name:'1号楼前广场禁行区',type:'ban',pts:[[178,238],[322,238],[322,282],[178,282]]},
   {name:'3号楼禁行区',type:'ban',pts:[[556,248],[724,248],[724,286],[556,286]]},
   {name:'北门缓冲禁行区',type:'ban',pts:[[452,62],[538,62],[538,96],[452,96]]}
  ],
  "businessAreas": [
    {
      "id": "ba1",
      "name": "园区环线巡逻巡检区",
      "type": "patrolInspection",
      "pts": [
        [
          105,
          112
        ],
        [
          450,
          112
        ],
        [
          450,
          270
        ],
        [
          105,
          270
        ]
      ],
      "desc": "用于园区环线巡逻、巡检任务和业务点位归属",
      "on": true,
      "refs": 4
    },
    {
      "id": "ba2",
      "name": "3号楼巡逻巡检区",
      "type": "patrolInspection",
      "pts": [
        [
          542,
          112
        ],
        [
          732,
          112
        ],
        [
          732,
          236
        ],
        [
          542,
          236
        ]
      ],
      "desc": "用于3号楼巡逻巡检任务、检查项和异常定位",
      "on": true,
      "refs": 3
    },
    {
      "id": "ba3",
      "name": "南侧清洁作业区",
      "type": "cleaning",
      "pts": [
        [
          536,
          448
        ],
        [
          700,
          448
        ],
        [
          700,
          538
        ],
        [
          536,
          538
        ]
      ],
      "desc": "用于南侧道路清洁任务和相关点位归属",
      "on": true,
      "refs": 2
    }
  ],
  "points": [
    {
      "id": "pt1",
      "name": "北门入口巡逻点",
      "type": "patrol",
      "x": 495,
      "y": 118,
      "desc": "进入园区首点，周界与闸口巡逻检查",
      "businessAreaIds": [
        "ba1"
      ],
      "on": true,
      "refs": 3
    },
    {
      "id": "pt2",
      "name": "1号楼巡检点",
      "type": "inspection",
      "x": 250,
      "y": 185,
      "desc": "1号楼门前异常识别点位",
      "businessAreaIds": [
        "ba1"
      ],
      "on": true,
      "refs": 5
    },
    {
      "id": "pt3",
      "name": "园区环线巡逻点",
      "type": "patrol",
      "x": 150,
      "y": 315,
      "desc": "园区环线巡逻记录点位",
      "businessAreaIds": [
        "ba1",
        "ba3"
      ],
      "on": true,
      "refs": 9
    },
    {
      "id": "pt4",
      "name": "3号楼巡检点",
      "type": "inspection",
      "x": 640,
      "y": 185,
      "desc": "消防通道与动火区识别点位",
      "businessAreaIds": [
        "ba2"
      ],
      "on": true,
      "refs": 4
    },
    {
      "id": "pt5",
      "name": "北门缓冲巡逻点",
      "type": "patrol",
      "x": 495,
      "y": 80,
      "desc": "北门缓冲区域巡逻记录点位",
      "on": true,
      "refs": 2
    },
    {
      "id": "pt6",
      "name": "垃圾归集巡检点",
      "type": "inspection",
      "x": 405,
      "y": 490,
      "desc": "垃圾溢出 / 烟火识别",
      "on": true,
      "refs": 6
    },
    {
      "id": "pt7",
      "name": "2号楼巡检点",
      "type": "inspection",
      "x": 225,
      "y": 440,
      "desc": "园区消防安检点位",
      "on": true,
      "refs": 3
    },
    {
      "id": "pt8",
      "name": "停车场巡检点",
      "type": "inspection",
      "x": 620,
      "y": 400,
      "desc": "车辆违停识别取证",
      "businessAreaIds": [
        "ba3"
      ],
      "facilityId": "fc5",
      "on": true,
      "refs": 4
    },
    {
      "id": "pt9",
      "name": "东南周界巡逻点",
      "type": "patrol",
      "x": 800,
      "y": 500,
      "desc": "周界围栏入侵检测",
      "on": true,
      "refs": 1
    },
    {
      "id": "pt10",
      "name": "南门巡逻点",
      "type": "patrol",
      "x": 495,
      "y": 560,
      "desc": "南门周界巡逻记录点位",
      "on": true,
      "refs": 9
    }
  ],
  "facilities": [
    {
      "id": "fc1",
      "name": "北门车辆闸机",
      "type": "gate",
      "x": 468,
      "y": 74,
      "desc": "北门车辆出入口，支持通行状态查看",
      "businessAreaIds": [
        "ba1"
      ],
      "on": true,
      "refs": 2
    },
    {
      "id": "fc2",
      "name": "南侧充电桩组",
      "type": "charge",
      "x": 792,
      "y": 505,
      "desc": "巡逻车与清洁车共用充电区域",
      "businessAreaIds": [
        "ba3"
      ],
      "on": true,
      "refs": 4
    },
    {
      "id": "fc4",
      "name": "1号楼北侧固定摄像头",
      "type": "camera",
      "x": 240,
      "y": 152,
      "desc": "从视频汇聚平台导入，用于1号楼北侧视频联动",
      "businessAreaIds": [],
      "sourcePlatform": "视频汇聚平台",
      "sourceCameraId": "cam-b1-north-01",
      "cameraCode": "DEV-CAM-2026-035",
      "on": true,
      "refs": 0
    },
    {
      "id": "fc5",
      "name": "2号楼南侧固定摄像头",
      "type": "camera",
      "x": 422,
      "y": 253,
      "desc": "从视频汇聚平台导入，用于2号楼南侧视频联动",
      "businessAreaIds": [],
      "sourcePlatform": "视频汇聚平台",
      "sourceCameraId": "cam-b2-south-01",
      "cameraCode": "DEV-CAM-2026-039",
      "on": true,
      "refs": 1
    },
    {
      "id": "fc3",
      "name": "3号楼东侧固定摄像头",
      "type": "camera",
      "x": 710,
      "y": 145,
      "desc": "从视频汇聚平台导入，用于3号楼出入口视频联动",
      "businessAreaIds": [
        "ba2"
      ],
      "sourcePlatform": "视频汇聚平台",
      "sourceCameraId": "cam-b3-01",
      "cameraCode": "DEV-CAM-2026-041",
      "on": true,
      "refs": 1
    }
  ]
};
const groups=[
 {key:'zones',label:'公共语义',types:[['ban','禁行区','fa-ban','#be3659']]},
 {key:'businessAreas',label:'业务区域',types:[['patrolInspection','巡逻巡检区','fa-object-group','#059669'],['cleaning','清洁作业区','fa-leaf','#0f766e']]},
 {key:'points',label:'业务点位',types:[['patrol','巡逻点','fa-map-pin','#2563eb'],['inspection','巡检点','fa-check-square-o','#2563eb']]},
 {key:'facilities',label:'设施点位',types:[['charge','充电桩','fa-bolt','#7c3aed'],['gate','闸机 / 出入口','fa-sign-in','#059669'],['camera','固定摄像头','fa-video-camera','#d97706'],['hydrant','消防设施','fa-fire-extinguisher','#dc2626']]}
];
const keys=groups.flatMap(g=>g.types.map(t=>g.key+':'+t[0]));let applied=new Set(),draft=new Set(),host,layer,panel,trigger;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
function summary(){return applied.size===keys.length?'全部已选':applied.size?'已筛选':'未选图层'}
function close(){if(!panel)return;panel.hidden=true;trigger.setAttribute('aria-expanded','false')}
const bulkCheckboxes=[];
function syncDraft(){
 panel.querySelectorAll('input[data-map-layer]').forEach(input=>input.checked=draft.has(input.dataset.mapLayer));
 for(const {input,scope,count} of bulkCheckboxes){
  const selected=scope.filter(key=>draft.has(key)).length;
  input.checked=selected===scope.length;
  input.indeterminate=selected>0&&!input.checked;
  if(count)count.textContent='（'+selected+'）';
 }
}
function bulkCheckbox(scope, label, showCount=false){
 const control=el('label','result-map-filter-bulk');
 const input=el('input');
 input.type='checkbox';
 input.setAttribute('aria-label',label+'全选');
 input.onchange=()=>{
  for(const key of scope){
   if(input.checked)draft.add(key);
   else draft.delete(key);
  }
  syncDraft();
 };
 control.append(input,el('span','','全选'));
 const count=showCount?el('span','result-map-filter-bulk-count'):null;
 if(count)control.append(count);
 bulkCheckboxes.push({input,scope,count});
 return control;
}
function currentScene(){const record=typeof currentRecordData!=='undefined'?currentRecordData:null;return record?.mapSpatialSnapshot||record?.templateSnapshot?.mapSpatialSnapshot||referenceScene}
function draw(){if(!layer)return;window.JDOperationTooltip?.hide();layer.replaceChildren();const scene=currentScene();
 for(const group of groups)for(const [type,label,icon,color]of group.types){
  if(!applied.has(group.key+':'+type))continue;
  for(const object of (scene[group.key]||[]).filter(o=>o.type===type&&o.on!==false)){
   if(group.key==='businessAreas'||group.key==='zones'){
    const coords=object.pts||[];if(!coords.length)continue;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('result-base-area');svg.setAttribute('viewBox','0 0 1000 640');svg.setAttribute('preserveAspectRatio','none');svg.dataset.baseLayer=group.key+':'+type;
    const polygon=document.createElementNS(svg.namespaceURI,'polygon');polygon.setAttribute('points',coords.map(p=>p.join(',')).join(' '));polygon.setAttribute('fill',color);polygon.setAttribute('stroke',color);svg.append(polygon);layer.append(svg);
    const caption=el('span','result-base-area-name',object.name);caption.style.left=(Math.min(...coords.map(p=>p[0]))/10+1)+'%';caption.style.top=(Math.min(...coords.map(p=>p[1]))/6.4+1)+'%';caption.style.color=color;caption.dataset.baseLayer=group.key+':'+type;layer.append(caption);
   }else{
    if(!Number.isFinite(object.x)||!Number.isFinite(object.y))continue;
    const marker=el('span','result-base-marker');marker.dataset.baseLayer=group.key+':'+type;marker.style.left=(object.x/10)+'%';marker.style.top=(object.y/6.4)+'%';marker.style.setProperty('--map-object-color',color);marker.dataset.tooltip=object.name;marker.setAttribute('aria-label',label+' · '+object.name);marker.setAttribute('role','img');marker.tabIndex=0;const i=el('i','fa '+icon);i.setAttribute('aria-hidden','true');marker.append(i);layer.append(marker);
   }
  }
 }
 if(trigger){trigger.querySelector('.result-map-filter-summary').textContent=summary();trigger.classList.toggle('is-filtered',applied.size!==keys.length)}
}
function mount(){const map=document.getElementById('trajectory-container');if(!map)return;
 if(host?.isConnected){draw();return}
 layer=el('div','result-base-map-layers');layer.id='result-base-map-layers';layer.setAttribute('role','group');layer.setAttribute('aria-label','地图基础图层');map.prepend(layer);
 host=el('div','result-map-filter');trigger=el('button','result-map-filter-trigger');trigger.id='result-map-filter-trigger';trigger.type='button';trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','result-map-filter-panel');trigger.append(el('i','fa fa-filter'),el('b','','图层筛选'),el('span','result-map-filter-summary',summary()),el('i','fa fa-angle-down result-map-filter-chevron'));
 panel=el('section','result-map-filter-panel');panel.id='result-map-filter-panel';panel.setAttribute('aria-label','地图基础图层筛选');panel.hidden=true;
 bulkCheckboxes.length=0;
 const heading=el('header','result-map-filter-heading');
 const dismiss=el('button','result-map-filter-dismiss','×');
 dismiss.type='button';
 dismiss.setAttribute('aria-label','关闭图层筛选');
 dismiss.onclick=()=>{close();trigger.focus()};
 heading.append(el('b','','图层筛选'),bulkCheckbox(keys,'全部图层',true),dismiss);
 const list=el('div','result-map-filter-list');
 for(const group of groups){
  const section=el('section','result-map-filter-group');
  const groupHeading=el('div','result-map-filter-group-heading');
  const title=el('b','',group.label);
  title.id='result-map-filter-group-'+group.key;
  section.setAttribute('aria-labelledby',title.id);
  groupHeading.append(title,bulkCheckbox(group.types.map(([type])=>group.key+':'+type),group.label));
  const options=el('div','result-map-filter-options');
  for(const [type,name,icon,color] of group.types){
   const label=el('label','result-map-filter-option');
   const input=el('input');
   input.type='checkbox';
   input.dataset.mapLayer=group.key+':'+type;
   input.onchange=()=>{
    if(input.checked)draft.add(input.dataset.mapLayer);
    else draft.delete(input.dataset.mapLayer);
    syncDraft();
   };
   const glyph=el('i','fa '+icon);
   glyph.style.color=color;
   glyph.setAttribute('aria-hidden','true');
   label.append(input,glyph,el('span','',name));
   options.append(label);
  }
  section.append(groupHeading,options);
  list.append(section);
 }
 panel.append(heading,list);
 const footer=el('footer','result-map-filter-actions'),reset=el('button','result-map-filter-reset','重置'),apply=el('button','result-map-filter-apply','确认');reset.type=apply.type='button';reset.id='result-map-filter-reset';apply.id='result-map-filter-apply';reset.onclick=()=>{applied=new Set();draft=new Set();syncDraft();draw()};apply.onclick=()=>{applied=new Set(draft);draw();close();trigger.focus()};footer.append(reset,apply);panel.append(footer);const toolbar=el('div','result-map-tools');
 const fullscreen=el('button','result-map-filter-trigger result-map-fullscreen');
 fullscreen.type='button';
 const fullIcon=el('i','fa fa-expand');fullIcon.setAttribute('aria-hidden','true');
 const fullText=el('span','','全屏');
 fullscreen.append(fullIcon,fullText);
 const mapCard=map.parentElement;
 function syncFullscreen(){
  const active=document.fullscreenElement===mapCard;
  fullIcon.className='fa '+(active?'fa-compress':'fa-expand');
  fullText.textContent=active?'退出全屏':'全屏';
  fullscreen.setAttribute('aria-pressed',String(active));
 }
 fullscreen.onclick=async()=>{
  try{
   if(document.fullscreenElement===mapCard)await document.exitFullscreen();
   else await mapCard.requestFullscreen();
  }catch(error){
   fullscreen.title='当前浏览器无法打开地图全屏';
  }
 };
 document.addEventListener('fullscreenchange',syncFullscreen);
 syncFullscreen();
 host.append(trigger,panel);map.append(host,fullscreen);
 trigger.onclick=()=>{if(!panel.hidden){close();return}draft=new Set(applied);syncDraft();panel.hidden=false;trigger.setAttribute('aria-expanded','true')};document.addEventListener('pointerdown',e=>{if(!host.contains(e.target))close()});host.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();trigger.focus()}});draw();
}
function init(){const original=window.drawInteractiveMap;if(typeof original==='function')window.drawInteractiveMap=function(...args){const result=original.apply(this,args);mount();return result};mount()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
