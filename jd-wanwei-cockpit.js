// Adapt the shared cockpit to the patrol car's reported and documented capabilities.
function setupWanweiCockpit(device) {
  const id = name => document.getElementById(name);
  const find = selector => document.querySelector(selector);
  const hide = node => node?.classList.add('hidden');
  const withLocation = state.deviceConnected && !!device.pos;
  document.title = device.name + ' · 驾驶舱';
  id('currentDeviceName').textContent = device.name;
  id('deviceStatusBtn').removeAttribute('onclick');
  id('deviceStatusBtn').title = '设备连接状态';

  const network = id('cockpitNetwork');
  if (network?.nextElementSibling?.classList.contains('w-px')) network.nextElementSibling.remove();
  network?.remove();
  const mode = id('topControlMode');
  const modeWrap = mode?.parentElement;
  if (modeWrap?.previousElementSibling?.classList.contains('w-px')) modeWrap.previousElementSibling.remove();
  if (modeWrap) { modeWrap.hidden = true; modeWrap.style.setProperty('display', 'none', 'important'); }
  mode.id = 'wanweiRunningState';
  const gait = id('topGait')?.parentElement;
  if (gait?.previousElementSibling?.classList.contains('w-px')) gait.previousElementSibling.remove();
  if (gait?.nextElementSibling?.classList.contains('w-px')) gait.nextElementSibling.remove();
  gait?.remove();
  mode.setAttribute('aria-live', 'polite');

  const physicalStop = String(device.emergencyButtonStatus || '').toLowerCase();
  state.hardEmergencyStop = physicalStop === 'emergencybuttonpressed';
  state.softEmergencyStop = state.deviceConnected && device.biz === '急停';

  const hardButton = id('hardEmergencyBtn');
  if (hardButton) {
    hardButton.setAttribute('aria-pressed', String(state.hardEmergencyStop));
  }
  const stopButton = find('[onclick="emergencyStop()"]');
  stopButton.id = 'softEmergencyBtn';
  stopButton.title = '紧急停止机器人';
  stopButton.disabled = !state.deviceConnected;
  stopButton.classList.toggle('motion-locked', stopButton.disabled);

  id('consolePostureList').closest('.console-module').remove();
  id('consoleModeList').closest('.console-module').remove();
  // 侧栏不再展示车辆图片（机器狗侧栏同样不展示）
  find('.console-robot-image')?.remove();
  const consolePanel = id('consolePanel');
  consolePanel.classList.add('wanwei-console');

  const periph = id('periphTabSelect');
  periph.querySelector('[value=combo]').textContent = '语音与灯光';
  const center = find('#periphPtz .ptz-reset');
  center.title = '云台归中';
  center.setAttribute('aria-label', '云台归中');

  // 保留音频音量滑块，与智元巡检狗保持一致
  const warning = find('[data-clight="警示灯"]');
  const lampRow = warning.closest('.combo-section');
  const lampControls = warning.parentElement;
  lampControls.classList.replace('grid-cols-3', 'grid-cols-1');
  lampControls.replaceChildren(warning);
  state.wanweiWarningLight ??= state.comboLight === '警示灯';
  lampRow.classList.add('ww-lamp-row');
  lampRow.querySelector('span').textContent = '警示灯';
  warning.removeAttribute('onclick');
  warning.classList.replace('console-mode-btn', 'ww-lamp-switch');
  warning.setAttribute('aria-label', '警示灯');
  warning.title = '开启或关闭警示灯';
  warning.replaceChildren();
  const updateWarning = () => warning.setAttribute('aria-pressed', String(state.wanweiWarningLight));
  updateWarning();
  warning.addEventListener('click', () => {
    if (!guardPanel()) return;
    state.wanweiWarningLight = !state.wanweiWarningLight;
    persist();
    updateWarning();
  });

  const modes = id('comboBroadcastList');
  modes.classList.add('ww-voice-modes');
  modes.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const live = modes.querySelector('[data-bmode="实时喊话"]');
  if (live) live.textContent = '远程对讲';
  modes.querySelector('[data-bmode="文件广播"]')?.remove();
  const txt = modes.querySelector('[data-bmode="文字喊话"]');
  if (txt) txt.textContent = '文字播报';
  if (state.broadcastMode === '双向对讲') state.broadcastMode = '实时喊话';
  const input = id('comboTextInput');
  input.maxLength = 50;
  input.placeholder = '请输入要广播的文字（最多 50 字符）';
  const modal = id('comboTextModal');
  modal.querySelector('.combo-text-modal-head > span').textContent = '编辑广播文字';
  const preset = document.createElement('select');
  preset.className = 'combo-select ww-text-preset';
  preset.setAttribute('aria-label', '选择已有文字');
  preset.append(new Option('选择已有文字', ''));
  state.presetTexts.forEach(text => preset.append(new Option(text, text)));
  preset.addEventListener('change', () => {
    if (!preset.value) return;
    input.value = preset.value;
    input.dispatchEvent(new Event('input', {bubbles: true}));
  });
  input.before(preset);
  id('comboTextCount').previousElementSibling.textContent = '车端需联网';
  setupWanweiTextModalDrag(modal);

  const cameraCount = Math.min(3, Math.max(1, device.channels?.length || 0));
  const views = id('viewCountSelect');
  [...views.options].filter(option => Number(option.value) > cameraCount).forEach(option => option.remove());
  views.disabled = cameraCount < 2;
  views.closest('.view-selector').hidden = cameraCount < 2;
  const mapPanel = id('mapFloatingPanel');
  if (mapPanel) {
    mapPanel.style.width = 'min(640px, calc(100vw - 32px))';
    mapPanel.style.height = 'auto';
  }
  const map = find('.map-floating-body');
  map.style.flex = 'none';
  map.style.aspectRatio = '667 / 500';
  map.style.backgroundImage = 'url("园区地图.jpeg")';
  map.style.backgroundSize = '100% 100%';
  map.querySelector('.map-route')?.remove();
  const mapLabelEl = map.querySelector('.map-label');
  if (mapLabelEl) mapLabelEl.textContent = '园区总图';
  const marker = map.querySelector('.map-pin');
  marker.style.left = '61%';
  marker.style.top = '76%';
  const arrow = document.createElement('span');
  arrow.className = 'absolute text-white text-xs';
  arrow.style.transform = 'translate(-1px,-11px) rotate(34deg)';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '▲';
  marker.append(arrow);

  // 万为地图仅支持查看定位与定位失败时重定位（不含单点导航）
  const scene = typeof setupCockpitMapViewport === 'function' ? setupCockpitMapViewport(map) : map;
  map.insertAdjacentHTML('beforeend', '<span class="cockpit-nav-target" role="img" aria-label="重定位位置与朝向" hidden></span>');
  map.insertAdjacentHTML('afterend', `
    <footer class="ww-map-footer">
      <span id="wwMapLocStatus" role="status"></span>
      <div style="display:flex;align-items:center;gap:6px">
        <button id="wwMapRelocCancel" class="ww-map-action" type="button" hidden>取消</button>
        <button id="wwMapRelocBtn" class="ww-map-action" type="button" data-primary hidden>重定位</button>
      </div>
    </footer>`);
  const relocTarget = map.querySelector('.cockpit-nav-target');
  const locStatusEl = id('wwMapLocStatus');
  const relocBtn = id('wwMapRelocBtn');
  const relocCancel = id('wwMapRelocCancel');
  let located = !!withLocation;
  let relocDraft = null; // { phase: 'pick'|'aim'|'ready', x, y, heading }

  function renderWanweiMap() {
    const online = !!state.deviceConnected;
    marker.hidden = !located;
    if (!located) marker.style.display = 'none';
    else marker.style.display = '';
    relocTarget.hidden = !relocDraft || relocDraft.phase === 'pick';
    if (relocDraft && relocDraft.phase !== 'pick') {
      relocTarget.style.left = relocDraft.x * 100 + '%';
      relocTarget.style.top = relocDraft.y * 100 + '%';
      relocTarget.style.setProperty('--heading', relocDraft.heading + 'deg');
      relocTarget.toggleAttribute('data-draft', relocDraft.phase !== 'ready');
    }
    map.toggleAttribute('data-selectable', !!relocDraft);
    if (relocDraft) {
      locStatusEl.textContent = relocDraft.phase === 'pick' ? '点击地图选择设备位置'
        : relocDraft.phase === 'aim' ? '移动鼠标设置朝向，再次点击锁定'
        : '位置与朝向已选定，请确认重定位';
      relocCancel.hidden = false;
      relocBtn.hidden = false;
      relocBtn.textContent = '确认重定位';
      relocBtn.disabled = !online || relocDraft.phase !== 'ready';
    } else if (located) {
      locStatusEl.textContent = '定位正常';
      relocCancel.hidden = true;
      relocBtn.hidden = true;
    } else {
      locStatusEl.textContent = online ? '定位失败，请点击重定位' : '定位失败（设备离线）';
      relocCancel.hidden = true;
      relocBtn.hidden = false;
      relocBtn.textContent = '重定位';
      relocBtn.disabled = !online;
    }
  }

  function updateRelocHeading(event, bounds) {
    const dx = event.clientX - bounds.left - relocDraft.x * bounds.width;
    const dy = event.clientY - bounds.top - relocDraft.y * bounds.height;
    if (Math.hypot(dx, dy) < 3) return;
    relocDraft.heading = Math.atan2(dy, dx) * 180 / Math.PI;
    relocTarget.style.setProperty('--heading', relocDraft.heading + 'deg');
  }

  map.addEventListener('pointermove', event => {
    if (relocDraft && relocDraft.phase === 'aim') updateRelocHeading(event, scene.getBoundingClientRect());
  });
  map.addEventListener('click', event => {
    if (event.defaultPrevented || !relocDraft) return;
    const bounds = scene.getBoundingClientRect();
    if (relocDraft.phase === 'pick' || relocDraft.phase === 'ready') {
      relocDraft = {
        phase: 'aim',
        x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
        y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
        heading: 0
      };
    } else if (relocDraft.phase === 'aim') {
      updateRelocHeading(event, bounds);
      relocDraft.phase = 'ready';
    }
    renderWanweiMap();
  });
  relocBtn.addEventListener('click', () => {
    if (relocBtn.disabled) return;
    if (!relocDraft) {
      relocDraft = { phase: 'pick', x: 0.5, y: 0.5, heading: 0 };
      renderWanweiMap();
    } else if (relocDraft.phase === 'ready') {
      located = true;
      marker.style.left = relocDraft.x * 100 + '%';
      marker.style.top = relocDraft.y * 100 + '%';
      arrow.style.transform = `translate(-1px,-11px) rotate(${Math.round(relocDraft.heading + 90)}deg)`;
      relocDraft = null;
      renderWanweiMap();
    }
  });
  relocCancel.addEventListener('click', () => { relocDraft = null; renderWanweiMap(); });
  mapPanel?.addEventListener('cockpit-map-close', () => { relocDraft = null; renderWanweiMap(); });
  mapPanel?.addEventListener('cockpit-navigation-state', renderWanweiMap);
  renderWanweiMap();

  const direction = find('#directionWasd');
  direction.dataset.layout = 'wanwei';
  const speedControl = id('consoleSpeedList');
  speedControl.className = 'ww-speed-control';
  speedControl.innerHTML = `
    <input id="wwSpeedRange" type="range" min="0" max="100" step="1" aria-label="速度" aria-describedby="wwSpeedHint">
    <div class="ww-speed-labels"><span>0</span><span id="wwSpeedHint">建议不超过 40</span><span>100</span></div>`;
  const speedInput = id('wwSpeedRange');
  const speedValue = document.createElement('output');
  speedValue.className = 'ww-speed-value';
  speedValue.setAttribute('for',speedInput.id);
  speedControl.previousElementSibling.append(speedValue);
  state.wanweiSpeed = Number.isFinite(state.wanweiSpeed) ? Math.max(0, Math.min(100, state.wanweiSpeed)) : 40;
  speedInput.value = state.wanweiSpeed;
  function renderSpeed(){
    speedValue.value = speedInput.value;
    speedValue.toggleAttribute('data-above-recommendation', speedInput.valueAsNumber > 40);
  }
  speedInput.oninput = () => {
    state.wanweiSpeed = speedInput.valueAsNumber;
    renderSpeed();
  };
  speedInput.onchange = persist;
  renderSpeed();
  const keys = {w:'前进',a:'左转',s:'后退',d:'右转'};
  const actions = {w:'forward',a:'left-turn',s:'back',d:'right-turn'};
  const buttons = {};
  for(const [key,action] of Object.entries(actions)){
    const button = direction.querySelector(`[onclick="moveCommand('${action}')"]`);
    buttons[key] = button;
    button.dataset.key = key;
    button.textContent = key.toUpperCase();
    button.title = keys[key] + '（' + key.toUpperCase() + '）';
    button.setAttribute('aria-label', keys[key]);
    button.setAttribute('aria-keyshortcuts', key.toUpperCase());
    button.removeAttribute('onclick');
  }
  direction.replaceChildren(...Object.values(buttons));

  let active = '';
  function draw() {
    const locked = state.softEmergencyStop || state.hardEmergencyStop;
    mode.textContent = !state.deviceConnected ? '—' : locked ? '急停' : active ? '遥控中' : device.biz || '空闲';
    for (const [key,button] of Object.entries(buttons)) {
      button.disabled = !state.deviceConnected || locked;
      button.classList.toggle('motion-locked', button.disabled);
      button.setAttribute('aria-pressed', String(key === active));
    }
    speedInput.disabled = !state.deviceConnected || locked;
  }
  function stop(key = active) {
    if (!active || key !== active) return;
    active = '';
    draw();
  }
  function start(key) {
    if (state.softEmergencyStop || state.hardEmergencyStop || active === key || !guardMotion()) return;
    active = key;
    draw();
  }
  for (const [key,button] of Object.entries(buttons)) {
    button.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      start(key);
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => stop(key);
    button.onkeydown = event => {
      if (!['Enter',' '].includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) start(key);
    };
    button.onkeyup = event => { if (['Enter',' '].includes(event.key)) stop(key); };
    button.onblur = () => stop(key);
  }
  document.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (!keys[key] || event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
    event.preventDefault();
    if (!event.repeat) start(key);
  });
  document.addEventListener('keyup', event => stop(event.key.toLowerCase()));
  window.addEventListener('blur', () => stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  id('cockpitConsoleToggle').before(stopButton, hardButton);
  stopButton.onclick = () => {
    if (!state.deviceConnected) return;
    stop();
    state.softEmergencyStop = true;
    document.getElementById('mapFloatingPanel')?.dispatchEvent(new Event('cockpit-navigation-state'));
    window.dispatchEvent(new CustomEvent('jd-soft-stop-command',{detail:{deviceCode:device.code}}));
    window.JDCockpitEStopModal?.openSoft({
      deviceName: device.name,
      manualRelease: true,
      onRelease: () => {
        state.softEmergencyStop = false;
        document.getElementById('mapFloatingPanel')?.dispatchEvent(new Event('cockpit-navigation-state'));
      }
    });
  };

  if (!state.deviceConnected) {
    document.querySelectorAll('.periph-panel button,.periph-panel select').forEach(control => {
      control.disabled = true;
      control.classList.add('motion-locked');
    });
  }

  const detail = id('alertDetailModal');
  find('.alert-detail-actions').innerHTML = '<button class="alert-detail-btn alert-detail-btn-secondary" onclick="closeAlertDetail()">关闭</button>';
  id('alertDetailStatus').previousElementSibling.textContent = '告警描述';
  detail.querySelector('#alertDetailMapName').textContent = '园区总图';
  draw();
}

