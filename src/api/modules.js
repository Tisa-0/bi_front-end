import request from './index'
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post'
  })
}
export function getUserInfo() {
  return request({
    url: '/auth/info',
    method: 'get'
  })
}
export function getModuleList() {
  return request({
    url: '/module/list',
    method: 'get'
  })
}
export function getModuleListEnabled() {
  return request({
    url: '/module/listEnabled',
    method: 'get'
  })
}
export function getModuleById(id) {
  return request({
    url: `/module/${id}`,
    method: 'get'
  })
}
export function getModuleByCode(moduleCode) {
  return request({
    url: `/module/code/${moduleCode}`,
    method: 'get'
  })
}
export function saveModule(data) {
  return request({
    url: '/module',
    method: 'post',
    data
  })
}
export function updateModule(data) {
  return request({
    url: '/module',
    method: 'put',
    data
  })
}
export function deleteModule(id) {
  return request({
    url: `/module/${id}`,
    method: 'delete'
  })
}
export function isMultiTenant(moduleCode) {
  return request({
    url: `/module/isMultiTenant/${moduleCode}`,
    method: 'get'
  })
}
export function getMenuList(params) {
  return request({
    url: '/menu/list',
    method: 'get',
    params
  })
}
export function addMenu(data) {
  return request({
    url: '/menu',
    method: 'post',
    data
  })
}
export function updateMenu(data) {
  return request({
    url: '/menu',
    method: 'put',
    data
  })
}
export function getMenuTree(params) {
  return request({
    url: '/menu/tree',
    method: 'get',
    params
  })
}

export function getMenuTreeOptions(params) {
  return request({
    url: '/menu/treeOptions',
    method: 'get',
    params
  })
}

export function deleteMenu(menuId) {
  return request({
    url: `/menu/${menuId}`,
    method: 'delete'
  })
}

export function deleteMenuCascade(menuId) {
  return request({
    url: `/menu/cascade/${menuId}`,
    method: 'delete'
  })
}

export function updateMenuStatus(menuId, status) {
  return request({
    url: `/menu/status/${menuId}`,
    method: 'put',
    params: { status }
  })
}

// 跨租户操作接口（产品智能定制模块使用）
export function addMenuAllTenants(data, tenantCodes) {
  return request({
    url: '/menu/batch/tenants',
    method: 'post',
    data: { ...data, tenantCodes }
  })
}

export function updateMenuAllTenants(data, tenantCodes) {
  return request({
    url: '/menu/batch/tenants',
    method: 'put',
    data: { ...data, tenantCodes }
  })
}

export function deleteMenuAllTenants(menuId, tenantCodes) {
  return request({
    url: `/menu/batch/tenants/${menuId}`,
    method: 'delete',
    params: { tenantCodes: tenantCodes.join(',') }
  })
}

// 仅修改当前租户的菜单状态
export function updateMenuStatusCurrentTenant(menuId, status, tenantCode) {
  return request({
    url: `/menu/status/${menuId}`,
    method: 'put',
    params: { status, tenantCode }
  })
}

// ==================== 产品智能定制模块接口（全局结构+租户独立状态） ====================

/**
 * 获取产品智能定制菜单列表（合并全局结构+租户状态）
 */
export function getProductCustomMenuList(tenantCode) {
  return request({
    url: '/menu/tenant-product-list',
    method: 'get',
    params: { tenantCode }
  })
}

/**
 * 获取产品智能定制菜单树（合并全局结构+租户状态）
 */
export function getProductCustomMenuTree(tenantCode) {
  return request({
    url: '/menu/tenant-product-tree',
    method: 'get',
    params: { tenantCode }
  })
}

/**
 * 获取产品智能定制菜单树选项（用于父菜单选择）
 */
export function getProductCustomMenuTreeOptions(tenantCode) {
  return request({
    url: '/menu/tenant-product-treeOptions',
    method: 'get',
    params: { tenantCode }
  })
}

/**
 * 更新产品智能定制菜单
 * 结构字段全局生效，status仅租户生效
 */
export function updateProductCustomMenu(menu, operateTenantCode) {
  return request({
    url: '/menu/update-product-custom',
    method: 'post',
    params: { operateTenantCode },
    data: menu
  })
}

/**
 * 删除产品智能定制菜单（全局记录+所有租户状态记录）
 */
export function deleteProductCustomMenu(menuId) {
  return request({
    url: `/menu/delete-product-custom/${menuId}`,
    method: 'delete'
  })
}

/**
 * 新增产品智能定制菜单（全局记录+所有租户状态记录）
 */
