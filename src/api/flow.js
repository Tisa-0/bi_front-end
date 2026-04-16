import request from './index';

// 文件上传接口
export function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  return request({
    url: '/file/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

// 流程定义相关接口
export function saveFlowDefinition(data, userId) {
  return request({
    url: '/flow/definition/save',
    method: 'post',
    params: { userId },
    data
  });
}

export function updateFlowDefinition(data) {
  return request({
    url: '/flow/definition/update',
    method: 'put',
    data
  });
}

export function listFlowDefinition() {
  return request({
    url: '/flow/definition/list',
    method: 'get'
  });
}

export function getFlowDefinitionDetail(id) {
  return request({
    url: `/flow/definition/${id}`,
    method: 'get'
  });
}

export function deleteFlowDefinition(id) {
  return request({
    url: `/flow/definition/${id}`,
    method: 'delete'
  });
}

/**
 * 检查流程编码是否已存在
 * @param {string} flowCode 流程编码
 * @param {string|null} excludeFlowCode 排除的流程编码（编辑时传入，保存时可不传）
 */
export function checkFlowCode(flowCode, excludeFlowCode) {
  const params = { flowCode };
  if (excludeFlowCode != null) {
    params.excludeFlowCode = excludeFlowCode;
  }
  return request({
    url: '/flow/definition/checkCode',
    method: 'get',
    params
  });
}

export function getStartableFlows(userId) {
  return request({
    url: '/flow/definition/startable',
    method: 'get',
    params: { userId }
  });
}

// 流程实例相关接口
export function startFlow(data, userId) {
  return request({
    url: '/flow/instance/start',
    method: 'post',
    params: { userId },
    data
  });
}

export function myInitiated(userId, moduleCode, tenantCode, flowId, typeCode, currentNodeKey, pageNum, pageSize) {
  return request({
    url: '/flow/instance/myInitiated',
    method: 'get',
    params: { userId, moduleCode, tenantCode, flowId, typeCode, currentNodeKey, pageNum, pageSize }
  });
}

/**
 * 流程统一查询接口
 * @param {string} queryType - 查询类型：pending | myApproval | myInitiated
 * @param {object} params - 查询参数
 * @param {number} params.userId - 用户ID
 * @param {string} [params.flowCode] - 流程定义编码（优先，与 flowId 二选一）
 * @param {number} [params.flowId] - 流程定义ID（与 flowCode 二选一）
 * @param {string} [params.moduleCode] - 模块编码
 * @param {string} [params.tenantCode] - 租户编码
 * @param {number} [params.flowId] - 流程定义ID（与 flowCode 二选一）
 * @param {string} [params.typeCode] - 资产类型编码
 * @param {string} [params.nodeKey] - 审批节点Key
 * @param {number} [params.taskStatus] - 任务状态（myApproval 有效：0=待处理 1=已处理 3=业务执行中 4=逻辑处理失败）
 * @param {number} [params.pageNum] - 页码
 * @param {number} [params.pageSize] - 每页条数
 */
export function queryFlow(queryType, params) {
  return request({
    url: '/flow/instance/query',
    method: 'post',
    data: {
      queryType,
      ...params
    }
  });
}

export function getFlowDetail(instanceId) {
  return request({
    url: '/flow/instance/detail',
    method: 'get',
    params: { instanceId }
  });
}

export function cancelFlow(instanceId, userId) {
  return request({
    url: '/flow/instance/cancel',
    method: 'post',
    params: { instanceId, userId }
  });
}

export function terminateFlow(instanceId, userId) {
  return request({
    url: '/flow/instance/terminate',
    method: 'post',
    params: { instanceId, userId }
  });
}

// 流程任务相关接口
export function myApproval(userId, taskStatus, moduleCode, tenantCode, flowId, typeCode, nodeKey, pageNum, pageSize) {
  return request({
    url: '/flow/task/myApproval',
    method: 'get',
    params: { userId, taskStatus, moduleCode, tenantCode, flowId, typeCode, nodeKey, pageNum, pageSize }
  });
}

export function getPendingList(userId, moduleCode, tenantCode, flowId, typeCode, nodeKey, pageNum, pageSize) {
  return request({
    url: '/flow/task/pending',
    method: 'get',
    params: { userId, moduleCode, tenantCode, flowId, typeCode, nodeKey, pageNum, pageSize }
  });
}

export function approveFlow(data) {
  return request({
    url: '/flow/task/approve',
    method: 'post',
    data
  });
}

// 流程模板参数配置接口
export function getFlowTemplateParams(templateId) {
  return request({
    url: '/flow/template/params',
    method: 'get',
    params: { templateId }
  });
}

export function saveFlowTemplateParams(templateId, params) {
  return request({
    url: '/flow/template/params',
    method: 'post',
    params: { templateId },
    data: params
  });
}

export function deleteFlowTemplateParam(id) {
  return request({
    url: `/flow/template/param/${id}`,
    method: 'delete'
  });
}

// ==================== 【新增】业务执行模块回调接口 ====================

/**
 * 外部模块回调完成接口（通用）
 * @param {string} callbackToken - 回调令牌（必填）
 * @param {boolean} success - 是否成功（必填）
 * @param {string} message - 回调消息（可选）
 * @param {string} extraData - 额外数据，JSON格式字符串（可选）
 */
export function moduleCallbackComplete(callbackToken, success, message, extraData) {
  return request({
    url: '/flow/callback/complete',
    method: 'post',
    params: {
      callbackToken,
      success,
      message: message || '',
      extraData: extraData || ''
    }
  });
}

/**
 * 外部模块回调成功（便捷方法）
 * @param {string} callbackToken - 回调令牌
 * @param {string} message - 成功消息
 * @param {string} extraData - 额外数据
 */
export function moduleCallbackSuccess(callbackToken, message, extraData) {
  return request({
    url: '/flow/callback/success',
    method: 'post',
    params: {
      callbackToken,
      message: message || '',
      extraData: extraData || ''
    }
  });
}

/**
 * 外部模块回调失败（便捷方法）
 * @param {string} callbackToken - 回调令牌
 * @param {string} message - 失败原因
 * @param {string} extraData - 额外数据
 */
export function moduleCallbackFailed(callbackToken, message, extraData) {
  return request({
    url: '/flow/callback/failed',
    method: 'post',
    params: {
      callbackToken,
      message: message || '',
      extraData: extraData || ''
    }
  });
}

/**
 * 重置任务状态（允许重新审批）
 * @param {number} taskId - 任务ID
 * @param {number} userId - 操作人ID（必须是原审批人）
 * @param {string} reason - 重置原因
 */
export function resetTaskStatus(taskId, userId, reason) {
  return request({
    url: '/flow/callback/reset',
    method: 'post',
    params: {
      taskId,
      userId,
      reason: reason || ''
    }
  });
}

/**
 * 获取任务状态说明文本
 * @param {number} status - 状态码 (0=待处理, 1=已通过, 2=已驳回, 3=业务执行中, 4=逻辑处理失败)
 */
export function getTaskStatusText(status) {
  return request({
    url: '/flow/callback/status/text',
    method: 'get',
    params: { status }
  });
}

/**
 * 模拟外部模块回调（测试用）
 * 【重要】生产环境请使用真实的回调令牌
 * @param {string} callbackToken - 回调令牌
 * @param {boolean} success - 是否成功
 * @param {string} message - 消息
 */
export function simulateCallback(callbackToken, success, message) {
  return request({
    url: '/flow/callback/simulate',
    method: 'post',
    params: {
      callbackToken,
      success,
      message: message || ''
    }
  });
}

/**
 * 【新增】更新外部模块执行日志
 * @param {string} callbackToken - 回调令牌
 * @param {string} logContent - 日志内容（将追加到现有日志后面）
 */
export function updateExecuteLog(callbackToken, logContent) {
  return request({
    url: '/flow/callback/log',
    method: 'post',
    params: {
      callbackToken,
      logContent
    }
  });
}

/**
 * 【新增】主动触发流程节点通知
 * @param {number} instanceId - 流程实例ID
 * @param {number} userId - 操作人ID
 * @returns {Promise} 通知结果描述
 */
export function triggerNotify(instanceId, userId) {
  return request({
    url: '/flow/instance/notify',
    method: 'post',
    params: { instanceId, userId }
  });
}

/**
 * 【管理员】查询所有在途流程任务（不分用户权限限制）
 * @param {object} params - 查询参数
 * @param {number} [params.taskStatus] - 任务状态
 * @param {string} [params.moduleCode] - 模块编码
 * @param {string} [params.tenantCode] - 租户编码
 * @param {number} [params.flowId] - 流程定义ID
 * @param {string} [params.flowCode] - 流程定义编码
 * @param {string} [params.typeCode] - 资产类型编码
 * @param {string} [params.nodeKey] - 审批节点Key
 * @param {number} [params.pageNum] - 页码
 * @param {number} [params.pageSize] - 每页条数
 */
export function adminFlowTasks(params) {
  return request({
    url: '/flow/task/admin/all',
    method: 'get',
    params
  });
}

/**
 * 【新增】回退流程到上一步
 * 无论当前流程处于什么状态，都强制将流程回退到前一步，且前一步为"待处理"状态
 * 可多次回退，直到第一个审批节点为待处理状态
 * @param {number} instanceId - 流程实例ID
 * @param {number} userId - 操作人ID（管理员）
 * @returns {Promise<string>} 回退结果描述
 */
export function rollbackFlow(instanceId, userId) {
  return request({
    url: '/flow/instance/rollback',
    method: 'post',
    params: { instanceId, userId }
  });
}
/**
 * @param {string} moduleCode - 模块编码
 * @param {string} roleIds - 逗号分隔的角色ID
 * @param {string|null} tenantCode - 租户编码（可为null）
 * @param {number|null} sourceOrgId - 发起机构ID（可为null）
 * @returns {Promise} 用户列表 [{id, username}, ...]
 */
export function getRoleDynamicUsers(moduleCode, roleIds, tenantCode, sourceOrgId) {
  return request({
    url: '/flow/instance/roleDynamicUsers',
    method: 'get',
    params: { moduleCode, roleIds, tenantCode, sourceOrgId }
  });
}
