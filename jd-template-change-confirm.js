/* Shared confirmation for a plan whose associated execution configuration changed. */
(function(){
  'use strict';
  let active=false;
  function open(previewUrl){
    if(active)return Promise.resolve(false);
    active=true;const previous=document.activeElement,dialog=document.createElement('dialog');
    dialog.id='jdTemplateChangeDialog';dialog.tabIndex=-1;
    dialog.setAttribute('aria-labelledby','jdTemplateChangeTitle');dialog.setAttribute('aria-describedby','jdTemplateChangeText');
    dialog.innerHTML='<h2 id="jdTemplateChangeTitle">确认关联模版配置</h2><p id="jdTemplateChangeText">关联模版已发生修改，请查看最新配置，确认无误后继续</p><a class="jd-template-review" target="_blank" rel="noopener">查看最新配置<span aria-hidden="true"> ↗</span><span class="jd-template-sr">（在新页面打开）</span></a><footer><button type="button" data-cancel>取消</button><button type="button" data-confirm>我已确认，继续</button></footer>';
    const link=dialog.querySelector('a');if(previewUrl)link.href=previewUrl;else link.hidden=true;
    document.body.append(dialog);
    return new Promise(resolve=>{
      dialog.querySelector('[data-cancel]').onclick=()=>dialog.close('cancel');
      dialog.querySelector('[data-confirm]').onclick=()=>dialog.close('confirm');
      dialog.addEventListener('close',()=>{const accepted=dialog.returnValue==='confirm';dialog.remove();active=false;if(previous?.isConnected)previous.focus({preventScroll:true});resolve(accepted)},{once:true});
      dialog.showModal();dialog.focus({preventScroll:true});
    });
  }
  async function submit(action,{onChange,previewUrl}={}){
    let token;
    for(;;){
      try{return await action(token)}catch(e){
        if(e.code!=='TEMPLATE_CHANGED')throw e;
        if(onChange)await onChange(e);
        if(!await open(typeof previewUrl==='function'?previewUrl(e):previewUrl))return null;
        token=e.token;
      }
    }
  }
  window.JDTemplateChangeConfirm={open,submit};
})();