export function saveProductCustomMenu(menu, tenantCodes) {
  return request({
    url: '/menu/save-product-custom',
    method: 'post',
    params: { tenantCodes: tenantCodes.join(',') },
    data: menu
  })
}

/**
 * 同步产品智能定制菜单结构到所有租户
 */
export function syncProductCustomMenu() {
  return request({
    url: '/menu/sync-product-custom',
    method: 'post'
  })
}

/**
 * 初始化租户菜单状态
 */
export function initTenantMenuStatus(tenantCode) {
  return request({
    url: '/menu/init-tenant-status',
    method: 'post',
    params: { tenantCode }
  })
}

export function getApiList(params) {
  return request({
    url: '/api/page',
    method: 'get',
    params
  })
}
export function addApi(data) {
  return request({
    url: '/api',
    method: 'post',
    data
  })
}
export function updateApi(data) {
  return request({
    url: '/api',
    method: 'put',
    data
  })
}
export function deleteApi(id) {
  return request({
    url: `/api/${id}`,
    method: 'delete'
  })
}
export function getRoleList(params) {
  return request({
    url: '/role/page',
    method: 'get',
    params
  })
}
export function addRole(data) {
  return request({
    url: '/role',
    method: 'post',
    data
  })
}
export function updateRole(data) {
  return request({
    url: '/role',
    method: 'put',
    data
  })
}
export function deleteRole(id) {
  return request({
    url: `/role/${id}`,
    method: 'delete'
  })
}
export function getRoleMenus(roleId, moduleCode, tenantCode) {
  return request({
    url: `/role/${roleId}/menus`,
    method: 'get',
    params: { moduleCode, tenantCode }
  })
}
export function bindRoleMenus(roleId, data, tenantCode) {
  return request({
    url: `/role/${roleId}/menus`,
    method: 'post',
    data: { ...data, tenantCode }
  })
}
export function getRoleUsers(roleId) {
  return request({
    url: `/role/user/list/${roleId}`,
    method: 'get'
  })
}

export function getRoleApis(roleId, moduleCode) {
  return request({
    url: `/role/${roleId}/apis`,
    method: 'get',
    params: { moduleCode }
  })
}
export function bindRoleApis(roleId, data) {
  return request({
    url: `/role/${roleId}/apis`,
    method: 'post',
    data
  })
}

export function getRoleUserList(roleId, moduleCode, tenantCode) {
  return request({
    url: `/role/user/list/${roleId}`,
    method: 'get',
    params: { moduleCode, tenantCode }
  })
}

export function getOptionalUsers(roleId, params, tenantCode) {
  return request({
    url: `/role/user/optional/${roleId}`,
    method: 'get',
    params: { ...params, tenantCode }
  })
}

export function bindRoleUsersBatch(data, tenantCode) {
  return request({
    url: '/role/user/bind',
    method: 'post',
    data: { ...data, tenantCode }
  })
}

export function unbindRoleUsers(data, tenantCode) {
  return request({
    url: '/role/user/unbind',
    method: 'post',
    data: { ...data, tenantCode }
  })
}

export function clearRoleUsers(roleId, moduleCode, tenantCode) {
  return request({
    url: `/role/${roleId}/users/clear`,
    method: 'delete',
    params: { moduleCode, tenantCode }
  })
}

export function addUser(data) {
  return request({
    url: '/user',
    method: 'post',
    data
  })
}
export function updateUser(data) {
  return request({
    url: '/user',
    method: 'put',
    data
  })
}
export function deleteUser(id) {
  return request({
    url: `/user/${id}`,
    method: 'delete'
  })
}
export function updateUserStatus(id, status) {
  return request({
    url: `/user/status/${id}`,
    method: 'put',
    params: { status }
  })
}
export function getUserRoles(userId, params) {
  return request({
    url: `/user/${userId}/roles`,
    method: 'get',
    params
  })
}
export function bindUserRoles(userId, data) {
  return request({
    url: `/user/${userId}/roles`,
    method: 'post',
    data
  })
}
export function getUserOrgAuth(userId, params) {
  return request({
    url: `/user/${userId}/org-auth`,
    method: 'get',
    params
  })
}
export function bindUserOrgAuth(userId, data) {
  return request({
    url: `/user/${userId}/org-auth`,
    method: 'post',
    data
  })
}

export function getTenantList(params) {
  return request({
    url: '/tenant/list',
    method: 'get',
    params
  })
}

export function getUserList(params) {
  return request({
    url: '/user/page',
    method: 'get',
    params
  })
}

