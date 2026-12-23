/* Shared access calculation for user previews and verified prototype callbacks. */
(function(){
 const retiredRoleId='role-default-results',mingyuanRoleId='role-mingyuan-full',importDefaultRoleId='role-import-default',tenantId='t_001';
 const allPermissions=()=>[...new Set([...window.JDUserManagementSeed.tenants.find(t=>t.id===tenantId).allowedPerms,...window.JDUserManagementSeed.permissionModules.flatMap(m=>m.actions.map(a=>a.id))])];
 const isMingyuanUser=u=>!!u&&(u.source==='mingyuan'||u.isMingyuanUser===true||(u.roleIds||[]).includes(mingyuanRoleId));
 function ensureBuiltins(state){
  function upsert(id,values){let role=state.roles.find(r=>r.id===id);if(!role){role={id,tenantId};state.roles.unshift(role)}Object.assign(role,values)}
  state.roles.splice(0,state.roles.length,...state.roles.filter(role=>role.id!==retiredRoleId));
  let importDefault=state.roles.find(role=>role.id===importDefaultRoleId);
  if(!importDefault){importDefault={id:importDefaultRoleId,tenantId,name:'默认角色',desc:'批量导入未指定角色时自动分配，可按需配置功能与设备权限。',isSystem:false,perms:[],devicePerms:[]};state.roles.push(importDefault)}
  importDefault.isImportDefault=true;importDefault.isDefault=true;
  upsert(mingyuanRoleId,{name:'明源云全权限',desc:'明源云用户自动分配，拥有平台全部功能权限与全量设备权限。',isDefault:false,isSystem:true,isMingyuan:true,perms:allPermissions(),devicePerms:['all']});
  state.users.forEach(user=>{user.roleIds=(user.roleIds||[]).filter(id=>id!==retiredRoleId);if(isMingyuanUser(user)){user.isMingyuanUser=true;user.roleIds=[...new Set([...user.roleIds,mingyuanRoleId])];user.status='active'}});
  return state;
 }
 function resolve(user,state){
  const department=state.depts.find(d=>d.id===user.deptId),roles=(user.roleIds||[]).map(id=>state.roles.find(r=>r.id===id)).filter(Boolean);
  const sources=user.isTenantAdmin?[{id:'admin',name:'主管理员',perms:allPermissions(),devicePerms:['all']}]:[...(department?[{...department,name:'部门 · '+department.name}]:[]),...roles.map(r=>({...r,name:'角色 · '+r.name}))];
  const allowed=allPermissions(),permissions=[...new Set(sources.flatMap(s=>s.perms||[]))].filter(p=>allowed.includes(p));
  const devicePerms=[...new Set(sources.flatMap(s=>s.devicePerms||[]))],catalog=window.JDPlatformDevices.read(),groups=window.JDPlatformDevices.groups(),allDevices=devicePerms.includes('all');
  const scope=window.JDPlatformDevices.permissionScope(devicePerms);
  const devices=allDevices?catalog:catalog.filter(d=>scope.codes.has(d.code));
  return {permissions,devicePerms,devices,allDevices,unresolvedDevices:scope.unresolved,deviceGrants:scope.grants,sources,enabled:user.status!=='disabled'};
 }
 window.JDUserAccess={retiredRoleId,mingyuanRoleId,importDefaultRoleId,allPermissions,isMingyuanUser,ensureBuiltins,resolve};
})();
