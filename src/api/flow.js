// 流程管理API接口

import request from './index'

// ==================== 流程定义相关接口 ====================

/**
 * 获取流程定义列表
 */
export function getFlowDefinitionList() {
  return request({
    url: '/flow/definition/list',
    method: 'get'
  })
}

/**
 * 获取流程定义详情
 */
export function getFlowDefinition(id) {
  return request({
    url: `/flow/definition/${id}`,
    method: 'get'
  })
}

/**
 * 获取当前用户可发起的流程列表
 */
export function getStartableFlows(userId) {
  return request({
    url: '/flow/definition/startable',
    method: 'get',
    params: { userId }
  })
}

/**
 * 保存流程定义
 */
export function saveFlowDefinition(data) {
  return request({
    url: '/flow/definition',
    method: 'post',
    data
  })
}

/**
 * 更新流程定义
 */
export function updateFlowDefinition(data) {
  return request({
    url: '/flow/definition',
    method: 'put',
    data
  })
}

/**
 * 删除流程定义
 */
export function deleteFlowDefinition(id) {
  return request({
    url: `/flow/definition/${id}`,
    method: 'delete'
  })
}

/**
 * 发布流程定义
 */
export function publishFlowDefinition(id) {
  return request({
    url: `/flow/definition/publish/${id}`,
    method: 'post'
  })
}

/**
 * 禁用流程定义
 */
export function disableFlowDefinition(id) {
  return request({
    url: `/flow/definition/disable/${id}`,
    method: 'post'
  })
}

// ==================== 流程实例相关接口 ====================

/**
 * 获取流程实例列表
 */
export function getFlowInstanceList() {
  return request({
    url: '/flow/instance/list',
    method: 'get'
  })
}

/**
 * 获取我的流程实例
 */
export function getMyFlowInstances(userId) {
  return request({
    url: '/flow/instance/my',
    method: 'get',
    params: { userId }
  })
}

/**
 * 获取流程实例详情
 */
export function getFlowInstanceDetail(id) {
  return request({
    url: `/flow/instance/${id}`,
    method: 'get'
  })
}

/**
 * 发起流程
 */
export function startFlow(data) {
  return request({
    url: '/flow/instance/start',
    method: 'post',
    params: { userId: data.userId },
    data: {
      flowDefinitionId: data.flowDefinitionId,
      instanceName: data.instanceName,
      variables: data.variables
    }
  })
}

/**
 * 撤回流程
 */
export function cancelFlow(instanceId, userId) {
  return request({
    url: `/flow/instance/cancel/${instanceId}`,
    method: 'post',
    params: { userId }
  })
}

// ==================== 流程任务相关接口 ====================

/**
 * 获取我的待办任务
 */
export function getTodoTasks(userId) {
  return request({
    url: '/flow/task/todo',
    method: 'get',
    params: { userId }
  })
}

/**
 * 获取我的已办任务
 */
export function getDoneTasks(userId) {
  return request({
    url: '/flow/task/done',
    method: 'get',
    params: { userId }
  })
}

/**
 * 获取任务详情
 */
export function getTaskDetail(id) {
  return request({
    url: `/flow/task/${id}`,
    method: 'get'
  })
}

/**
 * 审批任务
 */
export function approveTask(data) {
  return request({
    url: '/flow/task/approve',
    method: 'post',
    params: { userId: data.userId },
    data: {
      taskId: data.taskId,
      action: data.action,
      comment: data.comment
    }
  })
}

/**
 * 转办任务
 */
export function delegateTask(taskId, delegateUserId, userId) {
  return request({
    url: '/flow/task/delegate',
    method: 'post',
    params: { taskId, delegateUserId, userId }
  })
}

// ==================== 角色相关接口（复用主项目） ====================

/**
 * 获取角色列表（用于流程节点权限配置）
 */
export function getRoleListForFlow(params) {
  return request({
    url: '/role/page',
    method: 'get',
    params
  })
}

// ==================== 用户相关接口（复用主项目） ====================

/**
 * 获取用户列表（用于选择处理人）
 */
export function getUserListForFlow(params) {
  return request({
    url: '/user/page',
    method: 'get',
    params
  })
}

// ==================== 统一导出（适配新组件） ====================

// 流程定义 API
export const processDefApi = {
  list: () => getFlowDefinitionList(),
  getById: (id) => getFlowDefinition(id),
  create: (data) => saveFlowDefinition(data),
  update: (id, data) => updateFlowDefinition({ ...data, id }),
  delete: (id) => deleteFlowDefinition(id),
  publish: (id) => publishFlowDefinition(id),
  disable: (id) => disableFlowDefinition(id)
}

// 流程实例 API
export const processInstApi = {
  list: () => getFlowInstanceList(),
  listMy: () => getMyFlowInstances(),
  listTouched: () => request({ url: '/flow/instance/touched', method: 'get' }),
  getById: (id) => getFlowInstanceDetail(id),
  getTasks: (id) => request({ url: `/flow/instance/${id}/tasks`, method: 'get' }),
  start: (data) => startFlow(data),
  cancel: (id) => cancelFlow(id)
}

// 流程任务 API
export const taskApi = {
  listTodo: () => getTodoTasks(),
  listDone: () => getDoneTasks(),
  getById: (id) => getTaskDetail(id),
  complete: (id, data) => request({ url: `/flow/task/${id}/complete`, method: 'post', data }),
  nextRoleCandidates: (taskId, action) => request({ url: `/flow/task/${taskId}/next-candidates`, method: 'get', params: { action } }),
  approve: (data) => approveTask(data),
  delegate: (taskId, delegateUserId) => delegateTask(taskId, delegateUserId)
}

// 用户 API
export const userApi = {
  list: () => request({ url: '/user/list', method: 'get' }),
  getById: (id) => request({ url: `/user/${id}`, method: 'get' })
}

// 角色 API
export const roleApi = {
  list: () => request({ url: '/role/list', method: 'get' }),
  getById: (id) => request({ url: `/role/${id}`, method: 'get' })
}

// 租户 API
export const tenantApi = {
  list: () => request({ url: '/tenant/list', method: 'get' }),
  getById: (id) => request({ url: `/tenant/${id}`, method: 'get' })
}