// 资产库相关接口
export function getAssetPage(params) {
  return request({
    url: '/asset/page',
    method: 'get',
    params
  })
}

export function getAvailableAssets(params) {
  return request({
    url: '/asset/available',
    method: 'get',
    params
  })
}

export function addAsset(data) {
  return request({
    url: '/asset',
    method: 'post',
    data
  })
}

export function updateAsset(data) {
  return request({
    url: '/asset',
    method: 'put',
    data
  })
}

export function deleteAsset(id) {
  return request({
    url: `/asset/${id}`,
    method: 'delete'
  })
}

// 用户资产绑定相关接口
export function getUserAssetList(params) {
  return request({
    url: '/user/asset/list',
    method: 'get',
    params
  })
}

export function getUserAssetAll(params) {
  return request({
    url: '/user/asset/all',
    method: 'get',
    params
  })
}

export function getUserBoundAssetIds(params) {
  return request({
    url: '/user/asset/boundIds',
    method: 'get',
    params
  })
}

export function bindUserAsset(data) {
  return request({
    url: '/user/asset/bind',
    method: 'post',
    data
  })
}

export function bindUserAssets(data) {
  return request({
    url: '/user/asset/bindBatch',
    method: 'post',
    data
  })
}

export function unbindUserAsset(id) {
  return request({
    url: `/user/asset/unbind/${id}`,
    method: 'delete'
  })
}

export function unbindAllUserAssets(params) {
  return request({
    url: '/user/asset/unbindAll',
    method: 'delete',
    params
  })
}

// 银行机构树
export function getBankOrgTree() {
  return request({
    url: '/bank-org/tree',
    method: 'get'
  })
}

export function getSubOrgList(orgcod) {
  return request({
    url: `/bank-org/getsuborglist/${orgcod}`,
    method: 'get'
  })
}

export function getBankOrgPath(id) {
  return request({
    url: `/bank-org/path/${id}`,
    method: 'get'
  })
}

export function getBankOrgParent(id) {
  return request({
    url: `/bank-org/parent/${id}`,
    method: 'get'
  })
}

export function getBankOrgChildren(id) {
  return request({
    url: `/bank-org/children/${id}`,
    method: 'get'
  })
}

export function getBankOrgDescendants(id) {
  return request({
    url: `/bank-org/descendants/${id}`,
    method: 'get'
  })
}

// ===================== 资产类型管理 =====================
export function getAssetTypeList(moduleCode) {
  return request({
    url: '/asset-type/list',
    method: 'get',
    params: { moduleCode }
  })
}

export function getAssetTypeById(id) {
  return request({
    url: `/asset-type/${id}`,
    method: 'get'
  })
}

export function addAssetType(data) {
  return request({
    url: '/asset-type',
    method: 'post',
    data
  })
}

export function updateAssetType(data) {
  return request({
    url: '/asset-type',
    method: 'put',
    data
  })
}

export function deleteAssetType(id) {
  return request({
    url: `/asset-type/${id}`,
    method: 'delete'
  })
}

export function updateAssetTypeStatus(id, status) {
  return request({
    url: `/asset-type/status/${id}`,
    method: 'put',
    params: { status }
  })
}

export function checkAssetTypeCode(typeCode, excludeId) {
  return request({
    url: '/asset-type/checkCode',
    method: 'get',
    params: { typeCode, excludeId }
  })
}

// ===================== 资产分配管理 =====================
/**
 * 分页获取指定模块+资产类型下分配的资产
 * @param {object} params - { moduleCode, typeId, tenantCode, pageNum, pageSize }
 */
export function getAllocatedAssets(params) {
  return request({
    url: '/asset/allocated/page',
    method: 'get',
    params
  })
}

/**
 * 新增分配资产（按模块+资产类型）
 * @param {object} data - { moduleCode, typeId, tenantCode, assetName, assetCode, assetDesc }
 */
export function allocateAsset(data) {
  return request({
    url: '/asset/allocate',
    method: 'post',
    data
  })
}

/**
 * 删除分配的资产
 */
export function deleteAllocatedAsset(id) {
  return request({
    url: `/asset/allocated/${id}`,
    method: 'delete'
  })
}

/**
 * 获取模块的多租户标识
 */
export function checkModuleMultiTenant(moduleCode) {
  return request({
    url: `/module/isMultiTenant/${moduleCode}`,
    method: 'get'
  })
}

export function getAssetTypeTreeOptions(moduleCode) {
  return request({
    url: '/asset-type/treeOptions',
    method: 'get',
    params: { moduleCode }
  })
}
