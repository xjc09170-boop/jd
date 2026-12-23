(function(){
  function navMarkup(){return '<aside class="jd-sidenav" aria-label="统一侧边导航">'+
    '<div class="jd-sidenav-brand" title="Robo-IFM平台"><div class="jd-sidenav-brand-mark">JD</div><div class="jd-sidenav-brand-text">Robo-IFM平台</div><i class="fa fa-chevron-left jd-sidenav-collapse-handle"></i></div>'+
    '<nav class="jd-sidenav-menu">'+
      '<div class="jd-sidenav-title">设备管理</div><div class="jd-sidenav-group" data-group="device"><a class="jd-sidenav-item jd-sidenav-parent" href="设备统一管理.html"><i class="fa fa-cube"></i><span>设备统一管理</span><i class="fa fa-chevron-down jd-sidenav-caret"></i></a><div class="jd-sidenav-sub"><a class="jd-sidenav-sub-item" data-key="robot" data-tab="robot" href="设备统一管理.html#robot"><i class="fa fa-android"></i><span>机器人设备管理</span></a><a class="jd-sidenav-sub-item" data-key="camera" data-tab="camera" href="设备统一管理.html#camera"><i class="fa fa-video-camera"></i><span>固定摄像头管理</span></a></div></div>'+
      '<div class="jd-sidenav-title">地图服务</div><a class="jd-sidenav-item" data-key="maps" href="统一地图服务.html"><i class="fa fa-map"></i><span>统一地图服务</span></a>'+
      '<div class="jd-sidenav-title">任务管理</div><a class="jd-sidenav-item" data-key="templates" href="固定任务.html"><i class="fa fa-clipboard"></i><span>固定任务模版</span></a><a class="jd-sidenav-item" data-key="fixed-plans" href="任务编排列表.html"><i class="fa fa-calendar"></i><span>固定任务计划</span></a><a class="jd-sidenav-item" data-key="temp-templates" href="临时任务.html"><i class="fa fa-bolt"></i><span>事件作业模版</span></a><a class="jd-sidenav-item" data-key="records" href="任务结果.html"><i class="fa fa-list-alt"></i><span>任务实例管理</span></a>'+
      '<div class="jd-sidenav-title">识别中心</div><div class="jd-sidenav-group" data-group="recognition"><a class="jd-sidenav-item jd-sidenav-parent" href="识别结果管理.html"><i class="fa fa-eye"></i><span>识别结果管理</span><i class="fa fa-chevron-down jd-sidenav-caret"></i></a><div class="jd-sidenav-sub"><a class="jd-sidenav-sub-item" data-key="recognition-task" href="识别结果管理.html#task"><i class="fa fa-android"></i><span>机器人识别结果</span></a><a class="jd-sidenav-sub-item" data-key="recognition-normal" href="识别结果管理.html#normal"><i class="fa fa-video-camera"></i><span>固定摄像头识别告警</span></a><a class="jd-sidenav-sub-item" data-key="recognition-device" href="识别结果管理.html#device"><i class="fa fa-microchip"></i><span>设备本体告警</span></a></div></div>'+
    '<div class="jd-sidenav-title">系统管理</div><div class="jd-sidenav-group" data-group="users"><a class="jd-sidenav-item jd-sidenav-parent" href="用户管理.html"><i class="fa fa-users"></i><span>用户管理</span><i class="fa fa-chevron-down jd-sidenav-caret"></i></a><div class="jd-sidenav-sub"><a class="jd-sidenav-sub-item" data-key="user-org" href="用户管理.html#org"><i class="fa fa-sitemap"></i><span>组织架构与员工</span></a><a class="jd-sidenav-sub-item" data-key="user-roles" href="用户管理.html#roles"><i class="fa fa-shield"></i><span>角色与权限体系</span></a></div></div>'+
    '</nav><div class="jd-sidenav-user"><div class="jd-sidenav-avatar">A</div><div class="jd-sidenav-user-info"><div class="jd-sidenav-user-name">Admin</div><div class="jd-sidenav-user-role">超级管理员</div></div></div></aside>'}
  function init(){
    if(!document.querySelector('script[data-client-review]')){var script=document.createElement('script');script.src='jd-client-review.js?v=20261215-2';script.dataset.clientReview='1';document.head.append(script);var css=document.createElement('link');css.rel='stylesheet';css.href='jd-client-review.css?v=20261105-13';document.head.append(css)}
    if(document.documentElement.classList.contains('rp-template-readonly'))return;
    document.body.classList.add('jd-unified-shell');
    var old=document.querySelector('.jd-sidenav');
    if(old) old.outerHTML=navMarkup(); else document.body.insertAdjacentHTML('afterbegin',navMarkup());
    var nav=document.querySelector('.jd-sidenav');
    var collapsed=false;try{collapsed=localStorage.getItem('jd-unified-nav-collapsed')==='1'}catch(e){}
    nav.classList.toggle('collapsed',collapsed);document.body.classList.toggle('jd-nav-collapsed',collapsed);
    nav.querySelectorAll('.jd-sidenav-parent').forEach(function(parent){parent.addEventListener('click',function(e){e.preventDefault();var group=parent.closest('.jd-sidenav-group'),sub=group.querySelector('.jd-sidenav-sub');parent.classList.toggle('expanded');sub.classList.toggle('open')})});
    function currentKey(){
      var file=decodeURIComponent(location.pathname.split('/').pop()||'');
      if(file==='设备统一管理.html')return location.hash==='#camera'?'camera':'robot';
      if(file==='统一地图服务.html')return'maps';
      if(file==='用户管理.html')return location.hash==='#roles'?'user-roles':'user-org';
      if(file==='事件响应规则.html')return location.hash==='#priority'?'response-priority':'response-rules';
      if(file==='AI中心.html')return location.hash==='#strategy'||(!location.hash&&new URLSearchParams(location.search).get('view')==='strategy')?'ai-strategy':'ai-edge';
      if(file==='固定任务.html'||file==='编辑固定任务.html')return'templates';
      if(file==='任务编排列表.html'||file==='编辑任务计划.html')return'fixed-plans';
      if(file==='临时任务.html'||file==='编辑临时任务.html')return'temp-templates';
      
      if(file==='任务结果.html'||file==='固定任务记录.html'||file==='临时记录.html')return'records';
      if(file==='识别结果管理.html')return location.hash==='#normal'?'recognition-normal':location.hash==='#device'?'recognition-device':'recognition-task';
      return'';
    }
    function syncActive(key){
      nav.querySelectorAll('.active').forEach(function(item){item.classList.remove('active')});
      var active=nav.querySelector('[data-key="'+(key||currentKey())+'"]');
      if(active){active.classList.add('active');var group=active.closest('.jd-sidenav-group');if(group){group.querySelector('.jd-sidenav-parent').classList.add('expanded');group.querySelector('.jd-sidenav-sub').classList.add('open')}}
    }
    syncActive();
    nav.querySelectorAll('[data-key="robot"],[data-key="camera"]').forEach(function(item){item.addEventListener('click',function(){syncActive(item.getAttribute('data-key'))})});
    window.addEventListener('hashchange',function(){syncActive()});
    window.addEventListener('popstate',function(){syncActive()});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