function getWanweiCockpitAlarms(device) {
  const time = '2026-11-18 ';
  return [
    {id:'ww-smoke',category:'recognition',type:'烟火识别告警',description:'巡逻期间识别到烟火',time:time+'16:10:00',location:'西侧消防通道',task:'消防通道巡逻',imageKey:'street',position:[24,68]},
    {id:'ww-lidar',category:'device',type:'激光雷达异常',description:'设备上报激光雷达异常',time:time+'15:15:30'},
    {id:'ww-bin',category:'recognition',type:'垃圾桶满溢',description:'巡逻期间识别到垃圾桶满溢',time:time+'14:22:01',location:'分拣中心入口',task:'园区周界巡逻',imageKey:'corridor',position:[62,57]}
  ].map(record => ({...record,device:device.name}));
}

function setupWanweiTextModalDrag(modal) {
  const handle = modal.querySelector('.combo-text-modal-head');
  modal.classList.add('ww-draggable-text');
  let drag;
  function position(left, top) {
    const maxLeft = Math.max(0, window.innerWidth - modal.offsetWidth);
    const maxTop = Math.max(0, window.innerHeight - modal.offsetHeight);
    modal.style.left = Math.min(maxLeft, Math.max(0, left)) + 'px';
    modal.style.top = Math.min(maxTop, Math.max(0, top)) + 'px';
    modal.style.right = 'auto';
    modal.style.bottom = 'auto';
  }
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    const bounds = modal.getBoundingClientRect();
    drag = {id: event.pointerId, x: event.clientX - bounds.left, y: event.clientY - bounds.top};
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) position(event.clientX - drag.x, event.clientY - drag.y);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    handle.addEventListener(event, () => { drag = null; });
  }
  window.addEventListener('resize', () => {
    if (modal.style.left && !modal.classList.contains('hidden')) {
      position(parseFloat(modal.style.left), parseFloat(modal.style.top));
    }
  });
  modal.addEventListener('wanwei-text-open', () => {
    if (modal.style.left) position(parseFloat(modal.style.left), parseFloat(modal.style.top));
  });
}
