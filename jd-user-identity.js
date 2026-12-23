/* Prototype adapter: the host must verify the JD / Mingyuan identity before calling. */
(function(){
 const key='jd-user-management-v1',tenantId='t_001',clone=x=>JSON.parse(JSON.stringify(x)),erpKey=x=>String(x??'').trim().toLowerCase();
 function load(){let state;try{state=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}if(!state||state.version!==1||!Array.isArray(state.users)||!Array.isArray(state.roles)||!Array.isArray(state.depts)){const seed=window.JDUserManagementSeed;state={version:1,users:clone(seed.users),roles:clone(seed.roles),depts:clone(seed.depts)}}return window.JDUserAccess.ensureBuiltins(state)}
 function handleVerifiedMingyuanLogin(identity){
  const erp=String(identity?.erp||'').trim();if(!erp||erp.length>128||/\s/.test(erp))throw Error('认证回调必须提供有效的京东 ERP 登录标识');
  const state=load(),matches=state.users.filter(u=>erpKey(u.erp||u.username)===erpKey(erp));if(matches.length>1)throw Error('该 ERP 对应多个历史用户，请管理员先处理重复记录');let user=matches[0];const created=!user;
  if(user?.status==='disabled')throw Error('该 ERP 用户已停用，不能登录');
  if(!user){user={id:'u_'+(crypto.randomUUID?crypto.randomUUID():Date.now()+'_'+Math.random().toString(36).slice(2)),tenantId,erp,username:erp,name:String(identity.name||erp).trim()||erp,phone:'',email:'',deptId:null,roleIds:[],status:'active',isTenantAdmin:false,source:'mingyuan',createdAt:new Date().toISOString()};state.users.unshift(user)}
  user.isMingyuanUser=true;user.roleIds=[...new Set([...(user.roleIds||[]).filter(id=>id!==window.JDUserAccess.retiredRoleId),window.JDUserAccess.mingyuanRoleId])];
  localStorage.setItem(key,JSON.stringify(state));const access=window.JDUserAccess.resolve(user,state);
  return {created,user:clone(user),permissions:access.permissions,devicePerms:access.devicePerms,nextUrl:'任务结果.html'};
 }
 window.JDUserIdentity={handleVerifiedMingyuanLogin,defaultRoleId:'role-mingyuan-full'};
})();
