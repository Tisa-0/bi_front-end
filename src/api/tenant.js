import request from '@/api'

// 获取租户列表
export function getTenantList(params) {
  return request({
    url: '/tenant/list',
    method: 'get',
    params
  })
}

// 获取当前租户信息
export function getCurrentTenant() {
  return request({
    url: '/tenant/current',
    method: 'get'
  })
}
