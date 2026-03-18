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

export function myInitiated(userId, moduleCode, tenantId, flowId, pageNum, pageSize) {
  return request({
    url: '/flow/instance/myInitiated',
    method: 'get',
    params: { userId, moduleCode, tenantId, flowId, pageNum, pageSize }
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
export function myApproval(userId, taskStatus, moduleCode, tenantId, flowId, pageNum, pageSize) {
  return request({
    url: '/flow/task/myApproval',
    method: 'get',
    params: { userId, taskStatus, moduleCode, tenantId, flowId, pageNum, pageSize }
  });
}

export function getPendingList(userId, moduleCode, tenantId, flowId, pageNum, pageSize) {
  return request({
    url: '/flow/task/pending',
    method: 'get',
    params: { userId, moduleCode, tenantId, flowId, pageNum, pageSize }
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
