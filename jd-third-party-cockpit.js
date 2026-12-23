(function(){
 const device=cockpitDevice;
 if(!['九识','有鹿'].includes(device?.vendor))return;
 const full=document.getElementById('fullBtn');
 const battery=document.getElementById('topBatRobotFront');
 if(battery){
   battery.textContent=device.battery==null?'—':device.battery+'%';
   battery.parentNode.previousElementSibling?.querySelector('rect:last-child')?.setAttribute('width',String((device.battery||0)*.22));
 }
 const make=(tag,attrs,html)=>{
  const node=document.createElement(tag);
  Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));
  node.innerHTML=html;
  return node;
 };
 const soft=make('div',{},'<button class="btn cockpit-soft-action rounded-lg px-4 py-2 text-sm font-bold flex items-center gap-2 border-2 border-rose-500 bg-rose-500/30 text-rose-100 hover:bg-rose-500/40 transition-all" title="紧急停止机器人" style="animation:emergencyPulse 1.5s ease-in-out infinite;box-shadow:0 0 16px rgba(244,63,94,.6),inset 0 0 12px rgba(244,63,94,.2);" type="button"><iconify-icon icon="lucide:octagon-alert" class="text-base"></iconify-icon>急停</button>').firstElementChild;
 if(device.vendor!=='九识')full.before(soft);
 const notice=make('div',{role:'status',class:'cockpit-command-feedback',hidden:''},'');
 document.body.append(notice);
 let refresh=()=>{},connected=device.conn==='在线',noticeTimer;
 function showNotice(msg){
  notice.textContent=msg;
  notice.hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>notice.hidden=true,2000);
 }
 function paintSoft(){soft.disabled=!connected}
 paintSoft();
 soft.onclick=()=>{
   if(!connected)return;
   window.dispatchEvent(new CustomEvent('jd-soft-stop-command',{detail:{deviceCode:device.code}}));
 };
 if(device.vendor==='九识'){
  const content=document.getElementById('jiushiControlBody');
  const launcher=document.getElementById('jiushiControlToggle');
  const standby=make('button',{id:'jiushiReturnStandby',type:'button',class:'btn console-charge-btn jiushi-return-standby'},
   '<iconify-icon icon="lucide:map-pin" aria-hidden="true"></iconify-icon><span>返回待命点</span>');
  const standbyDialog=make('dialog',{class:'jd-cockpit-dialog','aria-labelledby':'jiushiStandbyTitle'},
   '<form method="dialog"><h3 id="jiushiStandbyTitle">确认返回待命点</h3><p>确认后将下发返回待命点指令。</p><footer><button value="cancel" autofocus>取消</button><button class="jd-cockpit-primary" value="return">确认返回</button></footer></form>');
  const standbyStatus=make('span',{class:'jiushi-ptz-state',role:'status'},'');
  const jiushiHardSim=make('button',{id:'jiushiHardEStopBtn',type:'button',class:'jd-sim-hard-estop','aria-pressed':'false',title:'模拟设备本体硬急停按钮按下'},
   (window.JDCockpitEStopModal?.btnPowerSvg||'')+'<span>模拟硬急停</span>');
  let jiushiHardStopped=false;
  jiushiHardSim.onclick=()=>{
   jiushiHardStopped=true;
   jiushiHardSim.setAttribute('aria-pressed','true');
   refresh();
   window.JDCockpitEStopModal?.openHard({
    deviceName:device.name,
    vendor:'九识',
    onSimReset:()=>{
     jiushiHardStopped=false;
     jiushiHardSim.setAttribute('aria-pressed','false');
     refresh();
    }
   });
  };
  launcher.before(standby,jiushiHardSim);
  document.body.append(standbyDialog,standbyStatus);

  // 车辆控制模块（2个互斥切换按钮：靠边停车/继续任务、开启双闪/关闭双闪）
  const carIcon='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>';
  const pullIcon='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  const playIcon='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>';
  const hazardIcon='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>';
  const vehiclePanel=make('section',{id:'jiushiVehiclePanel',class:'jd-vehicle-panel','aria-labelledby':'jdVehicleTitle'},`
   <h3 id="jdVehicleTitle">${carIcon} 车辆控制</h3>
   <div class="jd-vehicle-grid">
    <button type="button" class="jd-vehicle-btn" id="jiushiPulloverBtn" aria-pressed="false"></button>
    <button type="button" class="jd-vehicle-btn" id="jiushiHazardBtn" aria-pressed="false"></button>
   </div>`);
  content.prepend(vehiclePanel);
  const pulloverBtn=vehiclePanel.querySelector('#jiushiPulloverBtn');
  const hazardBtn=vehiclePanel.querySelector('#jiushiHazardBtn');
  let pulledOver=false,hazardOn=false;
  function paintVehicleControls(){
   pulloverBtn.disabled=!connected;
   hazardBtn.disabled=!connected;
   pulloverBtn.setAttribute('aria-pressed',String(pulledOver));
   pulloverBtn.classList.toggle('is-resume',pulledOver);
   pulloverBtn.innerHTML=(pulledOver?playIcon:pullIcon)+'<span>'+(pulledOver?'继续任务':'靠边停车')+'</span>';
   pulloverBtn.title=!connected?'设备离线':pulledOver?'继续执行当前任务':'靠边停车';
   hazardBtn.setAttribute('aria-pressed',String(hazardOn));
   hazardBtn.classList.toggle('is-hazard',hazardOn);
   hazardBtn.innerHTML=hazardIcon+'<span>'+(hazardOn?'关闭双闪':'开启双闪')+'</span>';
   hazardBtn.title=!connected?'设备离线':hazardOn?'关闭车辆双闪':'开启车辆双闪';
  }
  pulloverBtn.onclick=()=>{
   if(!connected)return;
   pulledOver=!pulledOver;
   paintVehicleControls();
  };
  hazardBtn.onclick=()=>{
   if(!connected)return;
   hazardOn=!hazardOn;
   paintVehicleControls();
  };

  refresh=()=>{const locked=!connected||jiushiHardStopped;standby.disabled=locked||device.biz==='急停';pulloverBtn.disabled=locked;hazardBtn.disabled=locked;if(!locked)paintVehicleControls()};refresh();
  standby.title=standby.disabled?'设备离线':'返回待命点';
  standby.onclick=()=>{
   if(standby.disabled||device.conn!=='在线')return;
   if(window.JDCockpitEStopModal?.confirmReturnStandby){
    window.JDCockpitEStopModal.confirmReturnStandby({
     deviceName:device.name,
     onConfirm:()=>{
      if(standby.disabled||device.conn!=='在线')return;
      standby.classList.add('charging');
     }
    });
    return;
   }
   standbyStatus.textContent='';
   standbyDialog.returnValue='';
   standbyDialog.showModal();
  };
  standbyDialog.addEventListener('close',()=>{
   if(standby.disabled||standbyDialog.returnValue!=='return'||device.conn!=='在线')return;
   standbyStatus.textContent='返回待命点指令已下发（原型演示）';
  });
  const panel=make('section',{id:'jiushiIntercomPanel',class:'jd-intercom-panel','aria-labelledby':'jdIntercomTitle'},`
   <h3 id="jdIntercomTitle"><iconify-icon icon="lucide:mic" aria-hidden="true"></iconify-icon> 远程对讲</h3>
   <p data-intercom-state role="status">待机中</p>
   <div class="jd-intercom-vol">
    <div class="jd-intercom-vol-row">
     <div class="jd-intercom-vol-head">
      <span class="jd-intercom-vol-lbl"><iconify-icon icon="lucide:volume-2" aria-hidden="true"></iconify-icon><span>输出音量</span></span>
      <span class="jd-intercom-vol-val" data-intercom-out-val>100%</span>
     </div>
     <input type="range" min="0" max="100" value="100" class="jd-intercom-vol-slider" data-intercom-out-vol aria-label="输出音量">
    </div>
    <div class="jd-intercom-vol-row">
     <div class="jd-intercom-vol-head">
      <span class="jd-intercom-vol-lbl"><iconify-icon icon="lucide:mic" aria-hidden="true"></iconify-icon><span>输入音量</span></span>
      <span class="jd-intercom-vol-val" data-intercom-in-val>100%</span>
     </div>
     <input type="range" min="0" max="100" value="100" class="jd-intercom-vol-slider" data-intercom-in-vol aria-label="输入音量">
    </div>
   </div>
   <div class="jd-intercom-actions">
    <button type="button" class="jd-intercom-start"><iconify-icon icon="lucide:mic" aria-hidden="true"></iconify-icon><span>开始对讲</span></button>
    <button type="button" class="jd-intercom-audio" aria-pressed="false" aria-label="现场收音"><iconify-icon icon="lucide:volume-x" aria-hidden="true"></iconify-icon><span>开启收音</span></button>
   </div>`);
  content.append(panel);
  const start=panel.querySelector('.jd-intercom-start');
  const audioBtn=panel.querySelector('.jd-intercom-audio');
  const status=panel.querySelector('[data-intercom-state]');
  const outSlider=panel.querySelector('[data-intercom-out-vol]');
  const outVal=panel.querySelector('[data-intercom-out-val]');
  const inSlider=panel.querySelector('[data-intercom-in-vol]');
  const inVal=panel.querySelector('[data-intercom-in-val]');
  let active=false,audioEnabled=false;
  outSlider.oninput=()=>{outVal.textContent=outSlider.value+'%';};
  inSlider.oninput=()=>{inVal.textContent=inSlider.value+'%';};
  function syncUI(){
   const offline=device.conn!=='在线';
   start.disabled=offline;
   audioBtn.disabled=offline;
   outSlider.disabled=offline;
   inSlider.disabled=offline;
   start.querySelector('iconify-icon').setAttribute('icon',active?'lucide:square':'lucide:mic');
   start.querySelector('span').textContent=active?'结束对讲':'开始对讲';
   audioBtn.setAttribute('aria-pressed',String(audioEnabled));
   audioBtn.querySelector('iconify-icon').setAttribute('icon',audioEnabled?'lucide:volume-2':'lucide:volume-x');
   audioBtn.querySelector('span').textContent=audioEnabled?'关闭收音':'开启收音';
   panel.classList.toggle('is-active',active);
   status.textContent=offline?'设备离线':active?(audioEnabled?'双向对讲中':'单向喊话中'):'待机中';
  }
  function setActive(next){
   active=!!next;
   syncUI();
  }
  start.onclick=()=>setActive(!active);
  audioBtn.onclick=()=>{
   if(device.conn!=='在线')return;
   audioEnabled=!audioEnabled;
   syncUI();
  };
  window.addEventListener('pagehide',()=>setActive(false));
  setActive(false);

  // 九识充电中：整车在线，但车载盒子断电 → 仅影响云台视频流与云台控制，车辆控制 / 对讲 / 返回待命点 / 告警均正常
  const isJiushiCharging=device.biz==='充电中'||device.currentTask?.isCharging;
  if(isJiushiCharging){
   const batWrap=battery?.closest('.flex');
   if(batWrap&&!document.getElementById('jiushiChargingBizChip')){
    const boltSvg='<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
    const chip=make('span',{id:'jiushiChargingBizChip',class:'jd-charging-biz-chip',title:'充电期间云台断电休眠，车辆在线且其余功能正常'},boltSvg+'<span>充电中</span>');
    batWrap.after(chip);
   }

   const ptzOffIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.66 6H14a2 2 0 0 1 2 2v2.34l1 1L22 8v8"/><path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2l10 10Z"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
   const applyVideoSleep=()=>{
    document.querySelectorAll('.video-feed').forEach(feed=>{
     feed.classList.add('is-ptz-sleep');
     const statusTxt=feed.querySelector('[id^="camRecText"], .cam-status span:nth-child(2)');
     if(statusTxt)statusTxt.textContent='充电休眠';
     feed.querySelectorAll('.cam-btn').forEach(b=>{b.disabled=true;b.title='充电期间云台断电，暂不可用'});
     if(!feed.querySelector('.jd-ptz-charging-overlay')){
      const ov=make('div',{class:'jd-ptz-charging-overlay'},`<div class="jd-ptz-charging-card">
       <div class="jd-ptz-charging-icon">${ptzOffIcon}</div>
       <div class="jd-ptz-charging-title">设备充电中，云台视频流暂不可用</div>
       <div class="jd-ptz-charging-sub">充电期间云台供电已关闭，仅影响云台画面与云台控制，<br>其余功能正常，结束充电后自动恢复</div>
      </div>`);
      feed.appendChild(ov);
     }
    });
   };
   applyVideoSleep();
   const viewSel=document.getElementById('viewCountSelect');
   if(viewSel)viewSel.addEventListener('change',()=>setTimeout(applyVideoSleep,60));

   const ptzWrap=document.getElementById('jiushiPtzContent');
   if(ptzWrap){
    ptzWrap.classList.add('is-ptz-powered-off');
    const h3=ptzWrap.querySelector('h3');
    if(h3&&!h3.querySelector('.jd-ptz-off-tag')){
     h3.appendChild(make('span',{class:'jd-ptz-off-tag'},'充电断电 · 暂不可用'));
    }
    ptzWrap.querySelectorAll('button').forEach(b=>{b.disabled=true;b.title='设备充电中，云台暂不可用'});
    if(!ptzWrap.querySelector('.jd-ptz-off-note')){
     ptzWrap.appendChild(make('p',{class:'jd-ptz-off-note'},'设备充电中，云台供电已关闭，待充电结束后自动恢复控制'));
    }
    const out=document.querySelector('#jiushiControlSidebar output.jiushi-ptz-state');
    if(out)out.hidden=true;
   }
  }
  return;
 }

 // 返航充电：与机器狗顶栏一致（绿色描边 · 返航充电）
 const home=make('button',{id:'youluReturn',type:'button',class:'console-charge-btn rounded-lg px-3 py-1.5 text-xs font-semibold',title:'返航充电'},'<iconify-icon icon="lucide:battery-charging" aria-hidden="true"></iconify-icon><span>返航充电</span>');
 // 暂停作业 / 恢复作业：替代原「急停」按钮
 const pauseIcon='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/></svg>';
 const resumeIcon='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/></svg>';
 soft.id='youluPauseTask';
 soft.removeAttribute('style');
 let paused=false;
 function paintPauseBtn(){
  soft.disabled=!online;
  soft.setAttribute('aria-pressed',String(paused));
  if(paused){
   soft.className='btn rounded-lg px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 border border-emerald-400/55 bg-emerald-500/18 text-emerald-200 hover:bg-emerald-500/28 hover:border-emerald-300/75 transition-all';
   soft.innerHTML=resumeIcon+'<span>恢复作业</span>';
   soft.title=!online?'设备离线':'恢复当前清扫作业';
  }else{
   soft.className='btn rounded-lg px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 hover:border-amber-300/70 transition-all';
   soft.innerHTML=pauseIcon+'<span>暂停作业</span>';
   soft.title=!online?'设备离线':'暂停当前清扫作业';
  }
 }
 soft.onclick=()=>{
  if(!online)return;
  paused=!paused;
  paintPauseBtn();
 };
 const returning=make('dialog',{id:'youluReturnDialog',class:'jd-cockpit-dialog','aria-labelledby':'youluReturnTitle'},'<form method="dialog"><h3 id="youluReturnTitle">确认返航充电</h3><p>清洁车将返回充电位并开始充电。</p><footer><button value="cancel" autofocus>取消</button><button class="jd-cockpit-primary" value="return">确认返航</button></footer></form>');
 const youluHardSim=make('button',{id:'youluHardEStopBtn',type:'button',class:'jd-sim-hard-estop','aria-pressed':'false',title:'模拟设备本体硬急停按钮按下'},
  (window.JDCockpitEStopModal?.btnPowerSvg||'')+'<span>模拟硬急停</span>');
 const cleanerToggle=document.getElementById('jiushiControlToggle');
 if(cleanerToggle)cleanerToggle.before(home,soft,youluHardSim);
 else soft.before(home);
 document.body.append(returning);
 const status=document.getElementById('deviceStatusText'),dot=document.getElementById('deviceStatusDot');
 const statusBtn=document.getElementById('deviceStatusBtn');
 let online=false,stopped=false,returnActive=false;
 function render(){
  connected=online&&!stopped;paintSoft();
  status.textContent=online?'ONLINE · 已连接':'OFFLINE · 离线';
  status.style.color=online?'#6ee7b7':'#94a3b8';
  dot.style.background=online?'#34d399':'#94a3b8';
  dot.style.boxShadow=online?'0 0 10px #34d399':'none';
  youluHardSim.setAttribute('aria-pressed',String(stopped));
  home.disabled=!online||stopped||returnActive;
  home.classList.toggle('charging',returnActive);
  home.title=stopped?'急停未解除，无法返航充电':!online?'设备离线':returnActive?'返航充电指令已下发':'返航充电';
  home.querySelector('span').textContent=returnActive?'返航充电中':'返航充电';
  if(!online||stopped)paused=false;
  paintPauseBtn();
  soft.disabled=!online||stopped;
 }
 function receiveReport(report){
  const wasStopped=stopped;
  online=report.conn==='在线';
  stopped=report.hardEmergencyStop===true||String(report.emergencyButtonStatus||'').toLowerCase()==='emergencybuttonpressed'||report.biz==='急停';
  if(stopped||!online||report.biz==='空闲')returnActive=false;
  render();
  if(stopped&&!wasStopped){
   if(returning.open)returning.close('cancel');
   window.JDCockpitEStopModal?.openHard({
    deviceName:device.name,
    vendor:'有鹿',
    onSimReset:()=>{
     receiveReport({conn:online?'在线':'离线',hardEmergencyStop:false});
    }
   });
  }
 }
 youluHardSim.onclick=()=>receiveReport({conn:online?'在线':'离线',hardEmergencyStop:true});
 function refreshReport(){
  const report=window.JDPlatformDevices.read().find(item=>item.code===device.code);
  if(report)receiveReport(report);
 }
 window.addEventListener('jd-device-catalog-changed',refreshReport);
 window.addEventListener('storage',event=>{if(event.key==='jd-platform-devices-v1')refreshReport()});
 // 顶栏连接状态：点击切换在线 / 离线（与机器狗一致）
 if(statusBtn){
  statusBtn.setAttribute('role','button');
  statusBtn.setAttribute('tabindex','0');
  statusBtn.title='点击切换设备连接状态（演示）';
  const toggleConnection=()=>receiveReport({conn:online?'离线':'在线',hardEmergencyStop:stopped});
  statusBtn.onclick=toggleConnection;
  statusBtn.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleConnection()}};
 }
 home.onclick=()=>{
  if(!online||stopped)return;
  if(window.JDCockpitEStopModal?.confirmReturnCharge){
   window.JDCockpitEStopModal.confirmReturnCharge({
    deviceName:device.name,
    onConfirm:()=>{
     if(!online||stopped)return;
     returnActive=true;
     render();
    }
   });
   return;
  }
  returning.returnValue='';
  returning.showModal();
 };
 returning.addEventListener('close',()=>{
  if(returning.returnValue==='return'&&online&&!stopped){
   returnActive=true;
   render();
  }
 });
 refresh=render;receiveReport(device);
})();
