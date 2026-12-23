/* Unified Production Soft / Hard E-Stop Modal + External Prototype Demo Bar for all 4 robot cockpits */
(function(){
  const esc = v => String(v ?? '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const powerSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>';
  const octagonSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
  const btnPowerSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>';
  const chargeSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/><path d="M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1"/><path d="m11 7-3 5h4l-3 5"/><line x1="22" y1="11" x2="22" y2="13"/></svg>';
  const tipChargeSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/><path d="M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1"/><path d="m11 7-3 5h4l-3 5"/><line x1="22" y1="11" x2="22" y2="13"/></svg>';
  const pinSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  const tipPinSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  const closeTipSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  let softTimer = null;
  let escHandler = null;

  function ensureModal(){
    let root = document.getElementById('jdCockpitEStopModal');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'jdCockpitEStopModal';
    root.setAttribute('role', 'alertdialog');
    root.setAttribute('aria-modal', 'true');
    document.body.appendChild(root);
    return root;
  }

  function close(){
    clearInterval(softTimer);
    softTimer = null;
    if (escHandler) {
      document.removeEventListener('keydown', escHandler);
      escHandler = null;
    }
    const root = document.getElementById('jdCockpitEStopModal');
    if (root) {
      root.classList.remove('is-open');
      root.onclick = null;
      root.innerHTML = '';
    }
    document.body.classList.remove('jd-estop-locked');
  }

  function hideReturnChargeTip(){
    const tip = document.getElementById('jdReturnChargeTip');
    if (tip) tip.remove();
    document.querySelector('header.jd-has-charge-tip')?.classList.remove('jd-has-charge-tip');
  }

  function showReturnChargeTip({ label = '返航充电中', icon = tipChargeSvg } = {}){
    hideReturnChargeTip();
    const header = document.querySelector('header');
    const tip = document.createElement('div');
    tip.id = 'jdReturnChargeTip';
    tip.setAttribute('role', 'status');
    tip.setAttribute('aria-live', 'polite');
    tip.innerHTML = `<span class="tip-dot"></span>
      <span class="tip-icon">${icon}</span>
      <span class="tip-text"><strong>${esc(label)}</strong></span>
      <button type="button" class="tip-close" title="关闭提示" aria-label="关闭提示">${closeTipSvg}</button>`;
    tip.querySelector('.tip-close').onclick = hideReturnChargeTip;
    if (header) {
      header.classList.add('jd-has-charge-tip');
      header.appendChild(tip);
    } else {
      tip.style.position = 'fixed';
      tip.style.top = '34px';
      document.body.appendChild(tip);
    }
  }

  function confirmReturnCharge({ deviceName = '当前设备', onConfirm } = {}){
    close();
    const root = ensureModal();
    root.innerHTML = `<div class="estop-card">
      <div class="estop-emblem is-charge">${chargeSvg}</div>
      <h3 class="estop-title">确认返航充电</h3>
      <div class="estop-device">${esc(deviceName)}</div>
      <div class="estop-divider"></div>
      <p class="estop-desc">确认后将中止当前作业，<br>设备将自动返回充电位并开始充电。</p>
      <div class="estop-modal-actions">
        <button type="button" class="estop-secondary-btn" data-charge-cancel>取消</button>
        <button type="button" class="estop-primary-btn is-charge" data-charge-confirm>确认返航</button>
      </div>
    </div>`;
    root.classList.add('is-open');
    root.onclick = ev => { if (ev.target === root) close(); };
    escHandler = ev => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', escHandler);
    root.querySelector('[data-charge-cancel]').onclick = close;
    root.querySelector('[data-charge-confirm]').onclick = () => {
      close();
      showReturnChargeTip({ label: '返航充电中', icon: tipChargeSvg });
      if (typeof onConfirm === 'function') onConfirm();
    };
  }

  function confirmReturnStandby({ deviceName = '当前设备', onConfirm } = {}){
    close();
    const root = ensureModal();
    root.innerHTML = `<div class="estop-card">
      <div class="estop-emblem is-charge">${pinSvg}</div>
      <h3 class="estop-title">确认返回待命点</h3>
      <div class="estop-device">${esc(deviceName)}</div>
      <div class="estop-divider"></div>
      <p class="estop-desc">确认后将中止当前作业，<br>车辆将自动规划路径返回待命点。</p>
      <div class="estop-modal-actions">
        <button type="button" class="estop-secondary-btn" data-charge-cancel>取消</button>
        <button type="button" class="estop-primary-btn is-charge" data-charge-confirm>确认返回</button>
      </div>
    </div>`;
    root.classList.add('is-open');
    root.onclick = ev => { if (ev.target === root) close(); };
    escHandler = ev => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', escHandler);
    root.querySelector('[data-charge-cancel]').onclick = close;
    root.querySelector('[data-charge-confirm]').onclick = () => {
      close();
      showReturnChargeTip({ label: '返回待命点中', icon: tipPinSvg });
      if (typeof onConfirm === 'function') onConfirm();
    };
  }

  // Soft E-stop:
  // - manualRelease: true  (万为巡逻车) -> real production "解除软急停" button inside modal, no demo bar
  // - manualRelease: false (机器狗)     -> auto-releases after countdown; countdown & quick-release sit outside in demo bar
  function openSoft({ deviceName = '当前设备', manualRelease = false, durationSeconds = 5, onAutoRelease, onRelease } = {}){
    hideReturnChargeTip();
    clearInterval(softTimer);
    const root = ensureModal();
    const finish = () => {
      close();
      if (typeof onRelease === 'function') onRelease();
      else if (typeof onAutoRelease === 'function') onAutoRelease();
    };

    if (manualRelease) {
      root.innerHTML = `<div class="estop-card">
        <div class="estop-emblem">${octagonSvg}</div>
        <h3 class="estop-title">设备已进入软急停状态</h3>
        <div class="estop-device">${esc(deviceName)}</div>
        <div class="estop-divider"></div>
        <p class="estop-desc">设备动力输出与运动控制已暂停，期间无法操作。<br>确认现场安全后，请点击下方按钮<strong>解除软急停</strong>。</p>
        <div class="estop-modal-actions">
          <button type="button" class="estop-primary-btn" data-estop-manual-release>解除软急停</button>
        </div>
      </div>`;
      root.classList.add('is-open');
      document.body.classList.add('jd-estop-locked');
      const btn = root.querySelector('[data-estop-manual-release]');
      if (btn) btn.onclick = finish;
      return;
    }

    let left = Math.max(1, Number(durationSeconds) || 5);
    root.innerHTML = `<div class="estop-card">
      <div class="estop-emblem">${octagonSvg}</div>
      <h3 class="estop-title">设备已进入软急停状态</h3>
      <div class="estop-device">${esc(deviceName)}</div>
      <div class="estop-divider"></div>
      <p class="estop-desc">设备动力输出与运动控制已暂停，期间无法操作。<br>软急停状态将在短暂等待后<strong>自动解除</strong>。</p>
    </div>
    <div class="estop-demo-bar" aria-label="原型演示控制条">
      <span class="estop-demo-tag">原型演示</span>
      <span class="estop-demo-count"><b id="jdSoftEStopSec">${left}s</b> 后自动解除</span>
      <button type="button" class="estop-demo-btn" data-estop-release>立即解除</button>
    </div>`;
    root.classList.add('is-open');
    document.body.classList.add('jd-estop-locked');

    const releaseBtn = root.querySelector('[data-estop-release]');
    if (releaseBtn) releaseBtn.onclick = finish;

    softTimer = setInterval(() => {
      left -= 1;
      const secEl = document.getElementById('jdSoftEStopSec');
      if (left <= 0) {
        finish();
      } else if (secEl) {
        secEl.textContent = left + 's';
      }
    }, 1000);
  }

  // Hard E-stop: pure production modal; demo reset button sits outside in prototype demo bar
  function openHard({ deviceName = '当前设备', onSimReset } = {}){
    hideReturnChargeTip();
    clearInterval(softTimer);
    const root = ensureModal();
    const actionLine = '请前往<strong>设备本体重置急停按钮</strong>后恢复。';
    const resetLabel = '模拟本体重置';
    root.innerHTML = `<div class="estop-card">
      <div class="estop-emblem">${powerSvg}</div>
      <h3 class="estop-title">设备已进入硬急停状态</h3>
      <div class="estop-device">${esc(deviceName)}</div>
      <div class="estop-divider"></div>
      <p class="estop-desc">设备本体硬急停按钮已按下，所有远程控制已锁定。<br>${actionLine}</p>
    </div>
    <div class="estop-demo-bar" aria-label="原型演示控制条">
      <span class="estop-demo-tag">原型演示</span>
      <button type="button" class="estop-demo-btn" data-estop-reset>${resetLabel}</button>
    </div>`;
    root.classList.add('is-open');
    document.body.classList.add('jd-estop-locked');

    const reset = root.querySelector('[data-estop-reset]');
    if (reset) reset.onclick = () => { close(); if (typeof onSimReset === 'function') onSimReset(); };
  }

  window.JDCockpitEStopModal = { openSoft, openHard, close, confirmReturnCharge, confirmReturnStandby, showReturnChargeTip, hideReturnChargeTip, btnPowerSvg };
})();
