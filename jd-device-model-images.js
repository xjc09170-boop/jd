/* Standalone prototype: types come from device reports; only image overrides are editable. */
const deviceTypeStorageKey = 'jd-device-model-images-v1';
const deviceTypePlaceholder = 'jd-default-device.svg';
let deviceTypeImages = Object.create(null);
let deviceTypeDraft = null;
let deviceTypeReturnFocus;
function escapeDeviceType(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function deviceModelImageKey(bot){return JSON.stringify([String(bot.vendor||'').trim().toLowerCase(),String(bot.model||'').trim().toLowerCase()])}
function getReportedDeviceTypes(){
 const reports=new Map();
 devices.filter(d=>d.type!=='固定摄像头'&&d.vendor&&d.model).forEach(bot=>{const id=deviceModelImageKey(bot),type=reports.get(id)||{id,vendor:bot.vendor,model:bot.model,name:bot.vendor+' / '+bot.model,count:0};type.count++;reports.set(id,type)});
 return [...reports.values()];
}
function deviceTypeImage(bot){return deviceTypeImages[deviceModelImageKey(bot)]||deviceTypePlaceholder}
function deviceTypePreview(image, name) {
  return `<img src="${escapeDeviceType(image || deviceTypePlaceholder)}" alt="${escapeDeviceType(name)}" onerror="this.onerror=null;this.src=deviceTypePlaceholder">`;
}
function deviceTypeNotice(message) {
  document.querySelector('.dt-notice')?.remove();
  const notice = document.createElement('div'); notice.className='dt-notice'; notice.setAttribute('role','status'); notice.textContent=message;
  document.body.append(notice); setTimeout(()=>notice.remove(),3000);
}
function persistDeviceTypes() {
  try {
    localStorage.setItem(deviceTypeStorageKey,JSON.stringify({images:deviceTypeImages}));
    return true;
  } catch { deviceTypeNotice('保存失败，请压缩图片后重试'); return false; }
}
function closeDeviceTypeManager() {
  deviceTypeDraft=null; document.getElementById('deviceTypeOverlay')?.remove(); deviceTypeReturnFocus?.focus();
}
function openDeviceTypeManager() {
  deviceTypeDraft=null;
  if(!document.getElementById('deviceTypeOverlay')) deviceTypeReturnFocus=document.activeElement;
  document.getElementById('deviceTypeOverlay')?.remove();
  const types=getReportedDeviceTypes();
  const overlay=document.createElement('div'); overlay.id='deviceTypeOverlay'; overlay.className='dt-overlay';
  overlay.innerHTML=`<section class="dt-dialog" data-ui role="dialog" aria-modal="true" aria-labelledby="dtTitle">
    <header class="dt-header"><div><h2 id="dtTitle">设备图片配置</h2><p class="dt-description">按厂商与型号统一配置，同型号设备共用图片</p></div><button class="dt-btn dt-icon dt-close" aria-label="关闭" onclick="closeDeviceTypeManager()"><i class="fa fa-times" aria-hidden="true"></i></button></header>
    <div class="dt-body">
    <div class="dt-table-scroll"><table class="dt-table"><colgroup><col style="width:24%"><col style="width:30%"><col style="width:30%"><col style="width:16%"></colgroup><thead><tr><th>厂商</th><th>型号</th><th>展示图片</th><th>操作</th></tr></thead><tbody>${types.map(type=>{
      const image=deviceTypeImages[type.id];
      return `<tr><td><div class="dt-type-cell"><div class="dt-thumbnail">${deviceTypePreview(image,type.name)}</div><span class="dt-type-name">${escapeDeviceType(type.vendor)}</span></div></td><td><b class="dt-model-name">${escapeDeviceType(type.model)}</b></td><td><span class="dt-image-state ${image?'is-ready':'is-default'}"><i class="fa ${image?'fa-check-circle':'fa-picture-o'}" aria-hidden="true"></i>${image?'自定义图片':'默认图片'}</span></td><td><button class="dt-btn dt-icon" data-type-image="${escapeDeviceType(type.id)}" title="配置图片" aria-label="配置${escapeDeviceType(type.name)}的图片"><i class="fa fa-picture-o" aria-hidden="true"></i></button></td></tr>`;
    }).join('') || '<tr><td colspan="4">暂无已上报厂商和型号的机器人</td></tr>'}</tbody></table></div><p class="dt-list-note">厂商与型号来自设备上报。保存后，同厂商、同型号设备的列表与卡片同步更新。</p></div>
    <footer class="dt-footer"><button class="dt-btn" onclick="closeDeviceTypeManager()">关闭</button></footer></section>`;
  document.body.append(overlay);
  overlay.addEventListener('click',event=>{const button=event.target.closest('[data-type-image]');if(button)editDeviceTypeImage(button.dataset.typeImage);});
  overlay.querySelector('button').focus();
}
function editDeviceTypeImage(id) {
  const type=getReportedDeviceTypes().find(item=>item.id===id);
  if(!type) return;
  deviceTypeDraft={id,image:deviceTypeImages[id] || '',loading:false};
  const dialog=document.querySelector('#deviceTypeOverlay .dt-dialog'); dialog.classList.add('dt-dialog-editor');
  dialog.innerHTML=`<header class="dt-header"><div><h2 id="dtTitle">配置设备图片</h2><p class="dt-description">图片将用于同厂商、同型号机器人的列表和卡片</p></div><button class="dt-btn dt-icon dt-close" onclick="openDeviceTypeManager()" aria-label="返回图片配置列表"><i class="fa fa-times" aria-hidden="true"></i></button></header>
    <form id="dtForm"><div class="dt-body"><div class="dt-editor-field"><span class="dt-label">厂商 / 型号</span><div class="dt-reported-name">${escapeDeviceType(type.name)}</div></div>
    <div class="dt-editor-field"><label class="dt-label" id="dtImageLabel">展示图片</label><div class="dt-upload-panel"><button type="button" class="dt-upload" id="dtUpload" aria-labelledby="dtImageLabel" onclick="document.getElementById('dtFile').click()">${deviceTypePreview(deviceTypeDraft.image,'设备图片预览')}</button><div class="dt-upload-info"><button type="button" class="dt-btn" onclick="document.getElementById('dtFile').click()"><i class="fa fa-upload" aria-hidden="true"></i><span id="dtUploadLabel">${deviceTypeDraft.image?'更换图片':'上传图片'}</span></button><button type="button" class="dt-btn" id="dtResetImage" onclick="resetDeviceTypeDraftImage()">恢复默认图片</button><p class="dt-muted">支持 PNG、JPG、WebP，最大 5 MB。</p><p class="dt-muted">建议 800 × 600 px（4:3），透明或白色背景，设备主体完整居中。</p></div></div><input id="dtFile" type="file" accept="image/png,image/jpeg,image/webp" hidden><p class="dt-field-note">未配置时使用默认图片，无需上传也可正常展示。</p></div><p id="dtError" class="dt-error" role="alert"></p></div>
    <footer class="dt-footer"><button type="button" class="dt-btn" onclick="openDeviceTypeManager()">取消</button><button type="submit" class="dt-btn primary">保存图片</button></footer></form>`;
  document.getElementById('dtFile').addEventListener('change',loadDeviceTypeImage);
  document.getElementById('dtForm').addEventListener('submit',saveDeviceTypeImage);
  document.getElementById('dtUpload').focus();
}
function loadDeviceTypeImage(event) {
  const file=event.target.files[0],draft=deviceTypeDraft;
  if(!file || !draft) return;
  const error=document.getElementById('dtError');
  if(!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>5*1024*1024) {error.textContent='请选择不超过 5 MB 的 PNG、JPG 或 WebP 图片';return;}
  const revision=(draft.revision || 0)+1; draft.revision=revision; draft.loading=true; error.textContent='正在处理图片…';
  const active=()=>deviceTypeDraft===draft && draft.revision===revision;
  const fail=message=>{if(active()){draft.loading=false;error.textContent=message;}};
  const reader=new FileReader(); reader.onerror=()=>fail('图片读取失败，请重新选择');
  reader.onload=()=>{
    if(!active())return;
    const img=new Image(); img.onerror=()=>fail('无法读取图片内容，请选择有效图片');
    img.onload=()=>{
      if(!active())return;
      try {
        const scale=Math.min(1,960/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
        canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
        canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
        draft.image=canvas.toDataURL('image/webp',.85);draft.loading=false;
        document.getElementById('dtUpload').innerHTML=deviceTypePreview(draft.image,'类型图片预览');
        document.getElementById('dtUploadLabel').textContent='更换图片';error.textContent='';
      } catch {fail('图片处理失败，请重新选择');}
    };img.src=reader.result;
  };reader.readAsDataURL(file);
}
function saveDeviceTypeImage(event) {
  event.preventDefault();const draft=deviceTypeDraft;
  if(!draft)return;
  if(draft.loading){document.getElementById('dtError').textContent='请等待图片处理完成';return;}
  const previous=deviceTypeImages[draft.id];
  if(draft.image)deviceTypeImages[draft.id]=draft.image;else delete deviceTypeImages[draft.id];
  if(!persistDeviceTypes()){if(previous)deviceTypeImages[draft.id]=previous;else delete deviceTypeImages[draft.id];return;}
  renderRows();openDeviceTypeManager();deviceTypeNotice(draft.image?'设备图片已保存':'已恢复默认图片');
}
try {
  const raw=localStorage.getItem(deviceTypeStorageKey),saved=JSON.parse(raw || 'null');
  const valid=value=>typeof value==='string' && /^data:image\/(png|jpeg|webp);base64,/.test(value);
  if(saved && saved.images && typeof saved.images==='object'){
    Object.entries(saved.images).forEach(([id,value])=>{if(valid(value))deviceTypeImages[id]=value;});
  }

} catch { /* Defaults remain available if local settings cannot be read. */ }
document.addEventListener('keydown',event=>{
  const overlay=document.getElementById('deviceTypeOverlay');if(!overlay)return;
  if(event.key==='Escape'){closeDeviceTypeManager();return;}
  if(event.key==='Tab'){
    const targets=[...overlay.querySelectorAll('button:not(:disabled),input:not([hidden])')],first=targets[0],last=targets[targets.length-1];
    if(event.shiftKey && document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus();}
  }
});

function resetDeviceTypeDraftImage(){if(!deviceTypeDraft)return;deviceTypeDraft.revision=(deviceTypeDraft.revision||0)+1;deviceTypeDraft.loading=false;deviceTypeDraft.image='';document.getElementById('dtUpload').innerHTML=deviceTypePreview('', '默认图片');document.getElementById('dtUploadLabel').textContent='上传图片';document.getElementById('dtError').textContent=''}
window.JDDeviceModelImages={image:deviceTypeImage,key:deviceModelImageKey,getReportedTypes:getReportedDeviceTypes};
document.addEventListener('DOMContentLoaded',()=>renderRows(),{once:true});
window.addEventListener('storage',e=>{if(e.key!==deviceTypeStorageKey)return;try{const saved=JSON.parse(e.newValue||'null');deviceTypeImages=Object.create(null);for(const [id,value] of Object.entries(saved?.images||{}))if(typeof value==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(value))deviceTypeImages[id]=value;renderRows()}catch(e){}});
