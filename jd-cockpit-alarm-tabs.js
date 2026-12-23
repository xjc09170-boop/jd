/* Shared category tabs for the cockpit alarm list. */
function bindCockpitAlarmTabs(list, onChange) {
  // Keep the alarm header pinned even when a short viewport constrains the controls.
  const alarms=list.parentElement, body=alarms.parentElement;
  if(body.matches('#jiushiControlBody,#consolePanel .panel-body')){
    const tools=document.createElement('div');
    tools.className='cockpit-tools';
    tools.append(...Array.from(body.children).filter(el=>el!==alarms));
    body.prepend(tools);
  }
  const group = document.createElement('div');
  group.className = 'cockpit-alarm-tabs';
  group.setAttribute('role', 'tablist');
  group.setAttribute('aria-label', '告警类型');
  const tabs = [['recognition', '识别告警'], ['device', '设备告警']].map(([category, label]) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = list.id + '-' + category;
    tab.textContent = label;
    tab.dataset.alarmCategory = category;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', list.id);
    group.append(tab);
    return tab;
  });
  const all=document.createElement('a');
  all.innerHTML='查看全部 <span aria-hidden="true">›</span>';
  all.className='cockpit-all-link';
  const header=list.parentElement.querySelector('.alert-header,.iw-head');
  if(header)header.insertBefore(all,header.querySelector('.alert-detach-btn'));
  else list.before(all);
  const floating=list.id==='alertList'&&document.getElementById('alertFloatingHead');
  const floatingLink=floating?all.cloneNode(true):null;
  if(floatingLink)floating.querySelector('.alert-floating-close').before(floatingLink);
  function select(tab) {
    const catalog=window.JDPlatformDevices?.read()||[];
    const device=(typeof wanweiDevice!=='undefined'&&wanweiDevice)||(typeof cockpitDevice!=='undefined'&&cockpitDevice)||catalog.find(d=>d.code===new URLSearchParams(location.search).get('device'))||catalog.find(d=>d.type==='巡检狗');
    all.href='识别结果管理.html?deviceName='+encodeURIComponent(device?.name||'')+(tab.dataset.alarmCategory==='device'?'#device':'#task');
    all.target=window.top!==window?'_top':'_self';
    if(floatingLink){floatingLink.href=all.href;floatingLink.target=all.target}
    tabs.forEach(item => {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    list.setAttribute('aria-labelledby', tab.id);
    list.scrollTop = 0;
    onChange(tab.dataset.alarmCategory);
  }
  tabs.forEach(tab => {
    tab.onclick = () => select(tab);
    tab.onkeydown = event => {
      let next;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') next = tabs.find(item => item !== tab);
      if (event.key === 'Home') next = tabs[0];
      if (event.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      event.preventDefault();
      select(next);
      next.focus();
    };
  });
  list.setAttribute('role', 'tabpanel');
  list.before(group);
  select(tabs[0]);
}
