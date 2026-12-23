/* Integrate filter names into controls without replacing native inputs or bindings. */
(function(){
 const selectors='.tree-filter,.result-filters,.cap-filter,.device-filter-panel,.tt-page>.filter,.toolbar.list-filter-grid,.toolbar.filter-card,.event-filter,.task-filter-unified,.map-filter-card,.cam-map-filter,.user-filter-bar';
 function decorate(){
  document.querySelectorAll(selectors).forEach(panel=>{
   panel.classList.add('jd-compact-filters');
   panel.querySelectorAll('label').forEach(label=>{
    if(label.closest('.combo-dropdown,.combo-options,.combo-panel'))return;
    let controls=label.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select');
    let field=label;
    if(!controls.length){field=label.parentElement;controls=field.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select')}
    if(!controls.length)return;
    const caption=[...label.childNodes].filter(n=>n.nodeType===3||n.nodeType===1&&!n.matches('input,select,textarea')).map(n=>n.textContent).join('').trim();
    if(!caption||caption.includes('{{'))return;
    field.classList.add('jd-compact-field');
    if(!label.dataset.compactLabel){
    label.dataset.compactLabel='true';
    if(field!==label)label.classList.add('jd-compact-caption');
    else {
     const span=document.createElement('span');span.className='jd-compact-caption';
     [...label.childNodes].filter(n=>n.nodeType===3||n.nodeType===1&&!n.matches('input,select,textarea')).forEach(n=>span.append(n));label.prepend(span);
    }
    }
    controls.forEach((control,index)=>{
     if(control.dataset.compactGeneratedName||!control.getAttribute('aria-label')&&!control.getAttribute('aria-labelledby')){control.setAttribute('aria-label',caption+(controls.length>1?(index?'结束':'开始'):''));control.dataset.compactGeneratedName='true'}
     control.classList.add('jd-compact-input');
     if(control.tagName==='SELECT'){const option=control.options[0];if(option&&option.textContent.trim()==='全部'){if(!option.hasAttribute('value'))option.setAttribute('value',option.value);option.textContent='全部'+caption}}
    });
    const textOnly=controls.length===1&&controls[0].tagName==='INPUT'&&!controls[0].closest('.combo-filter')&&!['date','datetime-local','time','month'].includes(controls[0].type);
    field.classList.toggle('jd-compact-search',textOnly);if(textOnly&&!controls[0].placeholder)controls[0].placeholder='搜索'+caption
    if(controls.length>1){field.classList.add('jd-compact-date-pair');const row=controls[0].parentElement;if(row!==field)row.classList.add('jd-compact-date-row')}
   });
   panel.querySelectorAll('select').forEach(control=>{control.classList.add('jd-compact-input');if(!control.getAttribute('aria-label')&&!control.getAttribute('aria-labelledby'))control.setAttribute('aria-label',control.title||control.options[0]?.textContent||'筛选条件')});
   const date=panel.querySelector('.result-date-filter');
   if(date){date.classList.add('jd-compact-field','jd-compact-date-pair');date.querySelector('#result-date-label')?.classList.add('jd-compact-caption');date.querySelector('.result-date-range')?.classList.add('jd-compact-date-row')}
  });
 }
 function positionCombos(){
  document.querySelectorAll('.recognition-single-line .combo-panel').forEach(box=>{
   const control=box.parentElement.querySelector('input'),bar=box.closest('.recognition-single-line');if(!control||!bar)return;
   const rect=control.getBoundingClientRect(),bounds=bar.getBoundingClientRect(),width=Math.max(rect.width,180);
   box.style.setProperty('--combo-left',Math.max(8,Math.min(rect.left,innerWidth-width-8))+'px');
   box.style.setProperty('--combo-top',(rect.bottom+4)+'px');box.style.setProperty('--combo-width',width+'px');
   box.style.setProperty('--combo-visibility',rect.right>bounds.left&&rect.left<bounds.right?'visible':'hidden');
  });
 }
 let scheduled=false;
 function queue(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;decorate();positionCombos()})}
 function init(){decorate();window.addEventListener('resize',positionCombos);document.addEventListener('scroll',positionCombos,true);new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
