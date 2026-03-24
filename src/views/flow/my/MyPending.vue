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
        <el-select v-model="filterFlowId" placeholder="选择流程" clearable style="width: 180px; margin-right: 10px;"
          @change="loadPendingList">
          <el-option v-for="flow in flowList" :key="flow.id" :label="flow.flowName" :value="flow.id"></el-option>
        </el-select>
        <!-- 多租户模块显示租户选择器 -->
        <el-select v-model="filterTenantId" placeholder="选择租户" clearable style="width: 150px; margin-right: 10px;"
          v-if="isMultiTenantModule" @change="loadPendingList">
          <el-option v-for="tenant in tenantList" :key="tenant.id" :label="tenant.tenantName" :value="tenant.id"></el-option>
        </el-select>
        <el-button type="primary" icon="el-icon-plus" @click="openStartFlowDialog">发起流程</el-button>
      </div>
    </div>

    <el-table :data="pendingList" border style="width: 100%" @row-click="handleTask" row-class-name="clickable-row"
      :header-cell-style="{ background: '#f5f7fa' }">
      <el-table-column prop="flowName" label="流程名称" min-width="150"></el-table-column>
      <el-table-column prop="instanceName" label="实例名称" min-width="180"></el-table-column>
      <el-table-column prop="currentNodeName" label="当前节点" width="130"></el-table-column>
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
    <el-dialog title="发起流程" :visible.sync="startFlowDialogVisible" width="500px" @close="resetStartFlowForm">
      <el-form :model="startFlowForm" label-width="100px">
        <el-form-item label="选择流程" required>
          <el-select v-model="startFlowForm.flowId" placeholder="请选择流程" style="width: 100%" @change="handleFlowChange">
            <el-option v-for="flow in startableFlows" :key="flow.id" :label="flow.flowName"
              :value="flow.id"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="流程名称" required>
          <el-input v-model="startFlowForm.instanceName" placeholder="请输入实例名称"></el-input>
        </el-form-item>

        <el-form-item label="选择租户" required v-if="startFlowForm.needTenant">
          <el-select v-model="startFlowForm.tenantId" placeholder="请选择租户" style="width: 100%">
            <el-option v-for="tenant in tenantList" :key="tenant.id" :label="tenant.tenantName"
              :value="tenant.id"></el-option>
          </el-select>
        </el-form-item>

        <el-alert v-if="startFlowForm.needTenant && !startFlowForm.tenantId" title="该流程包含产品智能定制审批节点，请先选择租户"
          type="warning" :closable="false" show-icon>
        </el-alert>

        <!-- 流程参数提示 -->
        <el-alert v-if="hasRequiredParams" title="该流程包含必填参数，点击确定后需要填写"
          type="info" :closable="false" show-icon style="margin-top: 10px;">
        </el-alert>

        <!-- 上传凭证 -->
        <el-form-item label="上传凭证" required v-if="startFlowForm.needAttachment">
          <el-upload ref="upload" class="upload-demo" action="/api/upload" :auto-upload="false"
            :on-change="handleAttachmentChange" :limit="1" :accept="'.xlsx,.xls,.pdf,.wps'" :file-list="attachmentList">
            <el-button size="small" type="primary">选择文件</el-button>
            <div slot="tip" class="el-upload__tip">支持 Excel、PDF、WPS 格式，单个文件大小不超过10MB</div>
          </el-upload>
        </el-form-item>

        <!-- 动态用户处理人配置 -->
        <template v-if="dynamicHandlers.length > 0">
          <el-divider content-position="left">动态处理人配置</el-divider>
          <el-alert title="以下节点需要指定处理人，请为每个节点选择审批人"
            type="warning" :closable="false" show-icon style="margin-bottom: 15px;">
          </el-alert>
          <el-form-item v-for="handler in dynamicHandlers" :key="handler.nodeId" :label="handler.nodeName">
            <el-select v-model="handler.handlerId" placeholder="请选择处理人" style="width: 100%;"
              @change="(val) => handleDynamicHandlerChange(handler, val)">
              <el-option v-for="user in currentUserList" :key="user.id" :label="user.username"
                :value="user.id.toString()"></el-option>
            </el-select>
          </el-form-item>
        </template>

        <!-- 多租户审批节点：选择所有可审批租户（全局） -->
        <template v-if="startFlowForm.needTenant">
          <el-divider content-position="left">多租户审批节点</el-divider>
          <el-alert title="该流程包含多租户审批节点，请在以下选择可审批的租户（所选租户下拥有对应角色的用户才能审批）"
            type="warning" :closable="false" show-icon style="margin-bottom: 15px;">
          </el-alert>
          <el-form-item label="选择租户" required>
            <el-select v-model="nodeTenants" multiple placeholder="请选择可审批租户（可多选）" style="width: 100%;">
              <el-option v-for="tenant in tenantList" :key="tenant.id" :label="tenant.tenantName"
                :value="tenant.id"></el-option>
            </el-select>
          </el-form-item>
        </template>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="startFlowDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitStartFlow" :disabled="!canSubmit && !needFillParams && !hasDynamicHandlers">确定发起</el-button>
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
import { getPendingList, startFlow, listFlowDefinition, getFlowDefinitionDetail, uploadFile, getFlowTemplateParams } from '@/api/flow'
import { getTenantList } from '@/api/tenant'
import { getModuleList } from '@/api/modules'
import { getUserList } from '@/api/modules'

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
      // 流程筛选
      flowList: [],
      filterFlowId: null,
      // 租户筛选
      tenantList: [],
      filterTenantId: null,
      // 发起流程相关
      startFlowDialogVisible: false,
      startableFlows: [],
      startFlowForm: {
        flowId: null,
        instanceName: '',
        tenantId: null,
        needTenant: false,
        needAttachment: false,
        attachmentUrl: '',
        attachmentName: ''
      },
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
      // 多租户审批节点：发起流程时选择的所有可审批租户ID列表
      nodeTenants: [] // List<Long>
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
      if (!this.startFlowForm.flowId || !this.startFlowForm.instanceName) {
        return false
      }
      if (this.startFlowForm.needTenant && (!this.nodeTenants || this.nodeTenants.length === 0)) {
        return false
      }
      if (this.startFlowForm.needAttachment && !this.startFlowForm.attachmentUrl) {
        return false
      }
      // 验证动态用户处理人是否都已选择
      if (this.dynamicHandlers.length > 0) {
        const unselectedHandlers = this.dynamicHandlers.filter(h => !h.handlerId)
        if (unselectedHandlers.length > 0) {
          return false
        }
      }
      return true
    },
    // 是否存在需要填写处理人的动态用户节点
    hasDynamicHandlers() {
      return this.dynamicHandlers.length > 0
    },
    // 是否需要填写参数（有参数配置时需要打开参数弹窗）
    needFillParams() {
      return this.flowParams.length > 0
    }
  },
  mounted() {
    this.loadModuleList()
    this.loadFlowList()
    this.loadTenantList()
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
      // 重置流程和租户筛选
      this.filterFlowId = null
      this.filterTenantId = null
      // 如果切换到多租户模块，加载租户列表
      if (this.isMultiTenantModule) {
        this.loadTenantList()
      }
      // 重新加载待办列表
      this.loadPendingList()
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
        const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
        const res = await getPendingList(
          userId,
          this.filterModuleCode || null,
          this.filterTenantId || null,
          this.filterFlowId || null,
          this.pagination.pageNum,
          this.pagination.pageSize
        )
        if (res.code === 200) {
          this.pendingList = res.data?.records || res.data?.list || []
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
        instanceName: '',
        tenantId: null,
        needTenant: false,
        needAttachment: false,
        attachmentUrl: '',
        attachmentName: ''
      }
      this.attachmentList = []
      this.flowParams = []
      this.flowParamValues = {}
      this.dynamicHandlers = []
      this.flowNodes = []
      this.nodeTenants = []

      // 然后再打开弹窗并加载数据
      this.startFlowDialogVisible = true

      await this.loadStartableFlows()
      await this.loadTenantList()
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
          flow.needTenant = await this.checkFlowNeedTenant(flow.id)
        }
      } catch (error) {
        console.error('加载流程列表失败', error)
        this.startableFlows = []
      }
    },
    // 检查流程是否需要租户
    async checkFlowNeedTenant(flowId) {
      try {
        const res = await getFlowDefinitionDetail(flowId)
        const flowData = res.data || res
        if (flowData && flowData.nodes) {
          for (const node of flowData.nodes) {
            // 如果是审批节点且处理人类型为角色，且是产品智能定制模块
            if (node.nodeType === 'approve' && node.handlerType === 'role' && node.moduleCode === 'bi_wx_product') {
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
    // 选择流程后判断是否需要租户，并检测需要逐节点选择租户的审批节点
    async handleFlowChange(flowId) {
      const selectedFlow = this.startableFlows.find(f => f.id === flowId)
      this.startFlowForm.needTenant = selectedFlow ? selectedFlow.needTenant : false
      if (!this.startFlowForm.needTenant) {
        this.startFlowForm.tenantId = null
      }
      // 设置是否需要上传凭证
      this.startFlowForm.needAttachment = selectedFlow ? (selectedFlow.needAttachment === 1) : false
      if (!this.startFlowForm.needAttachment) {
        this.startFlowForm.attachmentUrl = ''
        this.startFlowForm.attachmentName = ''
        this.attachmentList = []
      }
      // 加载该流程的参数配置
      await this.loadFlowParams(flowId)
      // 加载流程节点信息并检测动态用户节点
      await this.loadFlowNodesAndDynamicHandlers(flowId)
    },

    // 加载流程节点信息（仅用于动态用户处理人）
    async loadFlowNodesAndDynamicHandlers(flowId) {
      try {
        const res = await getFlowDefinitionDetail(flowId)
        const flow = res.data || res
        this.flowNodes = []
        this.dynamicHandlers = []

        if (flow.flowJson) {
          const flowData = typeof flow.flowJson === 'string' ? JSON.parse(flow.flowJson) : flow.flowJson
          if (flowData.nodes && flowData.nodes.length > 0) {
            // 找出处理人类型为 dynamic 的节点
            const dynamicNodes = flowData.nodes.filter(node =>
              (node.type === 'approve' || node.type === 'notify') &&
              node.handlerType === 'dynamic'
            )
            console.log('Dynamic nodes found:', dynamicNodes)
            // 加载用户列表（用于选择动态处理人）
            const userRes = await getUserList({ pageNum: 1, pageSize: 1000 })
            console.log('User list response:', userRes)
            // 处理分页数据，获取用户数组
            this.currentUserList = userRes.data?.records || userRes.data || []
            console.log('Current user list:', this.currentUserList)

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
      }
    },
    // 提交发起流程
    async submitStartFlow() {
      // 检查动态用户处理人是否都已填写
      if (this.dynamicHandlers.length > 0) {
        const unselectedHandlers = this.dynamicHandlers.filter(h => !h.handlerId)
        if (unselectedHandlers.length > 0) {
          this.$message.warning('请为所有动态处理人节点选择审批人')
          return
        }
      }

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
        instanceName: '',
        tenantId: null,
        needTenant: false,
        needAttachment: false,
        attachmentUrl: '',
        attachmentName: ''
      }
      this.attachmentList = []
      this.flowParams = []
      this.flowParamValues = {}
      this.dynamicHandlers = []
      this.flowNodes = []
      this.nodeTenants = []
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
      const selectedUser = this.currentUserList.find(u => u.id.toString() === value)
      if (selectedUser) {
        handler.handlerName = selectedUser.username
      }
    },
    // 加载流程参数配置
    async loadFlowParams(flowId) {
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
        // 处理动态用户处理人数据
        const dynamicHandlerData = this.dynamicHandlers.map(h => ({
          nodeKey: h.nodeKey,
          handlerId: h.handlerId ? parseInt(h.handlerId) : null,
          handlerName: h.handlerName
        }))
        await startFlow({
          flowId: this.startFlowForm.flowId,
          instanceName: this.startFlowForm.instanceName,
          tenantId: this.startFlowForm.needTenant ? this.nodeTenants[0] : null,
          attachmentUrl: attachmentUrl,
          attachmentName: attachmentName,
          params: paramValues,
          dynamicHandlers: dynamicHandlerData,
          nodeTenants: this.startFlowForm.needTenant ? this.nodeTenants : null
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
</style>
