/* Shared Dark-Theme Cockpit Alarm Detail Modal (matches 识别结果管理.html 1:1) */
(function(){
  const esc = v => String(v ?? '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));

  function ensureModal(){
    let root = document.getElementById('jdCockpitAlarmModal');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'jdCockpitAlarmModal';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('click', e => { if (e.target === root) close(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && root.classList.contains('is-open')) {
        e.stopPropagation();
        close();
      }
    });
    document.body.appendChild(root);
    return root;
  }

  function close(){
    const root = document.getElementById('jdCockpitAlarmModal');
    if (!root) return;
    root.classList.remove('is-open');
    root.innerHTML = '';
  }

  function renderSemantics(semantics){
    const list = Array.isArray(semantics) ? semantics.filter(Boolean) : [];
    if (!list.length) return '<div class="cam-semantic-empty">暂无关联语义</div>';
    return `<div class="cam-semantic-list">${list.map(s => `<span class="cam-semantic-tag"><iconify-icon icon="lucide:signpost" aria-hidden="true"></iconify-icon>${esc(s)}</span>`).join('')}</div>`;
  }

  function renderRecognition(d){
    const title = d.type || d.algorithm || '识别记录';
    const algo = d.algorithm || d.type || '—';
    const abnormal = d.abnormal !== false;
    const resultText = d.result || (abnormal ? '异常' : '正常');
    const resultCls = abnormal ? 'cam-badge-danger' : 'cam-badge-success';
    const resultIcon = abnormal ? 'lucide:alert-triangle' : 'lucide:check-circle-2';
    const hasImg = !!d.img;
    const hasDualImg = !!(d.infraredImg || d.visibleImg);
    const hasMaxTemp = d.maxTemp !== undefined && d.maxTemp !== null && d.maxTemp !== '';
    const hasTempThreshold = d.tempThreshold !== undefined && d.tempThreshold !== null && d.tempThreshold !== '';
    const mapName = d.map || '马驹桥园区·园区总图';
    const coord = d.coord && Number.isFinite(d.coord.x) && Number.isFinite(d.coord.y) ? d.coord : { x: 50, y: 50 };

    const leftMediaHtml = hasDualImg
      ? `<div class="cam-dual-img-stack">
          <div class="cam-dual-img-preview">
            <span class="cam-dual-tag is-infrared"><span class="dot"></span>红外图</span>
            ${d.infraredImg
              ? `<img src="${esc(d.infraredImg)}" alt="红外热成像抓拍" onerror="this.remove();this.parentElement.querySelector('.cam-no-image').hidden=false"><div class="cam-no-image" hidden><iconify-icon icon="lucide:image" aria-hidden="true"></iconify-icon><strong>暂无红外抓拍图片</strong></div>`
              : `<div class="cam-no-image"><iconify-icon icon="lucide:image" aria-hidden="true"></iconify-icon><strong>暂无红外抓拍图片</strong></div>`}
          </div>
          <div class="cam-dual-img-preview">
            <span class="cam-dual-tag is-visible"><span class="dot"></span>可见光图</span>
            ${d.visibleImg
              ? `<img src="${esc(d.visibleImg)}" alt="可见光抓拍" onerror="this.remove();this.parentElement.querySelector('.cam-no-image').hidden=false"><div class="cam-no-image" hidden><iconify-icon icon="lucide:image" aria-hidden="true"></iconify-icon><strong>暂无可见光抓拍图片</strong></div>`
              : `<div class="cam-no-image"><iconify-icon icon="lucide:image" aria-hidden="true"></iconify-icon><strong>暂无可见光抓拍图片</strong></div>`}
          </div>
        </div>
        <div class="cam-img-caption">红外热成像与可见光同步抓拍</div>`
      : `<div class="cam-img-preview">
          ${hasImg
            ? `<img src="${esc(d.img)}" alt="告警现场抓拍" onerror="this.remove();this.parentElement.querySelector('.cam-no-image').hidden=false"><div class="cam-no-image" hidden><iconify-icon icon="lucide:image" aria-hidden="true"></iconify-icon><strong>暂无现场抓拍图片</strong><span>摄像头抓拍失败 / 视频截图不可用</span></div>`
            : `<div class="cam-no-image"><iconify-icon icon="lucide:image" aria-hidden="true"></iconify-icon><strong>暂无现场抓拍图片</strong><span>摄像头抓拍失败 / 视频截图不可用</span></div>`}
        </div>
        <div class="cam-img-caption">${hasImg ? '告警现场高清抓拍' : '该记录暂无可用图片'}</div>`;

    return `<div class="cam-dialog">
      <div class="cam-header">
        <h3><iconify-icon icon="lucide:alert-triangle" class="cam-head-icon-warn" aria-hidden="true"></iconify-icon>机器人识别结果详情</h3>
        <button type="button" class="cam-close" data-cam-close aria-label="关闭">×</button>
      </div>
      <div class="cam-body">
        <div class="cam-alert-header">
          <span class="cam-type-name">${esc(title)}</span>
          <span class="cam-badge cam-badge-algo">${esc(algo)}</span>
          <span class="cam-badge ${resultCls}"><iconify-icon icon="${resultIcon}" aria-hidden="true"></iconify-icon>${esc(resultText)}</span>
        </div>
        <div class="cam-detail-grid">
          <div class="cam-detail-col">
            ${leftMediaHtml}
          </div>
          <div class="cam-detail-col">
            <div class="cam-info-card">
              <div class="cam-card-title"><iconify-icon icon="lucide:info" aria-hidden="true"></iconify-icon>基本信息</div>
              <div class="cam-info-grid">
                <div>
                  <div class="cam-lbl">识别算法</div>
                  <div class="cam-val is-strong">${esc(algo)}</div>
                </div>
                <div>
                  <div class="cam-lbl">识别结果</div>
                  <div class="cam-val"><span class="cam-badge ${resultCls}"><iconify-icon icon="${resultIcon}" aria-hidden="true"></iconify-icon>${esc(resultText)}</span></div>
                </div>
                ${hasMaxTemp ? `<div>
                  <div class="cam-lbl">最高温度</div>
                  <div class="cam-val is-mono ${abnormal ? 'cam-temp-danger' : 'is-strong'}">${esc(d.maxTemp)}</div>
                </div>` : ''}
                ${hasTempThreshold ? `<div>
                  <div class="cam-lbl">温度阈值</div>
                  <div class="cam-val is-mono">${esc(d.tempThreshold)}</div>
                </div>` : ''}
                <div>
                  <div class="cam-lbl">发生时间</div>
                  <div class="cam-val is-mono">${esc(d.time || '—')}</div>
                </div>
                <div>
                  <div class="cam-lbl">发现设备</div>
                  <div class="cam-val is-strong">${esc(d.device || '—')}</div>
                </div>
                <div>
                  <div class="cam-lbl">关联任务</div>
                  <div class="cam-val">${d.taskName ? `<iconify-icon icon="lucide:list-checks" style="color:#647b96;margin-right:4px;vertical-align:-2px" aria-hidden="true"></iconify-icon>${esc(d.taskName)}` : '—'}</div>
                </div>
                <div>
                  <div class="cam-lbl">关联地图</div>
                  <div class="cam-val">${mapName ? `<iconify-icon icon="lucide:map-pin" style="color:#647b96;margin-right:4px;vertical-align:-2px" aria-hidden="true"></iconify-icon>${esc(mapName)}` : '—'}</div>
                  ${renderSemantics(d.semantics)}
                </div>
              </div>
            </div>
            <div class="cam-info-card is-map-card">
              <div class="cam-card-title">
                <iconify-icon icon="lucide:crosshair" aria-hidden="true"></iconify-icon>定位地图
                <span class="cam-extra">${esc(mapName)}</span>
              </div>
              <div class="cam-grid-map">
                <div class="cam-map-pin" style="left:${coord.x}%;top:${coord.y}%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="cam-footer">
        <button type="button" class="cam-btn-close" data-cam-close>关闭</button>
      </div>
    </div>`;
  }

  function renderDevice(d){
    const online = d.online !== false;
    const mapName = d.map || '马驹桥园区·园区总图';
    const coord = d.coord && Number.isFinite(d.coord.x) && Number.isFinite(d.coord.y) ? d.coord : null;

    return `<div class="cam-dialog">
      <div class="cam-header">
        <h3><iconify-icon icon="lucide:cpu" class="cam-head-icon-err" aria-hidden="true"></iconify-icon>设备本体故障详情</h3>
        <button type="button" class="cam-close" data-cam-close aria-label="关闭">×</button>
      </div>
      <div class="cam-body">
        <div class="cam-alert-header">
          <span class="cam-type-name">${esc(d.device || '未知设备')}</span>
          <span class="cam-badge ${online ? 'cam-badge-success' : 'cam-badge-gray'}">
            <iconify-icon icon="${online ? 'lucide:circle-dot' : 'lucide:circle'}" style="font-size:10px" aria-hidden="true"></iconify-icon>${online ? '在线' : '离线'}
          </span>
        </div>
        <div class="cam-detail-grid">
          <div class="cam-detail-col">
            <div class="cam-info-card">
              <div class="cam-card-title">
                <iconify-icon icon="lucide:alert-circle" aria-hidden="true"></iconify-icon>错误信息
                ${d.errorCode ? `<span class="cam-extra">${esc(d.errorCode)}</span>` : ''}
              </div>
              <div class="cam-desc-label">错误详细描述</div>
              <div class="cam-desc-text">${esc(d.desc || d.type || '设备本体告警')}</div>
            </div>
            <div class="cam-info-card">
              <div class="cam-card-title"><iconify-icon icon="lucide:info" aria-hidden="true"></iconify-icon>设备基础信息</div>
              <div class="cam-info-row">
                <span class="cam-lbl">关联设备</span>
                <span class="cam-val is-strong">${esc(d.device || '—')}</span>
              </div>
              <div class="cam-info-row">
                <span class="cam-lbl">在线状态</span>
                <span class="cam-val">${online ? '<span class="cam-online-text"><iconify-icon icon="lucide:wifi" style="vertical-align:-2px;margin-right:4px" aria-hidden="true"></iconify-icon>当前在线, 可尝试重连</span>' : '<span class="cam-offline-text"><iconify-icon icon="lucide:wifi-off" style="vertical-align:-2px;margin-right:4px" aria-hidden="true"></iconify-icon>设备已离线</span>'}</span>
              </div>
              <div class="cam-info-row">
                <span class="cam-lbl">报错时间</span>
                <span class="cam-val is-mono">${esc(d.time || '—')}</span>
              </div>
              <div class="cam-info-row">
                <span class="cam-lbl">所在地图</span>
                <span class="cam-val">${esc(mapName)}</span>
              </div>
            </div>
            <div class="cam-info-card">
              <div class="cam-card-title"><iconify-icon icon="lucide:tags" aria-hidden="true"></iconify-icon>关联语义信息</div>
              ${renderSemantics(d.semantics)}
            </div>
          </div>
          <div class="cam-detail-col">
            <div class="cam-info-card is-map-card is-full-map">
              <div class="cam-card-title">
                <iconify-icon icon="lucide:crosshair" aria-hidden="true"></iconify-icon>告警发生时设备位置
                ${coord ? `<span class="cam-extra">X: ${coord.x}, Y: ${coord.y}</span>` : ''}
              </div>
              <div class="cam-grid-map">
                ${coord
                  ? `<div class="cam-map-pin" style="left:${coord.x}%;top:${coord.y}%"></div>`
                  : `<div class="cam-map-empty">暂无位置坐标数据</div>`}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="cam-footer">
        <button type="button" class="cam-btn-close" data-cam-close>关闭</button>
      </div>
    </div>`;
  }

  function open(data){
    const root = ensureModal();
    root.innerHTML = data?.category === 'device' ? renderDevice(data) : renderRecognition(data || {});
    root.classList.add('is-open');
    root.querySelectorAll('[data-cam-close]').forEach(btn => { btn.onclick = close; });
    root.querySelector('.cam-close')?.focus({ preventScroll: true });
  }

  window.JDCockpitAlarmModal = { open, close };
})();
