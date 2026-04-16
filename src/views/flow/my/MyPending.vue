<template>
  <div class="flow-pending-container">
    <div class="page-header">
      <h3>待办任务</h3>
      <div>
        <el-select v-model="filterModuleCode" placeholder="选择模块" clearable style="width: 150px; margin-right: 10px;"
          @change="handleModuleChange">
          <el-option v-for="mod in moduleList" :key="mod.code || mod.moduleCode" :label="mod.label || mod.moduleName"
            :value="mod.code || mod.moduleCode"></el-option>
        </el-select>
        <el-select v-model="filterTypeCode" placeholder="选择资产类型" clearable style="width: 150px; margin-right: 10px;"
          :loading="assetTypeLoading" @change="handleAssetTypeChange">
          <el-option v-for="t in assetTypeList" :key="t.typeCode" :label="t.typeName" :value="t.typeCode"></el-option>
        </el-select>
        <el-select v-model="filterFlowCode" placeholder="选择流程" clearable style="width: 180px; margin-right: 10px;"
          @change="handleFilterFlowChange">
          <el-option v-for="flow in flowList" :key="flow.flowCode || flow.id" :label="flow.flowName" :value="flow.flowCode"></el-option>
        </el-select>
        <el-select v-model="filterNodeKey" placeholder="选择审批节点" clearable style="width: 150px; margin-right: 10px;"
          :loading="flowNodeLoading" :disabled="!filterFlowCode" @change="handleNodeChange">
          <el-option v-for="node in flowNodeOptions" :key="node.nodeKey" :label="node.nodeName" :value="node.nodeKey"></el-option>
        </el-select>
        <el-popover
          placement="bottom-start"
          :width="400"
          trigger="click"
          v-model="filterOrgPopoverVisible">
          <div style="max-height: 300px; overflow-y: auto;">
            <el-tree
              :data="orgTree"
              node-key="id"
              lazy
              :load="loadOrgTreeNodes"
              :props="{ label: 'name', children: 'children' }"
              :expand-on-click-node="false"
              :default-expanded-keys="[rootOrgCode]"
              @node-click="handleFilterOrgNodeClick">
            </el-tree>
          </div>
          <el-input
            slot="reference"
            v-model="filterOrgName"
            placeholder="选择机构"
            clearable
            style="width: 180px; margin-right: 10px;"
            @clear="clearOrgFilter">
          </el-input>
        </el-popover>
        <el-select v-model="filterOrgScope" placeholder="机构范围" clearable style="width: 130px; margin-right: 10px;"
          :disabled="!filterOrgCode" @change="handleOrgScopeChange">
          <el-option label="本级" value="self"></el-option>
          <el-option label="下一级" value="next"></el-option>
          <el-option label="下辖" value="all"></el-option>
        </el-select>
        <!-- 多租户模块显示租户选择器 -->
        <el-select v-model="filterTenantCode" placeholder="选择租户" clearable style="width: 150px; margin-right: 10px;"
          v-if="isMultiTenantModule" @change="handleTenantChange">
          <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName" :value="tenant.tenantCode"></el-option>
        </el-select>
        <el-button type="primary" icon="el-icon-plus" @click="openStartFlowDialog">发起流程</el-button>
      </div>
    </div>

    <el-table :data="pendingList" border style="width: 100%" @row-click="handleTask" row-class-name="clickable-row"
      :header-cell-style="{ background: '#f5f7fa' }">
      <el-table-column prop="flowName" label="流程名称" min-width="150"></el-table-column>
      <el-table-column prop="assetTypeName" label="资产类型" width="130"></el-table-column>
      <el-table-column prop="instanceName" label="实例名称" min-width="180"></el-table-column>
      <el-table-column prop="currentNodeName" label="当前节点" width="130"></el-table-column>
      <el-table-column label="发起机构" min-width="140">
        <template slot-scope="scope">
          <span v-if="scope.row.sourceOrgId">{{ scope.row.sourceOrgName || scope.row.sourceOrgId }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="到达时间" width="170">
        <template slot-scope="scope">{{ formatDate(scope.row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template slot-scope="scope">
          <el-button type="text" @click.stop="handleTask(scope.row)">处理</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      v-if="total > 0"
      style="margin-top: 20px; text-align: right;"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pagination.pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pagination.pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total">
    </el-pagination>

    <el-empty v-if="pendingList.length === 0 && !tableLoading" description="暂无待办任务"></el-empty>

      <!-- 发起流程弹窗 -->
    <el-dialog title="发起流程" :visible.sync="startFlowDialogVisible" width="600px" @close="resetStartFlowForm">
      <el-form :model="startFlowForm" label-width="100px">
        <el-form-item label="选择流程" required>
          <el-select v-model="startFlowForm.flowId" placeholder="请选择流程" style="width: 100%" @change="handleStartFlowChange">
            <el-option v-for="flow in startableFlows" :key="flow.flowCode || flow.id" :label="flow.flowName"
              :value="flow.flowCode || flow.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="业务模块" required>
          <el-select v-model="startFlowForm.moduleCode" placeholder="请选择模块" style="width: 100%" @change="handleStartModuleChange">
            <el-option v-for="mod in moduleList" :key="mod.code || mod.moduleCode" :label="mod.label || mod.moduleName"
              :value="mod.code || mod.moduleCode"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="资产类型" required>
          <el-select v-model="startFlowForm.assetTypeId" placeholder="请先选择模块" style="width: 100%" :loading="startAssetTypeLoading">
            <el-option v-for="t in startAssetTypeList" :key="t.typeCode" :label="t.typeName" :value="t.typeCode"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="流程名称" required>
          <el-input v-model="startFlowForm.instanceName" placeholder="请输入实例名称"></el-input>
        </el-form-item>

        <!-- 上传凭证 -->
        <el-form-item label="上传凭证" required v-if="startFlowForm.needAttachment">
          <el-upload ref="upload" class="upload-demo" action="/api/upload" :auto-upload="false"
            :on-change="handleAttachmentChange" :limit="1" :accept="'.xlsx,.xls,.pdf,.wps'" :file-list="attachmentList">
            <el-button size="small" type="primary">选择文件</el-button>
            <div slot="tip" class="el-upload__tip">支持 Excel、PDF、WPS 格式，单个文件大小不超过10MB</div>
          </el-upload>
        </el-form-item>

        <!-- 上传凭证提示 -->
        <el-alert v-if="startFlowForm.needAttachment && !startFlowForm.attachmentUrl" title="该流程需要上传凭证，请先上传"
          type="warning" :closable="false" show-icon>
        </el-alert>

        <!-- 流程所属租户（多租户模块） -->
        <el-form-item label="发起租户" required v-if="selectedFlowIsMultiTenant">
          <el-select v-model="startFlowForm.tenantCode" placeholder="请选择所属租户" style="width: 100%;">
            <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName"
              :value="tenant.tenantCode"></el-option>
          </el-select>
        </el-form-item>
        <el-alert v-if="selectedFlowIsMultiTenant && !startFlowForm.tenantCode" title="请先选择所属租户"
          type="warning" :closable="false" show-icon style="margin-top: 5px;">
        </el-alert>

        <!-- 流程参数提示 -->
        <el-alert v-if="hasRequiredParams" title="该流程包含必填参数，点击确定后需要填写"
          type="info" :closable="false" show-icon style="margin-top: 10px;">
        </el-alert>
      </el-form>

      <!-- 各审批节点配置区域（选择流程后才显示） -->
      <template v-if="startFlowForm.flowId && approvalNodes.length > 0">
        <el-divider content-position="left">
          <i class="el-icon-s-order" style="margin-right: 6px;"></i>审批节点配置
        </el-divider>
        <div class="node-config-list">
          <div v-for="node in approvalNodes" :key="node.id" class="node-config-item">
            <div class="node-config-item-left">
              <i class="el-icon-s-data" style="margin-right: 8px; color: #409eff;"></i>
              <span class="node-name">{{ node.name }}</span>
            </div>
            <div class="node-config-item-right">
              <span v-if="getNodeConfigStatus(node.id) === 'configured'" class="config-status configured">
                <i class="el-icon-check"></i> 已配置
              </span>
              <span v-else-if="getNodeConfigStatus(node.id) === 'pending'" class="config-status pending">
                <i class="el-icon-warning"></i> 待配置
              </span>
              <el-button type="primary" size="small" plain icon="el-icon-setting"
                @click="openNodeConfigDialog(node)">
                {{ getNodeConfigStatus(node.id) === 'configured' ? '重新配置' : '发起流程配置' }}
              </el-button>
            </div>
          </div>
        </div>
      </template>
      <template v-else-if="startFlowForm.flowId && approvalNodes.length === 0">
        <el-alert title="该流程暂无可配置的审批节点" type="info" :closable="false" show-icon style="margin-top: 10px;">
        </el-alert>
      </template>

      <div slot="footer" class="dialog-footer">
        <el-button @click="startFlowDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitStartFlow" :disabled="!canSubmit">确定发起</el-button>
        <span v-if="!canSubmit && startFlowForm.flowId" class="submit-block-reason">
          <i class="el-icon-warning"></i> {{ canSubmitDebug }}
        </span>
        <div v-if="approvalNodes.length > 0" style="margin-top: 6px; font-size: 11px; color: #909399;">
          节点配置: {{ nodeConfigDebug.join(' | ') }}
        </div>
        <div v-if="approvalNodes.length > 0" style="margin-top: 4px; font-size: 11px; color: #909399;">
          nodeConfigs: {{ approvalNodes.map(n => n.id + ':' + (nodeConfigs[n.id]?.nodeHandlerId ?? 'null')).join(' | ') }}
        </div>
      </div>
    </el-dialog>

    <!-- 审批节点配置弹窗 -->
    <el-dialog :title="'配置审批节点：' + (currentConfigNode ? currentConfigNode.name : '')"
      :visible.sync="nodeConfigDialogVisible" width="550px" :close-on-click-modal="false">
      <div v-if="currentConfigNode" class="node-config-dialog-content">
        <el-alert :title="'节点类型：' + getNodeHandlerTypeText(currentConfigNode.handlerType)"
          type="info" :closable="false" show-icon style="margin-bottom: 20px;">
        </el-alert>

        <!-- 动态用户节点：选择具体审批人 -->
        <template v-if="currentConfigNode.handlerType === 'dynamic'">
          <el-form :model="nodeConfigForm" label-width="120px">
            <el-form-item label="选择审批人" required>
              <el-select v-model="nodeConfigForm.nodeHandlerId" placeholder="请选择审批人" style="width: 100%;" filterable>
                <el-option v-for="user in currentUserList" :key="user.id" :label="user.username" :value="user.id">
                  <span style="float: left">{{ user.username }}</span>
                  <span style="float: right; color: #8492a6; font-size: 12px;">{{ user.department || '' }}</span>
                </el-option>
              </el-select>
              <div v-if="currentUserList.length === 0" style="color: #e6a23c; font-size: 12px; margin-top: 4px;">
                暂无用户列表，请确认用户数据已加载
              </div>
            </el-form-item>
          </el-form>
        </template>

        <!-- 角色+动态用户节点：先选机构（若orgRelated角色），再选具体用户 -->
        <template v-if="currentConfigNode.handlerType === 'role_dynamic_user'">
          <!-- 多租户模块：先选可审批租户 -->
          <el-form :model="nodeConfigForm" label-width="120px">
            <el-form-item label="选择可审批租户" :required="true"
              v-if="currentConfigNode.moduleCode === 'bi_wx_product'">
              <el-select v-model="nodeConfigForm.nodeTenantCode" placeholder="请选择可审批租户"
                style="width: 100%;" @change="onRoleDynamicTenantChange">
                <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName"
                  :value="tenant.tenantCode"></el-option>
              </el-select>
            </el-form-item>

            <!-- 机构相关时：选发起机构（机构层级过滤用户） -->
            <el-form-item label="发起机构" :required="true" v-if="currentConfigNode.orgRelated">
              <el-popover placement="bottom-start" :width="400" trigger="click" v-model="orgPopoverVisible"
                @show="orgPopoverVisible = true" @hide="orgPopoverVisible = false">
                <div style="max-height: 300px; overflow-y: auto;">
                  <el-tree ref="orgTreeRef" :data="orgTree"
                    :props="{ label: 'name', value: 'id', children: 'children' }" node-key="id"
                    lazy :load="loadOrgTreeNodes"
                    :expand-on-click-node="false" :default-expanded-keys="[rootOrgCode]"
                    @node-click="handleRoleDynamicOrgNodeClick">
                  </el-tree>
                </div>
                <el-input slot="reference" v-model="nodeOrgName" placeholder="点击选择发起机构" readonly clearable
                  @clear="nodeConfigForm.nodeOrgId = null; nodeOrgName = ''; loadRoleDynamicUserList()">
                </el-input>
              </el-popover>
            </el-form-item>

            <el-form-item label="选择审批人" required>
              <el-select v-model="nodeConfigForm.nodeHandlerId" placeholder="请先选择租户和机构（若有）" style="width: 100%;" filterable>
                <el-option v-for="user in roleDynamicUserList" :key="user.id" :label="user.username" :value="user.id">
                </el-option>
              </el-select>
              <div v-if="roleDynamicUserList.length === 0" style="color: #e6a23c; font-size: 12px; margin-top: 4px;">
                <span v-if="currentConfigNode.moduleCode === 'bi_wx_product' && !nodeConfigForm.nodeTenantCode">请先选择可审批租户</span>
                <span v-else-if="currentConfigNode.orgRelated && !nodeConfigForm.nodeOrgId">请先选择发起机构</span>
                <span v-else>该角色在当前条件下暂无可用用户</span>
              </div>
            </el-form-item>
          </el-form>
        </template>

        <!-- 角色节点：多租户审批节点选择租户 -->
        <template v-if="currentConfigNode.handlerType === 'role' && currentConfigNode.moduleCode === 'bi_wx_product'">
          <el-form :model="nodeConfigForm" label-width="120px">
            <el-form-item label="选择可审批租户" required>
              <el-select v-model="nodeConfigForm.nodeTenantCode" placeholder="请选择可审批租户"
                style="width: 100%;">
                <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName"
                  :value="tenant.tenantCode"></el-option>
              </el-select>
            </el-form-item>
          </el-form>
        </template>

        <!-- 机构相关角色节点：选择发起机构（显示在多租户或普通角色节点之后） -->
        <template v-if="currentConfigNode.handlerType === 'role' && currentConfigNode.orgRelated">
          <el-form :model="nodeConfigForm" label-width="120px">
            <el-form-item label="发起机构" :required="true">
              <el-popover
                placement="bottom-start"
                :width="400"
                trigger="click"
                v-model="orgPopoverVisible"
                @show="orgPopoverVisible = true"
                @hide="orgPopoverVisible = false">
                <div style="max-height: 300px; overflow-y: auto;">
                  <el-tree
                    ref="orgTreeRef"
                    :data="orgTree"
                    :props="{ label: 'name', value: 'id', children: 'children' }"
                    node-key="id"
                    lazy
                    :load="loadOrgTreeNodes"
                    :expand-on-click-node="false"
                    :default-expanded-keys="[rootOrgCode]"
                    @node-click="handleOrgNodeClick">
                  </el-tree>
                </div>
                <el-input
                  slot="reference"
                  v-model="nodeOrgName"
                  placeholder="点击选择发起机构（用户需在该机构层级之上才能审批）"
                  readonly
                  clearable
                  @clear="nodeConfigForm.nodeOrgId = null; nodeOrgName = ''">
                  <i slot="suffix" :class="orgPopoverVisible ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"
                     style="line-height: 32px; margin-right: 8px; transition: transform 0.2s;">
                  </i>
                </el-input>
              </el-popover>
              <div style="color: #909399; font-size: 12px; margin-top: 4px;">
                审批人必须在自身授权机构处于发起机构层级之上才能审批此节点
              </div>
            </el-form-item>
          </el-form>
        </template>

        <!-- 非多租户普通角色节点：显示角色信息 -->
        <template v-if="currentConfigNode.handlerType === 'role' && currentConfigNode.moduleCode !== 'bi_wx_product' && !currentConfigNode.orgRelated">
          <el-form :model="nodeConfigForm" label-width="120px">
            <el-form-item label="审批角色">
              <div style="color: #606266;">
                <span v-if="currentConfigNode.handlerNames && currentConfigNode.handlerNames.length > 0">
                  {{ currentConfigNode.handlerNames.join('、') }}
                </span>
                <span v-else style="color: #c0c4cc;">未指定审批角色</span>
              </div>
            </el-form-item>
          </el-form>
        </template>

        <!-- 机构相关但非多租户的角色节点：显示角色信息 + 发起机构 -->
        <template v-if="currentConfigNode.handlerType === 'role' && currentConfigNode.moduleCode !== 'bi_wx_product' && currentConfigNode.orgRelated">
          <el-form :model="nodeConfigForm" label-width="120px">
            <el-form-item label="审批角色">
              <div style="color: #606266;">
                <span v-if="currentConfigNode.handlerNames && currentConfigNode.handlerNames.length > 0">
                  {{ currentConfigNode.handlerNames.join('、') }}
                </span>
                <span v-else style="color: #c0c4cc;">未指定审批角色</span>
              </div>
            </el-form-item>
          </el-form>
        </template>

        <!-- 用户节点：显示审批人信息（不支持重新选择） -->
        <template v-if="currentConfigNode.handlerType === 'user'">
          <el-form :model="nodeConfigForm" label-width="120px">
            <el-form-item label="审批人">
              <div style="color: #606266;">
                <span v-if="currentConfigNode.handlerNames && currentConfigNode.handlerNames.length > 0">
                  {{ currentConfigNode.handlerNames.join('、') }}
                </span>
                <span v-else style="color: #c0c4cc;">未指定审批人</span>
              </div>
            </el-form-item>
          </el-form>
        </template>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="nodeConfigDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmNodeConfig">确定</el-button>
      </div>
    </el-dialog>

    <!-- 流程参数填写弹窗 -->
    <el-dialog title="填写流程参数" :visible.sync="paramDialogVisible" width="500px" :close-on-click-modal="false">
      <div class="param-form-content">
        <el-alert v-if="hasRequiredParams" title="以下参数为必填项，请完整填写" type="warning" :closable="false" show-icon style="margin-bottom: 15px;"></el-alert>
        <el-form :model="flowParamValues" label-width="120px">
          <el-form-item v-for="param in flowParams" :key="param.id" :label="param.paramName" :required="param.required === 1">
            <!-- 输入框 -->
            <el-input v-if="param.paramType === 'input'" v-model="flowParamValues[param.paramCode]"
              :placeholder="param.defaultValue || '请输入'"></el-input>
            <!-- 数字 -->
            <el-input-number v-else-if="param.paramType === 'number'" v-model="flowParamValues[param.paramCode]"
              :placeholder="param.defaultValue || '请输入数字'" style="width: 100%;"></el-input-number>
            <!-- 日期 -->
            <el-date-picker v-else-if="param.paramType === 'date'" v-model="flowParamValues[param.paramCode]"
              type="date" :placeholder="param.defaultValue || '选择日期'" value-format="yyyy-MM-dd" style="width: 100%;"></el-date-picker>
            <!-- 文本域 -->
            <el-input v-else-if="param.paramType === 'textarea'" v-model="flowParamValues[param.paramCode]"
              type="textarea" :rows="3" :placeholder="param.defaultValue || '请输入'"></el-input>
            <!-- 文件 -->
            <el-upload v-else-if="param.paramType === 'file'" ref="paramUpload" class="upload-demo"
              action="/api/file/upload" :auto-upload="false" :on-change="(file) => handleParamFileChange(file, param.paramCode)"
              :limit="1" :accept="'.xlsx,.xls,.pdf,.doc,.docx,.txt'">
              <el-button size="small" type="primary">选择文件</el-button>
              <div slot="tip" class="el-upload__tip">支持常见文档格式</div>
            </el-upload>
            <!-- 下拉框 -->
            <el-select v-else-if="param.paramType === 'select'" v-model="flowParamValues[param.paramCode]"
              :placeholder="param.defaultValue || '请选择'" style="width: 100%;">
              <el-option v-for="option in getParamOptions(param.optionJson)" :key="option.value"
                :label="option.label" :value="option.value"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="paramDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSubmitFlow">确定发起</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { queryFlow, startFlow, listFlowDefinition, getFlowDefinitionDetail, uploadFile, getFlowTemplateParams, getRoleDynamicUsers } from '@/api/flow'
import { getTenantList } from '@/api/tenant'
import { getModuleList, getSubOrgList, getBankOrgPath, getAssetTypeList } from '@/api/modules'
import { getUserList, getRoleList } from '@/api/modules'

export default {
  name: 'MyPending',
  data() {
    return {
      pendingList: [],
      tableLoading: false,
      // 分页
      pagination: {
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      // 模块筛选
      moduleList: [],
      filterModuleCode: '',
      // 资产类型筛选
      assetTypeList: [],
      filterAssetTypeId: null,
      filterTypeCode: '',
      assetTypeLoading: false,
      // 流程筛选（flowCode 用于 API 查询，flowId 仅用于加载节点详情）
      flowList: [],
      filterFlowCode: '',
      filterFlowId: null,
      // 审批节点筛选
      flowNodeOptions: [],
      filterNodeKey: '',
      flowNodeLoading: false,
      // 租户筛选
      tenantList: [],
      filterTenantCode: '',
      // 机构筛选（仅待办）
      filterOrgCode: '',
      filterOrgName: '',
      filterOrgScope: '',
      filterOrgPopoverVisible: false,
      // 发起流程相关
      startFlowDialogVisible: false,
      startableFlows: [],
      startFlowForm: {
        flowId: null,
        moduleCode: '',
        assetTypeId: '',
        instanceName: '',
        tenantCode: null,
        needTenant: false,
        needAttachment: false,
        attachmentUrl: '',
        attachmentName: ''
      },
      startAssetTypeList: [],
      startAssetTypeLoading: false,
      // 动态用户处理人列表
      dynamicHandlers: [],
      attachmentList: [], // 凭证文件列表
      // 流程参数相关
      flowParams: [], // 当前流程的参数配置
      flowParamValues: {}, // 用户填写的参数值
      paramDialogVisible: false, // 参数填写弹窗
      // 流程节点信息（用于动态用户处理）
      flowNodes: [], // 流程中的所有节点
      currentUserList: [], // 当前系统用户列表（用于选择动态处理人）
      // 各审批节点发起流程时的配置
      approvalNodes: [], // 当前流程的审批节点列表
      nodeConfigs: {}, // 各审批节点的配置，key 为 nodeId，value 为 { nodeHandlerId, nodeHandlerName, nodeTenantCode }
      // 角色列表缓存（按模块code缓存）
      roleListMap: {},
      // 机构树
      rootOrgCode: '99H999',
      orgTree: [],
      // 节点配置弹窗
      nodeConfigDialogVisible: false,
      currentConfigNode: null, // 当前正在配置的节点
      nodeConfigForm: {
        nodeHandlerId: null,
        nodeHandlerName: '',
        nodeTenantCode: null,
        nodeOrgId: null // 机构相关审批的发起机构ID
      },
      orgPopoverVisible: false,
      nodeOrgName: '', // 机构名称（显示用）
      // 角色+动态用户节点的候选用户列表（key: nodeId）
      roleDynamicUserList: []
    }
  },
  computed: {
    // 判断当前选择的模块是否是多租户模块
    isMultiTenantModule() {
      const currentModule = this.moduleList.find(m => (m.code || m.moduleCode) === this.filterModuleCode)
      return currentModule && currentModule.multiTenant === 1
    },
    hasRequiredParams() {
      return this.flowParams.some(p => p.required === 1)
    },
    canSubmit() {
      if (!this.startFlowForm.flowId) {
        console.warn('[canSubmit] 未选择流程')
        return false
      }
      if (!this.startFlowForm.moduleCode) {
        console.warn('[canSubmit] 未选择业务模块')
        return false
      }
      if (!this.startFlowForm.assetTypeId) {
        console.warn('[canSubmit] 未选择资产类型')
        return false
      }
      if (!this.startFlowForm.instanceName) {
        console.warn('[canSubmit] 未填写流程名称')
        return false
      }
      if (this.selectedFlowIsMultiTenant && !this.startFlowForm.tenantCode) {
        console.warn('[canSubmit] 未选择所属租户')
        return false
      }
      if (this.startFlowForm.needAttachment && !this.startFlowForm.attachmentUrl) {
        console.warn('[canSubmit] 未上传凭证')
        return false
      }
      // 验证各审批节点是否都已配置
      for (const node of this.approvalNodes) {
        const config = this.nodeConfigs[node.id] || {}
        console.warn(`[canSubmit] 节点: ${node.name}, handlerType: ${node.handlerType}, nodeHandlerId: ${config.nodeHandlerId}, nodeTenantCode:`, config.nodeTenantCode)
        // 动态用户节点：必须选择审批人
        if (node.handlerType === 'dynamic') {
          if (!config.nodeHandlerId) {
            console.warn(`[canSubmit] 动态节点「${node.name}」未选审批人`)
            return false
          }
        }
        // 角色+动态用户节点：必须选择审批人；机构相关还需选机构；多租户模块还需选租户
        if (node.handlerType === 'role_dynamic_user') {
          if (node.orgRelated && !config.nodeOrgId) {
            console.warn(`[canSubmit] 角色+动态用户节点「${node.name}」未选发起机构`)
            return false
          }
          if (node.moduleCode === 'bi_wx_product' && !config.nodeTenantCode) {
            console.warn(`[canSubmit] 角色+动态用户节点「${node.name}」未选租户`)
            return false
          }
          if (!config.nodeHandlerId) {
            console.warn(`[canSubmit] 角色+动态用户节点「${node.name}」未选审批人`)
            return false
          }
        }
        // 多租户审批节点：必须选择租户
        if (node.handlerType === 'role' && node.moduleCode === 'bi_wx_product') {
          if (!config.nodeTenantCode) {
            console.warn(`[canSubmit] 多租户节点「${node.name}」未选租户`)
            return false
          }
        }
        // 机构相关审批节点：必须选择发起机构
        if (node.handlerType === 'role' && node.orgRelated) {
          if (!config.nodeOrgId) {
            console.warn(`[canSubmit] 机构相关节点「${node.name}」未选发起机构`)
            return false
          }
        }
      }
      return true
    },
    // 是否需要填写参数（有参数配置时需要打开参数弹窗）
    needFillParams() {
      return this.flowParams.length > 0
    },
    // 当前选中流程是否属于多租户模块
    selectedFlowIsMultiTenant() {
      if (!this.startFlowForm.moduleCode) return false
      const module = this.moduleList.find(m => (m.code || m.moduleCode) === this.startFlowForm.moduleCode)
      return module && module.multiTenant === 1
    },
    // 调试用：返回 canSubmit 为 false 的具体原因
    canSubmitDebug() {
      if (!this.startFlowForm.flowId) return '未选择流程'
      if (!this.startFlowForm.moduleCode) return '未选择业务模块'
      if (!this.startFlowForm.assetTypeId) return '未选择资产类型'
      if (!this.startFlowForm.instanceName) return '未填写流程名称'
      if (this.selectedFlowIsMultiTenant && !this.startFlowForm.tenantCode) return '未选择所属租户'
      if (this.startFlowForm.needAttachment && !this.startFlowForm.attachmentUrl) return '未上传凭证'
      for (const node of this.approvalNodes) {
        const config = this.nodeConfigs[node.id] || {}
        if (node.handlerType === 'dynamic' && !config.nodeHandlerId) return `节点「${node.name}」未选择审批人`
        if (node.handlerType === 'role_dynamic_user') {
          if (node.orgRelated && !config.nodeOrgId) return `节点「${node.name}」未选择发起机构`
          if (node.moduleCode === 'bi_wx_product' && !config.nodeTenantCode) return `节点「${node.name}」未选择可审批租户`
          if (!config.nodeHandlerId) return `节点「${node.name}」未选择审批人`
        }
        if (node.handlerType === 'role' && node.moduleCode === 'bi_wx_product' && !config.nodeTenantCode) return `节点「${node.name}」未选择可审批租户`
        if (node.handlerType === 'role' && node.orgRelated && !config.nodeOrgId) return `节点「${node.name}」未选择发起机构`
      }
      return null // 全部通过
    },
    // 调试用：各节点配置状态
    nodeConfigDebug() {
      return this.approvalNodes.map(node => {
        const config = this.nodeConfigs[node.id] || {}
        return `${node.name}(${node.handlerType}): nodeHandlerId=${config.nodeHandlerId}, nodeTenantCode=${config.nodeTenantCode}, nodeOrgId=${config.nodeOrgId}, orgRelated=${node.orgRelated}`
      })
    }
  },
  mounted() {
    this.loadModuleList()
    this.loadFlowList()
    this.loadTenantList()
    this.loadOrgTree()
    this.loadPendingList()
  },
  methods: {
    // 加载流程列表（用于筛选）
    async loadFlowList() {
      try {
        const res = await listFlowDefinition()
        this.flowList = res.data || []
      } catch (error) {
        console.error('加载流程列表失败', error)
        this.flowList = []
      }
    },
    // 模块选择变化时
    handleModuleChange() {
      // 重置流程、节点、租户和资产类型筛选
      this.filterFlowCode = ''
      this.filterFlowId = null
      this.filterTenantCode = null
      this.filterTenantCode = ''
      this.filterOrgCode = ''
      this.filterOrgName = ''
      this.filterOrgScope = ''
      this.filterAssetTypeId = null
      this.filterTypeCode = ''
      this.filterNodeKey = ''
      this.flowNodeOptions = []
      this.assetTypeList = []
      // 如果切换到多租户模块，加载租户列表
      if (this.isMultiTenantModule) {
        this.loadTenantList()
      }
      // 如果选择了模块，加载对应资产类型列表
      if (this.filterModuleCode) {
        this.loadAssetTypes(this.filterModuleCode)
      }
      // 重新加载待办列表
      this.loadPendingList()
    },

    // 流程选择变化时
    handleFilterFlowChange() {
      // 重置节点筛选
      this.filterNodeKey = ''
      this.flowNodeOptions = []
      // filterFlowCode 变化后，同步 filterFlowId（用于加载节点详情）
      if (this.filterFlowCode) {
        const selectedFlow = this.flowList.find(f => f.flowCode === this.filterFlowCode)
        this.filterFlowId = selectedFlow ? (selectedFlow.flowCode || selectedFlow.id) : null
        if (this.filterFlowId) {
          this.loadFlowNodeOptions(this.filterFlowId)
        }
      } else {
        this.filterFlowId = null
      }
      this.loadPendingList()
    },

    // 资产类型选择变化
    handleAssetTypeChange() {
      this.pagination.pageNum = 1
      this.loadPendingList()
    },
    // 审批节点选择变化
    handleNodeChange() {
      this.pagination.pageNum = 1
      this.loadPendingList()
    },
    // 租户选择变化
    handleTenantChange() {
      this.pagination.pageNum = 1
      this.loadPendingList()
    },
    // 机构选择变化
    handleFilterOrgNodeClick(data) {
      this.filterOrgCode = data.id
      this.filterOrgName = data.name
      this.filterOrgPopoverVisible = false
      if (!this.filterOrgScope) {
        this.filterOrgScope = 'self'
      }
      this.pagination.pageNum = 1
      this.loadPendingList()
    },
    handleOrgScopeChange() {
      this.pagination.pageNum = 1
      this.loadPendingList()
    },
    clearOrgFilter() {
      this.filterOrgCode = ''
      this.filterOrgName = ''
      this.filterOrgScope = ''
      this.pagination.pageNum = 1
      this.loadPendingList()
    },

    // 加载流程的审批节点列表
    async loadFlowNodeOptions(flowId) {
      this.flowNodeLoading = true
      try {
        const res = await getFlowDefinitionDetail(flowId)
        const flowData = res.data || res
        if (flowData && flowData.nodes && flowData.nodes.length > 0) {
          this.flowNodeOptions = flowData.nodes.filter(node => node.nodeType === 'approve')
        } else {
          this.flowNodeOptions = []
        }
      } catch (e) {
        console.error('加载流程节点失败', e)
        this.flowNodeOptions = []
      } finally {
        this.flowNodeLoading = false
      }
    },

    // 根据模块加载资产类型列表
    async loadAssetTypes(moduleCode) {
      this.assetTypeLoading = true
      try {
        const res = await getAssetTypeList(moduleCode)
        this.assetTypeList = res.data || []
      } catch (e) {
        console.error('加载资产类型失败', e)
        this.assetTypeList = []
      } finally {
        this.assetTypeLoading = false
      }
    },
    // 分页大小变化
    handleSizeChange(val) {
      this.pagination.pageSize = val
      this.loadPendingList()
    },
    // 当前页变化
    handleCurrentChange(val) {
      this.pagination.pageNum = val
      this.loadPendingList()
    },
    async loadModuleList() {
      try {
        const res = await getModuleList()
        const modules = res.data || []
        // 转换模块数据格式，兼容后端返回格式和前端期望格式
        this.moduleList = modules.map(m => ({
          code: m.moduleCode || m.code,
          label: m.moduleName || m.label,
          moduleCode: m.moduleCode || m.code,
          moduleName: m.moduleName || m.label,
          multiTenant: m.multiTenant
        }))
      } catch (error) {
        console.error('加载模块列表失败', error)
      }
    },
    async loadTenantList() {
      try {
        const res = await getTenantList()
        this.tenantList = res.data || []
      } catch (error) {
        console.error('加载租户列表失败', error)
        this.tenantList = []
      }
    },
    async loadPendingList() {
      this.tableLoading = true
      try {
        const res = await queryFlow('pending', {
          userId: this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1,
          moduleCode: this.filterModuleCode || null,
          tenantCode: this.filterTenantCode || null,
          flowCode: this.filterFlowCode || null,
          typeCode: this.filterTypeCode || null,
          nodeKey: this.filterNodeKey || null,
          orgCode: this.filterOrgCode || null,
          orgScope: this.filterOrgCode ? (this.filterOrgScope || null) : null,
          pageNum: this.pagination.pageNum,
          pageSize: this.pagination.pageSize
        })
        if (res.code === 200) {
          this.pendingList = res.data?.records || []
          this.total = res.data?.total || 0
        }
      } catch (error) {
        console.error('加载待办任务失败', error)
        this.pendingList = []
        this.total = 0
      } finally {
        this.tableLoading = false
      }
    },
    // 打开发起流程弹窗
    async openStartFlowDialog() {
      // 先重置表单，确保是响应式的
      this.startFlowForm = {
        flowId: null,
        moduleCode: '',
        assetTypeId: '',
        instanceName: '',
        tenantCode: null,
        needTenant: false,
        needAttachment: false,
        attachmentUrl: '',
        attachmentName: ''
      }
      this.startAssetTypeList = []
      this.attachmentList = []
      this.flowParams = []
      this.flowParamValues = {}
      this.dynamicHandlers = []
      this.flowNodes = []
      this.approvalNodes = []
      this.nodeConfigs = {}
      this.nodeConfigDialogVisible = false
      this.currentConfigNode = null
      this.roleListMap = {}
      this.orgTree = []

      // 然后再打开弹窗并加载数据
      this.startFlowDialogVisible = true

      await this.loadStartableFlows()
      await this.loadTenantList()
      await this.loadOrgTree()
    },
    // 加载流程列表（显示所有已启用且允许主动发起的流程）
    async loadStartableFlows() {
      try {
        const res = await listFlowDefinition()
        // 只显示已启用的流程
        const allFlows = res.data || []
        // 过滤：status=1（已启用）且 canInitiate !== 0（允许主动发起或未配置默认为允许）
        this.startableFlows = allFlows.filter(flow => {
          const canStart = flow.canInitiate !== 0
          return flow.status === 1 && canStart
        })
        for (const flow of this.startableFlows) {
          flow.needTenant = await this.checkFlowNeedTenant(flow.flowCode || flow.id)
        }
      } catch (error) {
        console.error('加载流程列表失败', error)
        this.startableFlows = []
      }
    },
    // 检查流程是否需要租户（多租户审批节点）
    async checkFlowNeedTenant(flowId) {
      try {
        const res = await getFlowDefinitionDetail(flowId)
        const flowData = res.data || res
        if (flowData && flowData.flowJson) {
          const flowJson = typeof flowData.flowJson === 'string' ? JSON.parse(flowData.flowJson) : flowData.flowJson
          for (const node of (flowJson.nodes || [])) {
            if (node.type === 'approve' && node.handlerType === 'role' && node.moduleCode === 'bi_wx_product') {
              return true
            }
          }
        }
        return false
      } catch (error) {
        console.error('检查流程租户失败', error)
        return false
      }
    },
    // 加载租户列表
    async loadTenantList() {
      try {
        const res = await getTenantList()
        this.tenantList = res.data || []
      } catch (error) {
        console.error('加载租户列表失败', error)
        this.tenantList = []
      }
    },
    async loadOrgTree() {
      try {
        let rootName = this.rootOrgCode
        try {
          const rootRes = await getBankOrgPath(this.rootOrgCode)
          const rootPath = rootRes.data || []
          if (rootPath.length > 0) {
            rootName = rootPath[rootPath.length - 1].name || this.rootOrgCode
          }
        } catch (e) {}

        this.orgTree = [{
          id: this.rootOrgCode,
          code: this.rootOrgCode,
          name: rootName,
          level: 1
        }]
      } catch (error) {
        console.error('加载机构树失败', error)
        this.orgTree = []
      }
    },
    async loadOrgTreeNodes(node, resolve) {
      try {
        if (node.level === 0) {
          resolve(this.orgTree)
          return
        }
        const res = await getSubOrgList(node.data.id)
        resolve((res.data || []).map(item => ({ ...item, leaf: false })))
      } catch (error) {
        console.error('加载子机构失败', error)
        resolve([])
      }
    },
    async handleStartModuleChange(moduleCode) {
      this.startFlowForm.assetTypeId = ''
      this.startFlowForm.tenantCode = null
      this.startAssetTypeList = []
      if (!moduleCode) return
      this.startAssetTypeLoading = true
      try {
        const res = await getAssetTypeList(moduleCode)
        this.startAssetTypeList = res.data || []
      } catch (error) {
        console.error('加载发起流程资产类型失败', error)
        this.startAssetTypeList = []
      } finally {
        this.startAssetTypeLoading = false
      }
    },
    // 选择流程后加载该流程的节点配置
    async handleStartFlowChange(flowId) {
      const selectedFlow = this.startableFlows.find(f => (f.flowCode || f.id) === flowId)
      this.startFlowForm.needTenant = selectedFlow ? selectedFlow.needTenant : false
      if (!this.startFlowForm.needTenant) {
        this.startFlowForm.tenantCode = null
      }
      // 设置是否需要上传凭证
      this.startFlowForm.needAttachment = selectedFlow ? (selectedFlow.needAttachment === 1) : false
      if (!this.startFlowForm.needAttachment) {
        this.startFlowForm.attachmentUrl = ''
        this.startFlowForm.attachmentName = ''
        this.attachmentList = []
      }
      // 重置节点配置
      this.nodeConfigs = {}
      this.approvalNodes = []
      this.startFlowForm.tenantCode = null

      // 获取流程定义详情（仅请求一次，用于 flowJson）
      let flowDetail = null
      try {
        const detailRes = await getFlowDefinitionDetail(flowId)
        flowDetail = detailRes.data || detailRes
      } catch (error) {
        console.error('获取流程详情失败', error)
      }

      // 加载该流程的参数配置
      await this.loadFlowParams(flowId)
      // 加载流程节点信息（复用已获取的 flowDetail，避免重复请求）
      await this.loadFlowNodesAndDynamicHandlers(flowId, flowDetail)
    },

    // 加载流程节点信息（用于动态用户处理人和各审批节点配置）
    async loadFlowNodesAndDynamicHandlers(flowId, flowDetail) {
      try {
        // 若未传入 flowDetail，则自己请求
        let flow = flowDetail
        if (!flow) {
          const res = await getFlowDefinitionDetail(flowId)
          flow = res.data || res
        }
        this.flowNodes = []
        this.dynamicHandlers = []
        this.approvalNodes = []

        if (flow.flowJson) {
          const flowData = typeof flow.flowJson === 'string' ? JSON.parse(flow.flowJson) : flow.flowJson
          if (flowData.nodes && flowData.nodes.length > 0) {
            // 加载用户列表（用于选择动态处理人）
            const userRes = await getUserList({ pageNum: 1, pageSize: 1000 })
            this.currentUserList = userRes.data?.records || userRes.data || []

            // 找出所有审批节点（用于发起流程时的节点级配置）
            const approveNodes = flowData.nodes.filter(node =>
              node.type === 'approve'
            )

            // 收集所有需要加载角色的模块（包含 role 和 role_dynamic_user 节点）
            const roleModuleCodes = [...new Set(approveNodes
              .filter(node => (node.handlerType === 'role' || node.handlerType === 'role_dynamic_user')
                && node.moduleCode && node.moduleCode !== 'bi_wx_product')
              .map(node => node.moduleCode)
            )]

            // 加载各模块的角色列表并缓存（包括 bi_wx_product，否则无法判断 orgRelated）
            for (const moduleCode of roleModuleCodes) {
              if (!this.roleListMap[moduleCode]) {
                try {
                  const roleRes = await getRoleList({ pageNum: 1, pageSize: 1000, moduleCode })
                  this.roleListMap[moduleCode] = roleRes.data?.records || roleRes.data || []
                } catch (e) {
                  console.error(`加载模块 ${moduleCode} 角色列表失败`, e)
                  this.roleListMap[moduleCode] = []
                }
              }
            }
            // bi_wx_product 模块单独加载（用于判断 orgRelated）
            if (!this.roleListMap['bi_wx_product']) {
              try {
                const roleRes = await getRoleList({ pageNum: 1, pageSize: 1000, moduleCode: 'bi_wx_product' })
                this.roleListMap['bi_wx_product'] = roleRes.data?.records || roleRes.data || []
              } catch (e) {
                console.error('加载模块 bi_wx_product 角色列表失败', e)
                this.roleListMap['bi_wx_product'] = []
              }
            }

            // 填充 handlerNames 和 orgRelated（解析 handlerIds 为名称，检查是否有 org_related 角色）
            for (const node of approveNodes) {
              // 确保 handlerIds 是数组（数据库/flowJson 中可能是逗号分隔字符串）
              const handlerIdsArr = (typeof node.handlerIds === 'string' && node.handlerIds)
                ? node.handlerIds.split(',').filter(id => id.trim())
                : (Array.isArray(node.handlerIds) ? node.handlerIds : [])
              node.handlerIds = handlerIdsArr

              if (node.handlerType === 'user' && handlerIdsArr.length > 0) {
                node.handlerNames = handlerIdsArr.map(id => {
                  const user = this.currentUserList.find(u => {
                    const userId = (u && u.id !== undefined && u.id !== null) ? u.id : u.userId
                    return userId !== undefined && userId !== null && String(userId) === String(id)
                  })
                  return user ? user.username : String(id)
                })
              } else if ((node.handlerType === 'role' || node.handlerType === 'role_dynamic_user') && handlerIdsArr.length > 0) {
                const roleList = this.roleListMap[node.moduleCode] || []
                node.handlerNames = handlerIdsArr.map(id => {
                  const role = roleList.find(r => {
                    const roleId = (r && r.id !== undefined && r.id !== null)
                      ? r.id
                      : ((r && r.roleId !== undefined && r.roleId !== null) ? r.roleId : r.roleCode)
                    return roleId !== undefined && roleId !== null && String(roleId) === String(id)
                  })
                  return role ? role.roleName : String(id)
                })
                // 判断该节点是否机构相关（任意一个角色 org_related=1）
                const selectedRoles = roleList.filter(r => {
                  const roleId = (r && r.id !== undefined && r.id !== null)
                    ? r.id
                    : ((r && r.roleId !== undefined && r.roleId !== null) ? r.roleId : r.roleCode)
                  return roleId !== undefined && roleId !== null && handlerIdsArr.includes(String(roleId))
                })
                node.orgRelated = selectedRoles.some(r => r.orgRelated === true || r.orgRelated === 1)
              } else {
                node.handlerNames = []
                node.orgRelated = false
              }
            }

            this.approvalNodes = approveNodes

            // 初始化节点配置（每个节点默认未配置）
            for (const node of approveNodes) {
              if (!this.nodeConfigs[node.id]) {
                this.nodeConfigs[node.id] = {
                  nodeHandlerId: null,
                  nodeHandlerName: '',
                  nodeTenantCode: null
                }
              }
            }

            // 找出处理人类型为 dynamic 的节点（保留原有逻辑）
            const dynamicNodes = flowData.nodes.filter(node =>
              (node.type === 'approve' || node.type === 'notify') &&
              node.handlerType === 'dynamic'
            )
            console.log('Dynamic nodes found:', dynamicNodes)

            // 初始化动态处理人列表
            this.dynamicHandlers = dynamicNodes.map(node => ({
              nodeId: node.id,
              nodeName: node.name,
              nodeKey: node.nodeKey,
              nodeType: node.type,
              handlerId: null,
              handlerName: ''
            }))
            console.log('Dynamic handlers initialized:', this.dynamicHandlers)
          }
        }
      } catch (error) {
        console.error('加载流程节点信息失败', error)
        this.flowNodes = []
        this.dynamicHandlers = []
        this.approvalNodes = []
      }
    },
    // 提交发起流程
    async submitStartFlow() {
      if (!this.canSubmit) {
        // 如果基本校验不通过但有参数，说明需要填写参数
        if (this.flowParams.length > 0) {
          this.paramDialogVisible = true
        }
        return
      }

      // 如果有参数配置，打开参数填写弹窗
      if (this.flowParams.length > 0) {
        this.paramDialogVisible = true
        return
      }

      // 没有参数配置，直接提交
      await this.confirmSubmitFlow()
    },
    // 重置发起流程表单
    resetStartFlowForm() {
      this.startFlowForm = {
        flowId: null,
        moduleCode: '',
        assetTypeId: '',
        instanceName: '',
        tenantCode: null,
        needTenant: false,
        needAttachment: false,
        attachmentUrl: '',
        attachmentName: ''
      }
      this.startAssetTypeList = []
      this.attachmentList = []
      this.flowParams = []
      this.flowParamValues = {}
      this.dynamicHandlers = []
      this.flowNodes = []
      this.approvalNodes = []
      this.nodeConfigs = {}
      this.nodeConfigDialogVisible = false
      this.currentConfigNode = null
      this.roleListMap = {}
      this.nodeOrgName = ''
      this.orgPopoverVisible = false
    },
    // 处理凭证文件变化
    handleAttachmentChange(file, fileList) {
      this.attachmentList = fileList.slice(-1) // 只保留最后一个文件
      if (fileList.length > 0) {
        const rawFile = file.raw
        // 简单的文件大小检查 (10MB)
        if (rawFile.size > 10 * 1024 * 1024) {
          this.$message.error('文件大小不能超过10MB')
          this.attachmentList = []
          this.startFlowForm.attachmentUrl = ''
          return
        }
        // 文件名将随实际上传后返回
        this.startFlowForm.attachmentName = rawFile.name
        // 设置临时标识，表示已选择文件（实际上传在提交时处理）
        this.startFlowForm.attachmentUrl = 'pending'
      } else {
        this.startFlowForm.attachmentUrl = ''
        this.startFlowForm.attachmentName = ''
      }
    },
    // 处理动态用户选择变化
    handleDynamicHandlerChange(handler, value) {
      const selectedUser = this.currentUserList.find(u => {
        const userId = (u && u.id !== undefined && u.id !== null) ? u.id : u.userId
        return userId !== undefined && userId !== null && String(userId) === String(value)
      })
      if (selectedUser) {
        handler.handlerName = selectedUser.username
      }
    },
    // 获取节点配置状态
    getNodeConfigStatus(nodeId) {
      const config = this.nodeConfigs[nodeId] || {}
      // 动态用户节点：必须有 handlerId
      const node = this.approvalNodes.find(n => n.id === nodeId)
      if (!node) return 'pending'
      if (node.handlerType === 'dynamic' || node.handlerType === 'role_dynamic_user') {
        // role_dynamic_user + 机构相关：机构选择优先
        if (node.handlerType === 'role_dynamic_user' && node.orgRelated) {
          return config.nodeOrgId ? 'configured' : 'pending'
        }
        // role_dynamic_user + 多租户模块：同时检查租户和审批人
        if (node.handlerType === 'role_dynamic_user' && node.moduleCode === 'bi_wx_product') {
          return config.nodeTenantCode && config.nodeHandlerId ? 'configured' : 'pending'
        }
        return config.nodeHandlerId ? 'configured' : 'pending'
      }
      // 多租户审批节点：必须有 tenantCode
      if (node.handlerType === 'role' && node.moduleCode === 'bi_wx_product') {
        if (node.orgRelated) {
          return (config.nodeTenantCode && config.nodeOrgId) ? 'configured' : 'pending'
        }
        return config.nodeTenantCode ? 'configured' : 'pending'
      }
      // 机构相关审批节点：必须有 nodeOrgId
      if (node.handlerType === 'role' && node.orgRelated) {
        return config.nodeOrgId ? 'configured' : 'pending'
      }
      // role_dynamic_user + orgRelated：同时需要 nodeOrgId（handlerId 由上面分支覆盖）
      if (node.handlerType === 'role_dynamic_user' && node.orgRelated) {
        return config.nodeOrgId ? 'configured' : 'pending'
      }
      return 'configured'
    },
    // 打开发起流程配置弹窗
    openNodeConfigDialog(node) {
      this.currentConfigNode = node
      const existingConfig = this.nodeConfigs[node.id] || {}
      // 数组必须显式展开成新数组，否则 el-select 双向绑定会污染 nodeConfigs
      this.nodeConfigForm = {
        nodeHandlerId: existingConfig.nodeHandlerId || null,
        nodeHandlerName: existingConfig.nodeHandlerName || '',
        nodeTenantCode: existingConfig.nodeTenantCode || null,
        nodeOrgId: existingConfig.nodeOrgId || null
      }
      // 回显已选机构名称
      this.nodeOrgName = this.getOrgName(this.nodeConfigForm.nodeOrgId)
      // role_dynamic_user 节点：加载候选用户列表
      if (node.handlerType === 'role_dynamic_user') {
        // 多租户模块默认填入主流程已选租户
        if (node.moduleCode === 'bi_wx_product' && !this.nodeConfigForm.nodeTenantCode) {
          this.nodeConfigForm.nodeTenantCode = this.startFlowForm.tenantCode || null
        }
        this.loadRoleDynamicUserList()
      } else {
        this.roleDynamicUserList = []
      }
      this.nodeConfigDialogVisible = true
    },
    // 加载角色+动态用户节点的候选用户列表
    async loadRoleDynamicUserList() {
      const node = this.currentConfigNode
      if (!node || node.handlerType !== 'role_dynamic_user') return
      if (!node.moduleCode || !node.handlerIds || node.handlerIds.length === 0) {
        this.roleDynamicUserList = []
        return
      }
      // 多租户模块必须先选租户
      if (node.moduleCode === 'bi_wx_product' && !this.nodeConfigForm.nodeTenantCode) {
        this.roleDynamicUserList = []
        return
      }
      const roleIds = Array.isArray(node.handlerIds) ? node.handlerIds.join(',') : node.handlerIds
      const tenantCode = node.moduleCode === 'bi_wx_product' ? this.nodeConfigForm.nodeTenantCode : null
      try {
        const res = await getRoleDynamicUsers(node.moduleCode, roleIds, tenantCode, this.nodeConfigForm.nodeOrgId)
        this.roleDynamicUserList = res.data || []
      } catch (e) {
        console.error('加载角色+动态用户候选列表失败', e)
        this.roleDynamicUserList = []
      }
    },
    // 租户变化时重新加载用户列表
    onRoleDynamicTenantChange() {
      this.nodeConfigForm.nodeHandlerId = null
      this.loadRoleDynamicUserList()
    },
    // 点击机构树节点（role_dynamic_user 场景）
    handleRoleDynamicOrgNodeClick(data) {
      this.nodeConfigForm.nodeOrgId = data.id
      this.nodeOrgName = data.name
      this.orgPopoverVisible = false
      // 重新加载候选用户列表（机构变了，用户列表可能变）
      this.loadRoleDynamicUserList()
    },
    // 点击机构树节点
    handleOrgNodeClick(data) {
      this.nodeConfigForm.nodeOrgId = data.id
      this.nodeOrgName = data.name
      this.orgPopoverVisible = false
    },
    // 根据机构ID获取名称（用于回显）
    getOrgName(orgId) {
      if (!orgId || !this.orgTree || this.orgTree.length === 0) return ''
      const findOrg = (nodes) => {
        for (const node of nodes) {
          if (node.id === orgId) return node
          if (node.children && node.children.length > 0) {
            const found = findOrg(node.children)
            if (found) return found
          }
        }
        return null
      }
      const org = findOrg(this.orgTree)
      return org ? org.name : ''
    },
    // 确认节点配置
    confirmNodeConfig() {
      const node = this.currentConfigNode
      if (!node) return

      // 【关键】Vue 2 $set 对新 key 的响应式有 bug，改为替换整个对象引用强制 computed 重新计算
      const newConfigs = { ...this.nodeConfigs }

      // 校验动态用户节点
      if (node.handlerType === 'dynamic') {
        if (!this.nodeConfigForm.nodeHandlerId) {
          this.$message.warning('请选择审批人')
          return
        }
        const selectedUser = this.currentUserList.find(u => {
          const userId = (u && u.id !== undefined && u.id !== null) ? u.id : u.userId
          return userId !== undefined && userId !== null && String(userId) === String(this.nodeConfigForm.nodeHandlerId)
        })
        // 统一存数字，el-option :value 也是数字，类型一致才能正确显示 label
        newConfigs[node.id] = {
          nodeHandlerId: Number(this.nodeConfigForm.nodeHandlerId),
          nodeHandlerName: selectedUser ? selectedUser.username : '',
          nodeTenantCode: null
        }
      }

      // 校验角色+动态用户节点
      if (node.handlerType === 'role_dynamic_user') {
        // 多租户模块必须选租户
        if (node.moduleCode === 'bi_wx_product' && !this.nodeConfigForm.nodeTenantCode) {
          this.$message.warning('请选择可审批租户')
          return
        }
        if (!this.nodeConfigForm.nodeHandlerId) {
          this.$message.warning('请选择审批人')
          return
        }
        const selectedUser = this.roleDynamicUserList.find(u => {
          const userId = (u && u.id !== undefined && u.id !== null) ? u.id : u.userId
          return userId !== undefined && userId !== null && String(userId) === String(this.nodeConfigForm.nodeHandlerId)
        })
        newConfigs[node.id] = {
          nodeHandlerId: Number(this.nodeConfigForm.nodeHandlerId),
          nodeHandlerName: selectedUser ? selectedUser.username : '',
          nodeTenantCode: this.nodeConfigForm.nodeTenantCode,
          nodeOrgId: this.nodeConfigForm.nodeOrgId
        }
      }

      // 校验多租户审批节点
      if (node.handlerType === 'role' && node.moduleCode === 'bi_wx_product') {
        if (!this.nodeConfigForm.nodeTenantCode) {
          this.$message.warning('请选择可审批租户')
          return
        }
        if (node.orgRelated && !this.nodeConfigForm.nodeOrgId) {
          this.$message.warning('请选择发起机构')
          return
        }
        newConfigs[node.id] = {
          nodeHandlerId: null,
          nodeHandlerName: '',
          nodeTenantCode: this.nodeConfigForm.nodeTenantCode,
          nodeOrgId: this.nodeConfigForm.nodeOrgId
        }
      }

      // 校验机构相关审批节点（非多租户的角色节点）
      if (node.handlerType === 'role' && node.moduleCode !== 'bi_wx_product' && node.orgRelated) {
        if (!this.nodeConfigForm.nodeOrgId) {
          this.$message.warning('请选择发起机构')
          return
        }
        newConfigs[node.id] = {
          nodeHandlerId: null,
          nodeHandlerName: '',
          nodeTenantCode: null,
          nodeOrgId: this.nodeConfigForm.nodeOrgId
        }
      }

      // 普通角色节点（无特殊配置）
      if (node.handlerType === 'role' && node.moduleCode !== 'bi_wx_product' && !node.orgRelated) {
        newConfigs[node.id] = {
          nodeHandlerId: null,
          nodeHandlerName: '',
          nodeTenantCode: null,
          nodeOrgId: null
        }
      }

      // 用户节点和普通角色节点（非多租户、非机构相关）：无需额外配置
      if (node.handlerType === 'user' || (node.handlerType === 'role' && node.moduleCode !== 'bi_wx_product' && !node.orgRelated)) {
        newConfigs[node.id] = {
          nodeHandlerId: null,
          nodeHandlerName: '',
          nodeTenantCode: null,
          nodeOrgId: null
        }
      }

      // 替换引用，触发所有依赖 nodeConfigs 的 computed 和 watcher 重新计算
      this.nodeConfigs = newConfigs

      this.nodeConfigDialogVisible = false
      this.$message.success('节点配置已保存')
    },
    // 获取节点审批人类型文本
    getNodeHandlerTypeText(handlerType) {
      const typeMap = {
        role: '按角色审批（多租户节点）',
        user: '按指定用户审批',
        dynamic: '动态指定审批人',
        role_dynamic_user: '角色+动态用户'
      }
      return typeMap[handlerType] || handlerType
    },
    // 加载流程参数配置
    async loadFlowParams(flowId) {
      if (!flowId) {
        this.flowParams = []
        this.flowParamValues = {}
        return
      }
      try {
        const res = await getFlowTemplateParams(flowId)
        if (res.data && res.data.length > 0) {
          this.flowParams = res.data
          // 初始化参数值，使用 $set 确保响应式
          this.flowParamValues = {}
          this.flowParams.forEach(p => {
            const defaultVal = p.defaultValue || ''
            this.$set(this.flowParamValues, p.paramCode, defaultVal)
          })
        } else {
          this.flowParams = []
          this.flowParamValues = {}
        }
      } catch (error) {
        console.error('加载流程参数失败', error)
        this.flowParams = []
        this.flowParamValues = {}
      }
    },
    // 获取下拉框选项
    getParamOptions(optionJson) {
      if (!optionJson) return []
      try {
        return JSON.parse(optionJson)
      } catch (e) {
        console.error('解析参数选项失败', e)
        return []
      }
    },
    // 处理参数中的文件变化
    handleParamFileChange(file, paramCode) {
      // 暂时不处理，提交时统一上传
    },
    // 校验必填参数
    validateParams() {
      for (const param of this.flowParams) {
        if (param.required === 1) {
          const value = this.flowParamValues[param.paramCode]
          if (value === undefined || value === null || value === '') {
            this.$message.error(`参数"${param.paramName}"为必填项，请填写`)
            return false
          }
        }
      }
      return true
    },
    // 确认提交流程（包含参数）
    async confirmSubmitFlow() {
      // 校验参数
      if (!this.validateParams()) {
        return
      }

      try {
        let attachmentUrl = ''
        let attachmentName = ''

        // 如果需要上传凭证，先上传文件
        if (this.startFlowForm.needAttachment && this.attachmentList.length > 0) {
          const file = this.attachmentList[0].raw
          const uploadRes = await uploadFile(file)
          if (uploadRes.code !== 200) {
            this.$message.error(uploadRes.message || '文件上传失败')
            return
          }
          attachmentUrl = uploadRes.data.url
          attachmentName = uploadRes.data.name
        }

        // 处理参数中的文件上传
        const paramValues = { ...this.flowParamValues }
        // TODO: 如果有文件类型的参数，需要先上传文件

        const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1

        // 收集所有审批节点的配置信息
        const nodeConfigsData = []
        for (const node of this.approvalNodes) {
          const config = this.nodeConfigs[node.id] || {}
          nodeConfigsData.push({
            nodeKey: node.nodeKey,
            nodeId: node.id,
            nodeName: node.name,
            handlerType: node.handlerType,
            moduleCode: node.moduleCode || '',
            handlerId: config.nodeHandlerId ? parseInt(config.nodeHandlerId) : null,
            handlerName: config.nodeHandlerName || '',
            tenantCode: config.nodeTenantCode || null,
            sourceOrgId: config.nodeOrgId || null
          })
        }

        // 流程所属租户（仅多租户模块需要）
        const instanceTenantCode = this.selectedFlowIsMultiTenant ? this.startFlowForm.tenantCode : null

        await startFlow({
          flowCode: this.startFlowForm.flowId,
          moduleCode: this.startFlowForm.moduleCode,
          assetTypeId: this.startFlowForm.assetTypeId,
          instanceName: this.startFlowForm.instanceName,
          tenantCode: instanceTenantCode,
          attachmentUrl: attachmentUrl,
          attachmentName: attachmentName,
          params: paramValues,
          nodeConfigs: nodeConfigsData
        }, userId)

        this.$message.success('流程发起成功')
        this.paramDialogVisible = false
        this.startFlowDialogVisible = false
        this.resetStartFlowForm()
        // 刷新待办列表
        this.loadPendingList()
      } catch (error) {
        this.$message.error('发起流程失败：' + (error.message || '未知错误'))
      }
    },
    handleTask(row) {
      this.$router.push({
        path: '/flow/instance/detail',
        query: { instanceId: row.instanceId, taskId: row.taskId }
      })
    },
    formatDate(dateStr) {
      if (!dateStr) return '-'
      const date = new Date(dateStr)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.flow-pending-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.page-header h3 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.clickable-row {
  cursor: pointer;
}

.param-form-content {
  max-height: 400px;
  overflow-y: auto;
}

.node-config-list {
  max-height: 350px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background: #fafafa;
}

.node-config-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
}

.node-config-item:last-child {
  border-bottom: none;
}

.node-config-item-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.node-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.node-config-item-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.config-status {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.config-status.configured {
  color: #67c23a;
}

.config-status.pending {
  color: #e6a23c;
}

.node-config-dialog-content {
  max-height: 400px;
  overflow-y: auto;
}

.submit-block-reason {
  margin-left: 12px;
  font-size: 12px;
  color: #e6a23c;
  vertical-align: middle;
}
</style>
