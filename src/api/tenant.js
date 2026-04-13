import request from '@/api'

// 获取租户列表
export function getTenantList(params) {
  return request({
    url: '/tenant/list',
    method: 'get',
    params
  })
}

// 分页获取租户列表
export function getTenantPage(params) {
  return request({
    url: '/tenant/page',
    method: 'get',
    params
  })
}

// 获取租户详情
export function getTenantByCode(tenantCode) {
  return request({
    url: `/tenant/${tenantCode}`,
    method: 'get'
  })
}

// 新增租户
export function saveTenant(data) {
  return request({
    url: '/tenant',
    method: 'post',
    data
  })
}

// 更新租户
export function updateTenant(data) {
  return request({
    url: '/tenant',
    method: 'put',
    data
  })
}

// 删除租户
export function deleteTenant(tenantCode) {
  return request({
    url: `/tenant/${tenantCode}`,
    method: 'delete'
  })
}

// 获取当前租户信息
export function getCurrentTenant() {
  return request({
    url: '/tenant/current',
    method: 'get'
  })
}
