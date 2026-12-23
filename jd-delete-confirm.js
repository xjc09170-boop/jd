/* Shared destructive-action confirmation for task lists. */
(function () {
  let active = false;
  const trash = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6"/></svg>';
  const info = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>';
  const cross = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  window.JDDeleteConfirm = {
    openForTemplate: function (store, id) {
      const references = store.getTemplateReferences(id);
      if (!references.length) return this.open();
      const plans = references.filter(reference => reference.id && !reference.source);
      const items = plans.map(plan => ({
        label: plan.name || '固定任务计划',
        number: plan.id
      }));
      if (references.some(reference => reference.source === 'queue' || reference.source === 'execution')) {
        items.push({label: '存在待执行或尚未结束的任务'});
      }
      if (references.some(reference => reference.source === 'mingyuan')) {
        items.push({label: '存在明源云引用'});
      }
      const onlyPlans = plans.length > 0 && items.length === plans.length;
      return this.open({
        blocked: true,
        title: '无法删除模版',
        message: onlyPlans ? '此模版正在使用中，请先删除下方关联计划。' : '此模版正在使用中，请先解除下方关联引用。',
        listTitle: onlyPlans ? '关联计划' : '关联引用',
        items
      });
    },
    open: function (options = {}) {
      if (active) return Promise.resolve(false);
      active = true;
      const previous = document.activeElement;
      const dialog = document.createElement('dialog');
      dialog.id = 'jdDeleteDialog';
      dialog.tabIndex = -1;
      dialog.setAttribute('aria-labelledby', 'jdDeleteTitle');
      dialog.setAttribute('aria-describedby', 'jdDeleteDescription');
      dialog.innerHTML = '<div class="jd-delete-heading"><span class="jd-delete-icon">'+trash+'</span><h2 id="jdDeleteTitle">确认删除？</h2><button type="button" class="jd-delete-close" aria-label="关闭删除确认">'+cross+'</button></div><p id="jdDeleteDescription">删除后无法恢复，请谨慎操作。</p><div class="jd-delete-footer"><button type="button" class="jd-delete-cancel">取消</button><button type="button" class="jd-delete-submit">确认删除</button></div>';
      if(options.title)dialog.querySelector('#jdDeleteTitle').textContent=options.title;
      if(options.message)dialog.querySelector('#jdDeleteDescription').textContent=options.message;
      if (options.blocked) {
        dialog.classList.add('jd-delete-blocked');
        dialog.querySelector('.jd-delete-icon').innerHTML = info;
        dialog.querySelector('.jd-delete-submit').remove();
        dialog.querySelector('.jd-delete-cancel').textContent = '关闭';
        if (options.items?.length) {
          const section = document.createElement('section');
          section.className = 'jd-delete-references';
          section.setAttribute('aria-labelledby', 'jdDeleteReferencesTitle');
          const heading = document.createElement('h3');
          heading.id = 'jdDeleteReferencesTitle';
          heading.textContent = options.listTitle;
          const list = document.createElement('ul');
          list.className = 'jd-delete-reference-list';
          for (const item of options.items) {
            const line = document.createElement('li');
            const label = document.createElement('b');
            label.textContent = item.label;
            line.append(label);
            if (item.number) {
              const number = document.createElement('small');
              number.textContent = item.number;
              line.append(number);
            }
            list.append(line);
          }
          section.append(heading, list);
          dialog.querySelector('#jdDeleteDescription').after(section);
        }
      }
      document.body.append(dialog);
      return new Promise(resolve => {
        dialog.querySelector('.jd-delete-close').onclick = dialog.querySelector('.jd-delete-cancel').onclick = () => dialog.close('cancel');
        const submit = dialog.querySelector('.jd-delete-submit');
        if (submit) submit.onclick = () => dialog.close('confirm');
        dialog.addEventListener('click', e => {const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close('cancel')});
        dialog.addEventListener('close', () => {
          const confirmed = dialog.returnValue === 'confirm';
          dialog.remove(); active = false;
          if (previous?.isConnected) previous.focus({preventScroll:true});
          resolve(confirmed);
          // Deletion can replace the triggering row; keep keyboard focus in the list.
          if (confirmed) requestAnimationFrame(() => {if(!previous?.isConnected)(document.querySelector('[data-delete],.task-op-icon.danger')||document.querySelector('[role="region"]'))?.focus({preventScroll:true})});
        }, {once:true});
        dialog.showModal();
        dialog.focus({preventScroll:true});
      });
    }
  };
})();
