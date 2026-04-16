<template>
  <div class="flow-design-container">
    <!-- 顶部操作栏 -->
    <div class="flow-header">
      <el-input v-model="flowName" placeholder="请输入流程名称" style="width: 200px;"></el-input>
      <el-input v-if="!currentFlowCode" v-model="flowCode" placeholder="请输入流程编码"
        style="width: 200px; margin-left: 10px;"></el-input>
      <el-input v-else v-model="flowCode" placeholder="流程编码" style="width: 200px; margin-left: 10px;"></el-input>
      <el-button @click="openFlowAttrDialog" style="margin-left: 10px;" class="flow-attr-btn">
        <i class="el-icon-setting"></i> 流程属性
      </el-button>
      <el-button type="warning" @click="openParamDialog" style="margin-left: 10px;">
        <i class="el-icon-setting"></i> 流程参数
      </el-button>
      <el-button type="primary" @click="saveFlow" style="margin-left: 10px;">保存流程</el-button>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <div class="flow-main">
      <!-- 左侧节点库 -->
      <div class="flow-node-library">
        <div class="library-title">节点类型</div>
        <div class="node-item" @mousedown="startDrag('start', '开始节点')">
          <i class="el-icon-circle-check"></i> 开始节点
        </div>
        <div class="node-item" @mousedown="startDrag('approve', '审批节点')">
          <i class="el-icon-s-data"></i> 审批节点
        </div>
        <div class="node-item" @mousedown="startDrag('text', '文本节点')">
          <i class="el-icon-document"></i> 文本节点
        </div>
        <div class="node-item" @mousedown="startDrag('logic_and', '逻辑与')" style="border-color: #e6a23c;">
          <i class="el-icon-more"></i> 逻辑与
        </div>
        <div class="node-item" @mousedown="startDrag('logic_or', '逻辑或')" style="border-color: #67c23a;">
          <i class="el-icon-more-outline"></i> 逻辑或
        </div>
        <div class="node-item" @mousedown="startDrag('end', '结束节点')">
          <i class="el-icon-circle-close"></i> 结束节点
        </div>
      </div>

      <!-- 中间画布 -->
      <div class="flow-canvas" ref="canvas" @drop="dropNode" @dragover="allowDrop" @click="handleCanvasClick">
        <!-- SVG连线层 -->
        <svg class="flow-lines" id="flowLines" @click="onSvgClick">
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#409eff" />
            </marker>
          </defs>
          <line v-for="line in lines" :key="line.id" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2"
            stroke="#409eff" stroke-width="2" marker-end="url(#arrowhead)" class="flow-line" :data-line-id="line.id" />
          <!-- 正在拖拽的连线 -->
          <line v-if="draggingLine" :x1="draggingLine.x1" :y1="draggingLine.y1" :x2="draggingLine.x2"
            :y2="draggingLine.y2" stroke="#409eff" stroke-width="2" stroke-dasharray="5,5" />
        </svg>
        <div v-if="nodes.length === 0" class="canvas-tip">从左侧拖拽节点到此处</div>
      </div>

      <!-- 右侧节点配置 -->
      <div class="flow-node-config">
        <div v-if="selectedNode" class="config-panel">
          <div class="config-panel-inner">
            <el-form :model="nodeForm" label-width="120px" label-position="right" size="small">
            <!-- 审批节点：双页签配置 -->
            <template v-if="nodeForm.type === 'approve'">
              <el-tabs v-model="nodeConfigTab" class="node-config-tabs">
                <el-tab-pane label="节点属性" name="node">
                  <!-- 节点名称 -->
                  <el-form-item label="节点名称">
                    <el-input v-model="nodeForm.name"></el-input>
                  </el-form-item>

                  <!-- 非开始/结束/逻辑节点：显示 nodeKey 输入框 -->
                  <el-form-item label="节点编码"
                    v-if="nodeForm.type !== 'start' && nodeForm.type !== 'end' && nodeForm.type !== 'logic_and' && nodeForm.type !== 'logic_or'">
                    <el-input v-model="nodeForm.nodeKey" placeholder="请输入唯一标识"></el-input>
                  </el-form-item>

                  <el-form-item label="节点类型">
                    <el-tag>{{ getNodeTypeName(nodeForm.type) }}</el-tag>
                  </el-form-item>

                  <!-- 审批节点：审批后调用模块 -->
                  <el-form-item label="业务执行模块">
                    <el-select v-model="nodeForm.executeModules" multiple placeholder="选择调用的模块" style="width: 100%;">
                      <el-option v-for="mod in moduleList" :key="mod.moduleCode" :label="mod.moduleName"
                        :value="mod.moduleCode"></el-option>
                    </el-select>
                    <div style="color: #909399; font-size: 12px; margin-top: 4px;">
                      审批通过后，将向这些模块发送请求，携带流程自定义参数、审批人等信息
                    </div>
                  </el-form-item>

                  <!-- 自定义字段配置 -->
                  <el-form-item label="自定义字段">
                    <div class="custom-fields-container">
                      <div v-for="(field, index) in nodeForm.customFields" :key="index" class="custom-field-item">
                        <el-input v-model="field.fieldName" placeholder="英文名称" style="width: 40%;"></el-input>
                        <el-input v-model="field.fieldLabel" placeholder="中文名称"
                          style="width: 40%; margin-left: 5px;"></el-input>
                        <el-button type="danger" icon="el-icon-delete" size="small" @click="removeCustomField(index)"
                          style="margin-left: 5px;"></el-button>
                      </div>
                      <el-button type="text" @click="addCustomField" icon="el-icon-plus"
                        size="small">添加自定义字段</el-button>
                    </div>
                  </el-form-item>
                </el-tab-pane>

                <!-- 审批属性页签 -->
                <el-tab-pane label="审批属性" name="approve">
                  <el-form-item label="审批人类型" class="handler-type-item">
                    <div class="handler-type-wrapper">
                      <div class="handler-type-grid">
                        <el-radio-group v-model="nodeForm.handlerType">
                          <div class="handler-type-option">
                            <el-radio label="role">按角色</el-radio>
                          </div>
                          <div class="handler-type-option">
                            <el-radio label="user">按用户</el-radio>
                          </div>
                          <div class="handler-type-option">
                            <el-radio label="dynamic">动态用户</el-radio>
                          </div>
                          <div class="handler-type-option">
                            <el-radio label="role_dynamic_user">角色+动态用户</el-radio>
                          </div>
                        </el-radio-group>
                      </div>
                      <div class="handler-type-tip">
                        <el-alert v-if="nodeForm.handlerType === 'dynamic'"
                          title="动态用户：发起流程时由发起人指定具体审批人，流程设计时无法确定"
                          type="info" :closable="false" :show-icon="false" class="handler-tip-alert"></el-alert>
                        <el-alert v-if="nodeForm.handlerType === 'role_dynamic_user'"
                          title="角色+动态用户：发起流程时，从所选角色的用户列表中选择具体审批人"
                          type="info" :closable="false" :show-icon="false" class="handler-tip-alert"></el-alert>
                      </div>
                    </div>
                  </el-form-item>

                  <el-form-item label="审批人模块" v-if="nodeForm.handlerType === 'role' || nodeForm.handlerType === 'role_dynamic_user'">
                    <el-select v-model="nodeForm.moduleCode" placeholder="选择模块" @change="onModuleChange"
                      style="width: 100%;">
                      <el-option v-for="mod in moduleList" :key="mod.moduleCode" :label="mod.moduleName"
                        :value="mod.moduleCode"></el-option>
                    </el-select>
                  </el-form-item>

                  <el-form-item label="审批人">
                    <el-select v-if="nodeForm.handlerType === 'role'" v-model="nodeForm.handlerIds" multiple
                      placeholder="选择角色" style="width: 100%;" @change="onHandlerIdsChange">
                      <el-option v-for="role in roleList" :key="getRoleOptionValue(role)" :label="role.roleName"
                        :value="getRoleOptionValue(role)"></el-option>
                    </el-select>
                    <el-select v-if="nodeForm.handlerType === 'role_dynamic_user'" v-model="nodeForm.handlerIds" multiple
                      placeholder="选择角色（支持多选）" style="width: 100%;" @change="onHandlerIdsChange">
                      <el-option v-for="role in roleList" :key="getRoleOptionValue(role)" :label="role.roleName"
                        :value="getRoleOptionValue(role)"></el-option>
                    </el-select>
                    <el-select v-if="nodeForm.handlerType === 'user'" v-model="nodeForm.handlerIds" multiple
                      placeholder="选择用户" style="width: 100%;">
                      <el-option v-for="user in userList" :key="getUserOptionValue(user)" :label="user.username"
                        :value="getUserOptionValue(user)"></el-option>
                    </el-select>
                  </el-form-item>

                <!-- 机构相关审批配置（当所选角色中包含 org_related=1 的角色时显示） -->
                <template v-if="nodeForm.handlerType === 'role' && nodeForm.orgRelated">
                  <el-alert title="所选角色包含机构相关角色，审批时用户必须在该机构层级之上才能审批"
                    type="warning" :closable="false" show-icon style="margin-bottom: 10px;">
                  </el-alert>
                  <div style="color: #909399; font-size: 12px; margin-bottom: 15px;">
                    发起流程时，需在"发起流程配置"弹窗中选择"发起机构"
                  </div>
                </template>
                </el-tab-pane>

                <!-- 通知属性页签 -->
                <el-tab-pane label="通知属性" name="notify">
                  <el-form-item label="是否开启通知">
                    <el-switch v-model="nodeForm.enableNotify" active-value="1" inactive-value="0"></el-switch>
                  </el-form-item>

                  <el-form-item label="通知方式" v-if="nodeForm.enableNotify === '1'">
                    <el-radio-group v-model="nodeForm.notifyType">
                      <el-radio label="畅聊">畅聊</el-radio>
                      <el-radio label="邮件">邮件</el-radio>
                      <el-radio label="知会">知会</el-radio>
                    </el-radio-group>
                  </el-form-item>

                  <el-form-item label="通知内容模板" v-if="nodeForm.enableNotify === '1'">
                    <el-input type="textarea" v-model="nodeForm.notifyContent" rows="4"
                      placeholder="请输入通知内容模板"></el-input>
                  </el-form-item>
                </el-tab-pane>
              </el-tabs>
            </template>

            <!-- 非审批节点：简单配置 -->
            <template v-else>
              <!-- 节点名称 -->
              <el-form-item label="节点名称">
                <el-input v-model="nodeForm.name"></el-input>
              </el-form-item>

              <!-- 非开始/结束/逻辑节点：显示 nodeKey 输入框 -->
              <el-form-item label="节点编码"
                v-if="nodeForm.type !== 'start' && nodeForm.type !== 'end' && nodeForm.type !== 'logic_and' && nodeForm.type !== 'logic_or'">
                <el-input v-model="nodeForm.nodeKey" placeholder="请输入唯一标识"></el-input>
              </el-form-item>

              <el-form-item label="节点类型">
                <el-tag>{{ getNodeTypeName(nodeForm.type) }}</el-tag>
              </el-form-item>

              <!-- 逻辑与/逻辑或节点：显示说明和前置节点信息 -->
              <template v-if="nodeForm.type === 'logic_and' || nodeForm.type === 'logic_or'">
                <el-alert
                  :title="nodeForm.type === 'logic_and' ? '逻辑与：当前置审批节点全部通过后，才会进入下一节点' : '逻辑或：当前置审批节点中任意一个通过后，即可进入下一节点'"
                  :type="nodeForm.type === 'logic_and' ? 'warning' : 'success'" :closable="false" show-icon
                  style="margin-bottom: 15px;">
                </el-alert>
                <el-form-item label="说明">
                  <div style="color: #909399; font-size: 12px; line-height: 1.5;">
                    <p v-if="nodeForm.type === 'logic_and'">请将需要"与"判断的审批节点连线到此节点的前置连接点（左侧），所有前置审批节点通过后自动流转。</p>
                    <p v-else>请将需要"或"判断的审批节点连线到此节点的前置连接点（左侧），任意一个前置审批节点通过后即可流转。</p>
                  </div>
                </el-form-item>
              </template>

              <!-- 文本节点：仅配置自定义字段（自动通过，用于数据提示） -->
              <template v-if="nodeForm.type === 'text'">
                <el-alert title="文本节点会在流程中自动通过，仅用于配置自定义字段进行数据提示" type="info" :closable="false"
                  style="margin-bottom: 15px;"></el-alert>
                <el-form-item label="自定义字段">
                  <div class="custom-fields-container">
                    <div v-for="(field, index) in nodeForm.customFields" :key="index" class="custom-field-item">
                      <el-input v-model="field.fieldName" placeholder="英文名称" style="width: 40%;"></el-input>
                      <el-input v-model="field.fieldLabel" placeholder="中文名称"
                        style="width: 40%; margin-left: 5px;"></el-input>
                      <el-button type="danger" icon="el-icon-delete" size="small" @click="removeCustomField(index)"
                        style="margin-left: 5px;"></el-button>
                    </div>
                    <el-button type="text" @click="addCustomField" icon="el-icon-plus" size="small">添加自定义字段</el-button>
                  </div>
                </el-form-item>
              </template>
            </template>

            <!-- 操作按钮区域 -->
            <el-form-item class="config-actions">
              <div class="action-buttons">
                <el-button type="primary" @click="saveNodeConfig" class="btn-save">
                  <i class="el-icon-check"></i> 保存配置
                </el-button>
                <el-button @click="deleteNode" type="danger" class="btn-delete">删除节点</el-button>
              </div>
              <div v-if="saveStatus" class="save-status" :class="saveStatus">
                <i v-if="saveStatus === 'success'" class="el-icon-success"></i>
                <i v-else-if="saveStatus === 'error'" class="el-icon-error"></i>
                {{ saveStatus === 'success' ? '已保存' : '保存失败' }}
              </div>
            </el-form-item>
            </el-form>
          </div>
        </div>
        <div v-else class="config-panel config-empty">
          <div class="empty-tip">请选择节点进行配置</div>
        </div>
      </div>
    </div>

    <!-- 流程属性配置弹窗 -->
    <el-dialog title="流程属性" :visible.sync="flowAttrDialogVisible" width="520px" :close-on-click-modal="false">
      <el-form :model="flowAttrForm" label-width="120px" class="flow-attr-form">
        <el-form-item label="流程所属模块">
          <el-select v-model="flowAttrForm.moduleCode" placeholder="选择所属模块" style="width: 100%;" @change="onFlowModuleChange">
            <el-option v-for="mod in moduleList" :key="mod.moduleCode" :label="mod.moduleName"
              :value="mod.moduleCode"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="流程所属资产">
          <el-select v-model="flowAttrForm.assetTypeId" placeholder="请先选择模块" style="width: 100%;" clearable :loading="assetTypeLoading">
            <el-option v-for="t in assetTypeList" :key="t.typeCode" :label="t.typeName" :value="t.typeCode"></el-option>
          </el-select>
          <div style="color: #909399; font-size: 12px; margin-top: 4px;">
            关联资源类型后可对资产进行流程审批
          </div>
        </el-form-item>
        <el-form-item label="允许主动发起">
          <el-checkbox v-model="flowAttrForm.canInitiate" :true-label="1" :false-label="0">
            允许主动发起
          </el-checkbox>
          <div style="color: #909399; font-size: 12px; margin-top: 4px;">
            关闭后，发起人无法在流程列表中主动发起此流程
          </div>
        </el-form-item>
        <el-form-item label="需要上传凭证">
          <el-checkbox v-model="flowAttrForm.needAttachment" :true-label="1" :false-label="0">
            需要上传凭证
          </el-checkbox>
          <div style="color: #909399; font-size: 12px; margin-top: 4px;">
            开启后，发起流程时必须上传附件
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="flowAttrDialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="confirmFlowAttr" class="submit-btn">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 流程参数配置弹窗 -->
    <el-dialog title="流程参数配置" :visible.sync="paramDialogVisible" width="900px" :close-on-click-modal="false">
      <div class="param-dialog-content">
        <div class="param-tip">
          <i class="el-icon-info"></i>
          流程参数用于在发起流程时让用户填写自定义信息，支持多种类型：输入框、下拉框、数字、日期、文件、文本域
        </div>

        <el-table :data="flowParams" border style="width: 100%; margin-top: 15px;" max-height="400">
          <el-table-column prop="paramName" label="参数名称" min-width="140">
            <template slot-scope="scope">
              <el-input v-model="scope.row.paramName" placeholder="参数名称" size="small"></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="paramCode" label="参数编码" min-width="140">
            <template slot-scope="scope">
              <el-input v-model="scope.row.paramCode" placeholder="英文字母" size="small"></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="paramType" label="类型" width="120">
            <template slot-scope="scope">
              <el-select v-model="scope.row.paramType" placeholder="选择类型" size="small" style="width: 100%;">
                <el-option label="输入框" value="input"></el-option>
                <el-option label="下拉框" value="select"></el-option>
                <el-option label="数字" value="number"></el-option>
                <el-option label="日期" value="date"></el-option>
                <el-option label="文件" value="file"></el-option>
                <el-option label="文本域" value="textarea"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="required" label="必填" width="70">
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.required" :true-label="1" :false-label="0"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column prop="defaultValue" label="默认值" min-width="140">
            <template slot-scope="scope">
              <el-input v-model="scope.row.defaultValue" placeholder="默认值" size="small"></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="optionJson" label="选项配置" min-width="180">
            <template slot-scope="scope">
              <el-input v-if="scope.row.paramType === 'select'" v-model="scope.row.optionJson"
                placeholder='如: [{"label":"男","value":"1"}]' size="small" type="textarea" :rows="2"></el-input>
              <span v-else class="no-options">非下拉框无需配置</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80" fixed="right">
            <template slot-scope="scope">
              <el-button type="danger" icon="el-icon-delete" size="small"
                @click="removeParam(scope.$index)"></el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-button type="text" @click="addParam" icon="el-icon-plus" style="margin-top: 10px;">
          添加参数
        </el-button>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="paramDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveParams">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { v4 as uuidv4 } from 'uuid'
import { listFlowDefinition, saveFlowDefinition, updateFlowDefinition, getFlowDefinitionDetail, getFlowTemplateParams, saveFlowTemplateParams, checkFlowCode } from '@/api/flow'
import { getUserList } from '@/api'
import { getModuleList, getRoleList, getAssetTypeList } from '@/api/modules'

export default {
  name: 'FlowDesign',
  data() {
    return {
      flowName: '',
      flowCode: '', // 流程编码（新增时可编辑，编辑时只读）
      flowModuleCode: '', // 流程所属模块
      assetTypeId: null,  // 流程所属资产类型ID
      canInitiate: 1, // 是否允许主动发起（1允许，0不需要）
      needAttachment: 0, // 是否需要上传凭证（1需要，0不需要）
      // 流程属性弹窗
      flowAttrDialogVisible: false,
      flowAttrForm: {
        moduleCode: '',
        assetTypeId: null,
        canInitiate: 1,
        needAttachment: 0
      },
      assetTypeList: [],     // 资产类型列表
      assetTypeLoading: false,
      roleList: [],
      userList: [],
      moduleList: [], // 模块列表
      selectedModule: '', // 选中的模块
      nodes: [],
      selectedNode: null,
      // 当前流程编码（编辑模式用）
      currentFlowCode: '',
      // 连线相关
      lines: [],
      draggingLine: null,
      lineStartNode: null,
      lineStartSide: 'right', // 记录连线从哪一侧开始
      // 保存状态
      saveStatus: '',
      // 流程参数相关
      paramDialogVisible: false,
      flowParams: [], // 流程参数列表
      // 节点配置表单
      nodeForm: {
        id: '',
        name: '',
        nodeKey: '',
        type: '',
        handlerType: 'role',
        handlerIds: [],
        moduleCode: '', // 所属模块
        orgRelated: false, // 机构相关（自动判断：有 org_related=1 角色时为 true）
        notifyContent: '',
        customFields: [], // 自定义字段配置
        executeModules: [], // 审批后调用的模块
        enableNotify: '0', // 是否开启通知
        notifyType: '畅聊' // 通知方式
      },
      // 节点配置页签
      nodeConfigTab: 'node'
    }
  },
  mounted() {
    this.initData()
    // 检查是否为编辑模式
    const flowCode = this.$route.query.flowCode || this.$route.query.id
    if (flowCode) {
      this.loadFlow(flowCode)
    }
  },
  methods: {
    // 加载流程数据（编辑模式）
    async loadFlow(flowCode) {
      try {
        const res = await getFlowDefinitionDetail(flowCode)
        const flow = res.data || res

        // 填充基本信息
        this.flowName = flow.flowName
        this.flowCode = flow.flowCode || ''
        this.flowModuleCode = flow.moduleCode || ''
        this.assetTypeId = flow.assetTypeId || null
        this.currentFlowCode = flow.flowCode || flowCode || ''
        this.canInitiate = flow.canInitiate !== undefined && flow.canInitiate !== null ? flow.canInitiate : 1
        this.needAttachment = flow.needAttachment !== undefined && flow.needAttachment !== null ? flow.needAttachment : 0

        // 解析节点和连线数据
        if (flow.flowJson) {
          const flowData = typeof flow.flowJson === 'string' ? JSON.parse(flow.flowJson) : flow.flowJson
          if (flowData.nodes && flowData.nodes.length > 0) {
            // 加载节点
            flowData.nodes.forEach(node => {
              const nodeStyle = {
                start: { bg: '#e6f7ff', border: '#1677ff' },
                approve: { bg: '#ffffff', border: '#333333' },
                end: { bg: '#fff1f0', border: '#ff4d4f' },
                text: { bg: '#f0f5ff', border: '#722ed1' },
                logic_and: { bg: '#fff7e6', border: '#e6a23c' },
                logic_or: { bg: '#e6fff0', border: '#67c23a' }
              }
              // 如果没有样式，使用默认样式
              const style = nodeStyle[node.type] || { bg: '#ffffff', border: '#409eff' }
              this.nodes.push(node)
              this.renderNode(node, style)
            })

            // 加载连线
            if (flowData.lines) {
              flowData.lines.forEach(line => {
                const fromNode = this.nodes.find(n => n.id === line.fromNode)
                const toNode = this.nodes.find(n => n.id === line.toNode)
                if (fromNode && toNode) {
                  // 兼容旧数据：默认从右侧连接到左侧
                  const fromSide = line.fromSide || 'right'
                  const toSide = line.toSide || 'left'
                  this.lines.push({
                    id: 'line_' + Date.now() + Math.random(),
                    fromNode: line.fromNode,
                    toNode: line.toNode,
                    fromSide: fromSide,
                    toSide: toSide,
                    x1: fromSide === 'left' ? fromNode.x : fromNode.x + 120,
                    y1: fromNode.y + 30,
                    x2: toSide === 'left' ? toNode.x : toNode.x + 120,
                    y2: toNode.y + 30
                  })
                }
              })
            }
          }
        }

        this.$message.success('流程数据加载成功')
      } catch (error) {
        console.error('加载流程数据失败', error)
        this.$message.error('加载流程数据失败')
      }
    },

    async initData() {
      try {
        // 获取模块列表
        const moduleRes = await getModuleList()
        console.log(moduleRes);

        this.moduleList = moduleRes.data || []

        // 默认选中第一个模块
        if (this.moduleList.length > 0) {
          this.selectedModule = this.moduleList[0].moduleCode
          this.flowModuleCode = this.moduleList[0].moduleCode // 流程所属模块默认值
        }

        // 获取角色列表（按模块）
        await this.loadRoleList()

        // 获取用户列表（全量）
        const userRes = await getUserList({ pageNum: 1, pageSize: 1000 })
        // 处理分页数据，获取用户数组
        this.userList = userRes.data?.records || userRes.data || []
      } catch (error) {
        console.error('初始化数据失败', error)
      }
    },

    // 按模块加载角色列表
    async loadRoleList() {
      try {
        const roleRes = await getRoleList({
          pageNum: 1,
          pageSize: 100,
          moduleCode: this.selectedModule
        })
        // 接口返回格式可能是 { data: { records: [...] } } 或 { data: [...] }
        if (roleRes.data && roleRes.data.records) {
          this.roleList = roleRes.data.records
        } else if (roleRes.data) {
          this.roleList = roleRes.data
        } else {
          this.roleList = []
        }
      } catch (error) {
        console.error('加载角色列表失败', error)
        this.roleList = []
      }
    },

    getNodeTypeName(type) {
      const typeMap = {
        start: '开始节点',
        approve: '审批节点',
        end: '结束节点',
        text: '文本节点',
        logic_and: '逻辑与',
        logic_or: '逻辑或'
      }
      return typeMap[type] || type
    },

    startDrag(type, name) {
      const nodeId = uuidv4()
      const nodeStyle = {
        start: { bg: '#e6f7ff', border: '#1677ff' },
        approve: { bg: '#ffffff', border: '#333333' },
        end: { bg: '#fff1f0', border: '#ff4d4f' },
        text: { bg: '#f0f5ff', border: '#722ed1' },
        logic_and: { bg: '#fff7e6', border: '#e6a23c' },
        logic_or: { bg: '#e6fff0', border: '#67c23a' }
      }

      // 逻辑与/逻辑或节点使用固定key；审批节点自动编号为 nodeX（X从1开始）；其余节点默认空，由用户手动填写
      const fixedNodeKeys = {
        logic_and: 'logic_and',
        logic_or: 'logic_or',
        approve: 'node' + (this.nodes.filter(n => n.type === 'approve').length + 1)
      }

      const nodeData = {
        id: nodeId,
        name: name,
        nodeKey: fixedNodeKeys[type] || '',
        type: type,
        x: 100 + this.nodes.length * 150,
        y: 200,
        handlerType: 'role',
        handlerIds: [],
        notifyContent: '',
        customFields: [],
        executeModules: [],
        enableNotify: '0',
        notifyType: '畅聊'
      }

      this.nodes.push(nodeData)
      this.renderNode(nodeData, nodeStyle[type])
      this.selectNode(nodeId)
    },

    renderNode(nodeData, style) {
      const nodeDom = document.createElement('div')
      nodeDom.id = nodeData.id
      nodeDom.className = 'flow-node'
      nodeDom.style.position = 'absolute'
      nodeDom.style.left = nodeData.x + 'px'
      nodeDom.style.top = nodeData.y + 'px'
      nodeDom.style.width = '120px'
      nodeDom.style.height = '60px'
      nodeDom.style.background = style.bg
      nodeDom.style.border = `2px solid ${style.border}`
      nodeDom.style.borderRadius = '6px'
      nodeDom.style.display = 'flex'
      nodeDom.style.alignItems = 'center'
      nodeDom.style.justifyContent = 'center'
      nodeDom.style.cursor = 'pointer'
      nodeDom.style.fontSize = '14px'
      nodeDom.style.fontWeight = '500'
      nodeDom.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'
      nodeDom.style.transition = 'all 0.2s'
      nodeDom.innerText = nodeData.name

      // 添加左侧连线按钮
      const leftLineBtn = document.createElement('div')
      leftLineBtn.className = 'line-handle line-handle-left'
      leftLineBtn.style.position = 'absolute'
      leftLineBtn.style.left = '-6px'
      leftLineBtn.style.top = '50%'
      leftLineBtn.style.transform = 'translateY(-50%)'
      leftLineBtn.style.width = '12px'
      leftLineBtn.style.height = '12px'
      leftLineBtn.style.background = '#409eff'
      leftLineBtn.style.borderRadius = '50%'
      leftLineBtn.style.cursor = 'crosshair'
      leftLineBtn.style.zIndex = '11'
      leftLineBtn.title = '拖拽创建连线'
      nodeDom.appendChild(leftLineBtn)

      // 左侧连线按钮事件
      leftLineBtn.addEventListener('mousedown', (e) => {
        e.stopPropagation()
        this.startLine(nodeData.id, e, 'left')
      })

      // 添加右侧连线按钮
      const rightLineBtn = document.createElement('div')
      rightLineBtn.className = 'line-handle'
      rightLineBtn.style.position = 'absolute'
      rightLineBtn.style.right = '-6px'
      rightLineBtn.style.top = '50%'
      rightLineBtn.style.transform = 'translateY(-50%)'
      rightLineBtn.style.width = '12px'
      rightLineBtn.style.height = '12px'
      rightLineBtn.style.background = '#409eff'
      rightLineBtn.style.borderRadius = '50%'
      rightLineBtn.style.cursor = 'crosshair'
      rightLineBtn.style.zIndex = '11'
      rightLineBtn.title = '拖拽创建连线'
      nodeDom.appendChild(rightLineBtn)

      // 右侧连线按钮事件
      rightLineBtn.addEventListener('mousedown', (e) => {
        e.stopPropagation()
        this.startLine(nodeData.id, e, 'right')
      })

      nodeDom.addEventListener('click', (e) => {
        e.stopPropagation()
        this.selectNode(nodeData.id)
      })

      // 拖拽移动
      nodeDom.onmousedown = (e) => {
        const startX = e.clientX
        const startY = e.clientY
        const nodeX = nodeData.x
        const nodeY = nodeData.y

        const onMouseMove = (ev) => {
          const dx = ev.clientX - startX
          const dy = ev.clientY - startY
          nodeData.x = nodeX + dx
          nodeData.y = nodeY + dy
          nodeDom.style.left = nodeData.x + 'px'
          nodeDom.style.top = nodeData.y + 'px'
          // 更新相关连线
          this.updateLines(nodeData.id)
        }

        const onMouseUp = () => {
          document.removeEventListener('mousemove', onMouseMove)
          document.removeEventListener('mouseup', onMouseUp)
        }

        document.addEventListener('mousemove', onMouseMove)
        document.addEventListener('mouseup', onMouseUp)
      }

      this.$refs.canvas.appendChild(nodeDom)
    },

    selectNode(nodeId) {
      this.selectedNode = nodeId
      const node = this.nodes.find(n => n.id === nodeId)
      if (node) {
        // 如果节点有模块信息，先设置模块再加载角色
        const nodeModuleCode = node.moduleCode || this.selectedModule
        // 解析自定义字段配置
        let customFields = []
        if (node.customFields) {
          if (typeof node.customFields === 'string') {
            try {
              customFields = JSON.parse(node.customFields)
            } catch (e) {
              customFields = []
            }
          } else {
            customFields = node.customFields
          }
        }
        // handlerIds 统一为数组：role 存数组，role_dynamic_user 存字符串，均归一化
        this.nodeForm = {
          id: node.id,
          name: node.name,
          nodeKey: node.nodeKey || '',
          type: node.type,
          handlerType: node.handlerType || 'role',
          handlerIds: this.normIds(node.handlerIds),
          moduleCode: nodeModuleCode,
          orgRelated: node.orgRelated || false,
          notifyContent: node.notifyContent || '',
          customFields: customFields,
          executeModules: node.executeModules || [],
          enableNotify: node.enableNotify || '0',
          notifyType: node.notifyType || '畅聊'
        }
        // 切换到节点对应的模块并加载角色
        if (nodeModuleCode !== this.selectedModule) {
          this.selectedModule = nodeModuleCode
          this.loadRoleList()
        }
      }
    },

    // 添加自定义字段
    addCustomField() {
      if (!this.nodeForm.customFields) {
        this.nodeForm.customFields = []
      }
      this.nodeForm.customFields.push({ fieldName: '', fieldLabel: '' })
    },

    // 删除自定义字段
    removeCustomField(index) {
      this.nodeForm.customFields.splice(index, 1)
    },

    // 模块切换时重新加载角色列表
    onModuleChange(moduleCode) {
      this.selectedModule = moduleCode
      this.loadRoleList()
      // 清空已选的处理人
      this.nodeForm.handlerIds = []
      // 模块切换后重新检查机构相关
      this.checkOrgRelated()
    },

    // 角色选择变化时检查是否涉及机构相关
    onHandlerIdsChange() {
      this.checkOrgRelated()
    },

    getRoleOptionValue(role) {
      const raw = role && (role.roleCode !== undefined ? role.roleCode : role.id)
      return raw === undefined || raw === null ? '' : String(raw)
    },

    getUserOptionValue(user) {
      const raw = user && (user.id !== undefined ? user.id : user.userId)
      return raw === undefined || raw === null ? '' : String(raw)
    },

    // 将 handlerIds 归一化为数组：字符串或数组均可，返回数组
    normIds(val) {
      if (!val) return []
      if (Array.isArray(val)) return val
      return String(val).split(',').filter(v => v.trim())
    },

    // 根据已选角色判断是否机构相关（任意一个角色 org_related=1 则为 true）
    checkOrgRelated() {
      const ids = this.normIds(this.nodeForm.handlerIds)
      if (this.nodeForm.handlerType !== 'role' || ids.length === 0) {
        this.nodeForm.orgRelated = false
        return
      }
      const selectedRoles = this.roleList.filter(r => ids.includes(this.getRoleOptionValue(r)))
      this.nodeForm.orgRelated = selectedRoles.some(r => r.orgRelated === true || r.orgRelated === 1)
    },

    // 获取审批人名称列表
    getHandlerNames(handlerIds, handlerType) {
      const ids = this.normIds(handlerIds)
      if (ids.length === 0) {
        return '（未指定）'
      }
      if (handlerType === 'role') {
        const names = ids.map(id => {
          const role = this.roleList.find(r => this.getRoleOptionValue(r) === id)
          return role ? role.roleName : id
        })
        return names.join('、')
      } else if (handlerType === 'user') {
        const names = ids.map(id => {
          const user = this.userList.find(u => this.getUserOptionValue(u) === id)
          return user ? user.username : id
        })
        return names.join('、')
      }
      return ids.join('、')
    },

    deselectNode() {
      this.selectedNode = null
    },

    // 处理画布点击事件
    handleCanvasClick(event) {
      // 检查是否点击了连线
      if (event.target.classList.contains('flow-line')) {
        return // 点击连线时不取消节点选中
      }
      // 否则取消选中
      this.selectedNode = null
    },

    saveNodeConfig() {
      const node = this.nodes.find(n => n.id === this.nodeForm.id)
      if (!node) return

      node.name = this.nodeForm.name
      node.nodeKey = this.nodeForm.nodeKey
      node.type = this.nodeForm.type
      node.handlerType = this.nodeForm.handlerType
      node.handlerIds = this.nodeForm.handlerIds
      node.moduleCode = this.nodeForm.moduleCode // 保存模块信息
      node.orgRelated = this.nodeForm.orgRelated // 保存机构相关标志
      node.notifyContent = this.nodeForm.notifyContent
      node.customFields = this.nodeForm.customFields // 保存自定义字段配置
      node.executeModules = this.nodeForm.executeModules // 保存审批后调用模块
      node.enableNotify = this.nodeForm.enableNotify
      node.notifyType = this.nodeForm.notifyType

      // 模拟通知效果：当开启通知时打印相关信息
      if (node.type === 'approve' && node.enableNotify === '1') {
        const handlerTypeMap = { role: '按角色', user: '按用户', dynamic: '动态用户', role_dynamic_user: '角色+动态用户' }
        const handlerNames = this.getHandlerNames(node.handlerIds, node.handlerType)
        console.log('========== 通知模拟 ==========')
        console.log('节点名称:', node.name)
        console.log('审批人类型:', handlerTypeMap[node.handlerType] || node.handlerType)
        console.log('审批人:', handlerNames)
        console.log('通知类型:', node.notifyType)
        console.log('通知内容:', node.notifyContent || '（未填写）')
        console.log('==============================')
      }

      // 更新节点显示
      const nodeDom = document.getElementById(node.id)
      if (nodeDom) {
        nodeDom.innerText = node.name
      }

      // 显示保存状态
      this.saveStatus = 'success'
      setTimeout(() => {
        this.saveStatus = ''
      }, 2000)

      this.$message.success('节点配置保存成功')
    },

    deleteNode() {
      if (!this.selectedNode) return

      // 删除节点相关的连线
      this.lines = this.lines.filter(l => l.fromNode !== this.selectedNode && l.toNode !== this.selectedNode)

      const nodeDom = document.getElementById(this.selectedNode)
      if (nodeDom) {
        nodeDom.remove()
      }

      this.nodes = this.nodes.filter(n => n.id !== this.selectedNode)
      this.selectedNode = null
      this.$message.success('节点删除成功')
    },

    // 删除连线
    deleteLine(lineId) {
      this.lines = this.lines.filter(l => l.id !== lineId)
      this.$message.success('连线已删除')
    },

    // SVG点击事件处理
    onSvgClick(event) {
      // 检查是否点击了连线
      const target = event.target
      if (target.classList.contains('flow-line')) {
        const lineId = target.getAttribute('data-line-id')
        if (lineId) {
          this.$confirm('确定要删除该连线吗？', '提示', {
            type: 'warning'
          }).then(() => {
            this.deleteLine(lineId)
          }).catch(() => { })
        }
      }
    },

    // 开始连线：可以从节点的左侧或右侧拖拽
    startLine(nodeId, event, side = 'right') {
      const node = this.nodes.find(n => n.id === nodeId)
      if (!node) return

      this.lineStartNode = nodeId
      this.lineStartSide = side // 记录从哪一侧开始连线
      const rect = event.target.getBoundingClientRect()
      const canvasRect = this.$refs.canvas.getBoundingClientRect()

      // 根据起始侧设置连线的起始位置
      if (side === 'left') {
        this.draggingLine = {
          x1: node.x, // 节点左侧
          y1: node.y + 30,
          x2: event.clientX - canvasRect.left,
          y2: event.clientY - canvasRect.top
        }
      } else {
        this.draggingLine = {
          x1: node.x + 120, // 节点右侧
          y1: node.y + 30,
          x2: event.clientX - canvasRect.left,
          y2: event.clientY - canvasRect.top
        }
      }

      // 添加全局鼠标事件
      document.addEventListener('mousemove', this.onLineDrag)
      document.addEventListener('mouseup', this.endLine)
    },

    // 连线拖拽中
    onLineDrag(event) {
      if (!this.draggingLine) return
      const canvasRect = this.$refs.canvas.getBoundingClientRect()
      this.draggingLine.x2 = event.clientX - canvasRect.left
      this.draggingLine.y2 = event.clientY - canvasRect.top
    },

    // 结束连线
    endLine(event) {
      if (!this.draggingLine || !this.lineStartNode) {
        this.cancelLine()
        return
      }

      // 检查是否释放到另一个节点上
      const canvasRect = this.$refs.canvas.getBoundingClientRect()
      const mouseX = event.clientX - canvasRect.left
      const mouseY = event.clientY - canvasRect.top

      // 找到鼠标位置下的节点（检测整个节点区域）
      const targetNode = this.nodes.find(n => {
        return n.id !== this.lineStartNode &&
          mouseX >= n.x && mouseX <= n.x + 120 &&
          mouseY >= n.y && mouseY <= n.y + 60
      })

      if (targetNode) {
        // 检查是否已存在连线
        const exists = this.lines.some(l => l.fromNode === this.lineStartNode && l.toNode === targetNode.id)
        if (!exists) {
          // 不能连线到自己
          if (this.lineStartNode !== targetNode.id) {
            const fromNode = this.nodes.find(n => n.id === this.lineStartNode)

            // 判断鼠标在目标节点的左侧还是右侧
            const relativeX = mouseX - targetNode.x
            let lineX1, lineX2

            // 根据起始侧和结束侧确定连线位置
            const fromSide = this.lineStartSide || 'right'
            let toSide = 'right'

            if (this.lineStartSide === 'left') {
              lineX1 = fromNode.x // 从左侧出发
            } else {
              lineX1 = fromNode.x + 120 // 从右侧出发
            }

            if (relativeX < 60) {
              // 鼠标在目标节点左侧，连接到左侧
              lineX2 = targetNode.x
              toSide = 'left'
            } else {
              // 鼠标在目标节点右侧，连接到右侧
              lineX2 = targetNode.x + 120
              toSide = 'right'
            }

            this.lines.push({
              id: 'line_' + Date.now(),
              fromNode: this.lineStartNode,
              toNode: targetNode.id,
              fromSide: fromSide,
              toSide: toSide,
              x1: lineX1,
              y1: fromNode.y + 30,
              x2: lineX2,
              y2: targetNode.y + 30
            })
            this.$message.success('连线成功')
          }
        }
      }

      this.cancelLine()
    },

    // 取消连线
    cancelLine() {
      this.draggingLine = null
      this.lineStartNode = null
      this.lineStartSide = 'right'
      document.removeEventListener('mousemove', this.onLineDrag)
      document.removeEventListener('mouseup', this.endLine)
    },

    // 更新连线位置（当节点移动时）
    updateLines(nodeId) {
      const node = this.nodes.find(n => n.id === nodeId)
      if (!node) return

      this.lines.forEach(line => {
        if (line.fromNode === nodeId) {
          // 根据起始侧更新位置
          line.x1 = line.fromSide === 'left' ? node.x : node.x + 120
          line.y1 = node.y + 30
        }
        if (line.toNode === nodeId) {
          // 根据结束侧更新位置
          line.x2 = line.toSide === 'left' ? node.x : node.x + 120
          line.y2 = node.y + 30
        }
      })
    },

    allowDrop(e) {
      e.preventDefault()
    },

    dropNode(e) {
      e.preventDefault()
    },

    // 打开流程属性弹窗
    openFlowAttrDialog() {
      this.flowAttrForm = {
        moduleCode: this.flowModuleCode,
        assetTypeId: this.assetTypeId,
        canInitiate: this.canInitiate,
        needAttachment: this.needAttachment
      }
      // 如果已有模块值，先加载对应资产类型列表
      if (this.flowAttrForm.moduleCode) {
        this.loadAssetTypes(this.flowAttrForm.moduleCode)
      } else {
        this.assetTypeList = []
      }
      this.flowAttrDialogVisible = true
    },

    // 模块切换时重新加载资产类型列表
    onFlowModuleChange() {
      this.flowAttrForm.assetTypeId = null
      if (this.flowAttrForm.moduleCode) {
        this.loadAssetTypes(this.flowAttrForm.moduleCode)
      } else {
        this.assetTypeList = []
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

    // 确认流程属性
    confirmFlowAttr() {
      this.flowModuleCode = this.flowAttrForm.moduleCode
      this.assetTypeId = this.flowAttrForm.assetTypeId
      this.canInitiate = this.flowAttrForm.canInitiate
      this.needAttachment = this.flowAttrForm.needAttachment
      this.flowAttrDialogVisible = false
    },

    // 打开流程参数配置弹窗
    async openParamDialog() {
      this.paramDialogVisible = true
      // 如果是编辑模式，加载已有参数
      if (this.currentFlowCode) {
        await this.loadFlowParams()
      }
    },

    // 加载流程参数
    async loadFlowParams() {
      try {
        const res = await getFlowTemplateParams(this.currentFlowCode)
        if (res.data && res.data.length > 0) {
          this.flowParams = res.data.map(p => ({
            id: p.definitionParamId || p.id,
            paramCode: p.paramCode,
            paramName: p.paramName,
            paramType: p.paramType,
            required: p.required || 0,
            defaultValue: p.defaultValue || '',
            optionJson: p.optionJson || ''
          }))
        } else {
          this.flowParams = []
        }
      } catch (error) {
        console.error('加载流程参数失败', error)
        this.flowParams = []
      }
    },

    // 添加参数
    addParam() {
      this.flowParams.push({
        paramCode: '',
        paramName: '',
        paramType: 'input',
        required: 0,
        defaultValue: '',
        optionJson: ''
      })
    },

    // 删除参数
    removeParam(index) {
      this.flowParams.splice(index, 1)
    },

    // 保存参数配置
    async saveParams() {
      // 验证参数
      for (let i = 0; i < this.flowParams.length; i++) {
        const param = this.flowParams[i]
        if (!param.paramName) {
          this.$message.error(`第${i + 1}行：请输入参数名称`)
          return
        }
        if (!param.paramCode) {
          this.$message.error(`第${i + 1}行：请输入参数编码`)
          return
        }
        // 校验参数编码格式（只能包含字母、数字、下划线）
        if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(param.paramCode)) {
          this.$message.error(`第${i + 1}行：参数编码只能包含字母、数字、下划线，且以字母开头`)
          return
        }
      }

      // 检查编码是否有重复
      const codes = this.flowParams.map(p => p.paramCode)
      const duplicateCodes = codes.filter((code, index) => codes.indexOf(code) !== index)
      if (duplicateCodes.length > 0) {
        this.$message.error(`参数编码 ${duplicateCodes[0]} 重复，请修改`)
        return
      }

      try {
        // 保存参数到后端
        if (this.currentFlowCode) {
          await saveFlowTemplateParams(this.currentFlowCode, this.flowParams)
          this.$message.success('参数配置保存成功')
        } else {
          // 新建流程时，先保存流程，再保存参数
          this.$message.info('请先保存流程，再配置参数')
        }
        this.paramDialogVisible = false
      } catch (error) {
        console.error('保存参数失败', error)
        this.$message.error('保存参数失败：' + (error.message || '未知错误'))
      }
    },

    async saveFlow() {
      if (!this.flowName) {
        this.$message.error('请输入流程名称')
        return
      }

      if (!this.flowCode || !this.flowCode.trim()) {
        this.$message.error('请输入流程编码')
        return
      }

      // 校验流程编码唯一性
      try {
        const checkRes = await checkFlowCode(this.flowCode.trim(), this.currentFlowCode || null)
        if (checkRes.data === true) {
          this.$message.error('流程编码已存在，请使用其他编码')
          return
        }
      } catch (error) {
        console.error('编码校验失败', error)
        this.$message.error('编码校验失败，请重试')
        return
      }

      // 校验节点：必须包含开始和结束节点
      const hasStart = this.nodes.some(n => n.type === 'start')
      const hasEnd = this.nodes.some(n => n.type === 'end')
      if (!hasStart || !hasEnd) {
        this.$message.error('流程必须包含开始节点和结束节点')
        return
      }

      // 校验节点：除开始和结束节点外，每个节点必须填写 node_key
      const nodeKeySet = new Set()
      for (let i = 0; i < this.nodes.length; i++) {
        const node = this.nodes[i]
        if (node.type !== 'start' && node.type !== 'end') {
          if (!node.nodeKey || !node.nodeKey.trim()) {
            this.$message.error(`节点"${node.name}"的node_key不能为空，请先在节点配置中设置`)
            // 选中有问题的节点
            this.selectNode(node.id)
            return
          }
          // 校验 node_key 唯一性
          if (nodeKeySet.has(node.nodeKey.trim())) {
            this.$message.error(`节点"${node.name}"的node_key"${node.nodeKey}"与其他节点重复，请修改`)
            this.selectNode(node.id)
            return
          }
          nodeKeySet.add(node.nodeKey.trim())
        }
      }

      // 组装流程数据
      const flowData = {
        flowName: this.flowName,
        flowCode: this.flowCode || 'FLOW_' + Date.now(), // 使用用户输入的编码或自动生成
        moduleCode: this.flowModuleCode, // 流程所属模块
        assetTypeId: this.assetTypeId, // 流程所属资产类型ID
        canInitiate: this.canInitiate,
        needAttachment: this.needAttachment,
        flowJson: JSON.stringify({
          nodes: this.nodes,
          lines: this.lines.map(l => ({
            fromNode: l.fromNode,
            toNode: l.toNode,
            fromSide: l.fromSide || 'right',
            toSide: l.toSide || 'left'
          }))
        }),
        nodes: this.nodes.map((n, index) => ({
          nodeId: n.id, // 与后端 flow_node_config.node_id 对齐，确保连线ID可正确匹配
          nodeKey: n.nodeKey || (n.type + '_' + (index + 1)), // 使用用户输入的nodeKey，没有则自动生成
          nodeName: n.name,
          nodeType: n.type,
          handlerType: n.handlerType,
          handlerIds: this.normIds(n.handlerIds).join(','),
          moduleCode: n.moduleCode || '',
          orgRelated: n.orgRelated || false,
          notifyContent: n.notifyContent || '',
          customFields: n.customFields ? JSON.stringify(n.customFields) : '',
          executeModules: (n.executeModules || []).join(','),
          enableNotify: n.enableNotify || '0',
          notifyType: n.notifyType || '畅聊'
        })),
        // 添加连线数据
        lines: this.lines.map(l => ({
          fromNode: l.fromNode,
          toNode: l.toNode,
          fromSide: l.fromSide || 'right',
          toSide: l.toSide || 'left'
        }))
      }

      try {
        let savedFlowCode = this.currentFlowCode
        if (this.currentFlowCode) {
          // 编辑模式：更新流程
          await updateFlowDefinition(flowData)
          this.$message.success('流程更新成功')
        } else {
          // 新建模式
          const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
          const res = await saveFlowDefinition(flowData, userId)
          // 获取保存后的流程编码
          savedFlowCode = (typeof res.data === 'string')
            ? res.data
            : ((res.data && res.data.flowCode) || res.flowCode || flowData.flowCode)
          this.currentFlowCode = savedFlowCode
          this.$message.success('流程保存成功')
        }

        // 保存流程参数配置
        if (this.flowParams.length > 0 && savedFlowCode) {
          try {
            await saveFlowTemplateParams(savedFlowCode, this.flowParams)
          } catch (paramError) {
            console.error('保存流程参数失败', paramError)
            // 参数保存失败不影响流程保存成功的结果
          }
        }

        this.$router.push('/flow/definition/list')
      } catch (error) {
        this.$message.error('保存失败：' + (error.message || '未知错误'))
      }
    }
  }
}
</script>

<style scoped>
.flow-design-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 60px);
}

.flow-header {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background: #fff;
  border-bottom: 1px solid #eee;
}

.flow-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.flow-node-library {
  width: 150px;
  background: #f5f7fa;
  padding: 10px;
  border-right: 1px solid #eee;
}

.library-title {
  font-weight: bold;
  margin-bottom: 10px;
  padding: 0 10px;
}

.node-item {
  height: 45px;
  line-height: 45px;
  text-align: center;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 6px;
  margin-bottom: 10px;
  cursor: move;
  font-size: 14px;
  transition: all 0.2s;
}

.node-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.flow-canvas {
  flex: 1;
  background: #fff;
  position: relative;
  overflow: auto;
  min-height: 400px;
}

.flow-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.flow-line {
  pointer-events: stroke;
  cursor: pointer;
  transition: stroke-width 0.2s, stroke 0.2s;
}

.flow-line:hover {
  stroke-width: 4;
  stroke: #f56c6c;
}

.canvas-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #999;
  font-size: 16px;
}

.flow-node {
  z-index: 10;
}

.flow-node:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2) !important;
}

.flow-node:hover .line-handle {
  transform: translateY(-50%) scale(1.2);
}

.flow-node:hover .line-handle-left {
  transform: translateY(-50%) scale(1.2);
}

.flow-node-config {
  width: 450px;
  background: #f5f7fa;
  border-left: 1px solid #eee;
  padding: 10px;
  box-sizing: border-box;
  overflow: hidden;
}

.config-panel {
  background: #fff;
  border-radius: 6px;
  padding: 15px;
  box-sizing: border-box;
  width: 100%;
}

/* ===================== 节点配置面板整体 ===================== */
.config-panel {
  width: 100%;
  box-sizing: border-box;
}

.config-panel-inner {
  max-width: 800px;
  margin: 0 auto;
  padding: 8px 4px 24px;
}

/* ===================== 表单基础样式 ===================== */
/* 表单项统一间距 */
.config-panel .el-form-item {
  margin-bottom: 20px;
}

/* 标签右对齐，固定宽度，左侧留白形成视觉对齐 */
.config-panel .el-form-item__label {
  padding: 0 12px 0 0;
  color: #606266;
  font-size: 14px;
  line-height: 36px;
  white-space: nowrap;
  text-align: right;
}

/* 内容区左移，与标签等高 */
.config-panel .el-form-item__content {
  margin-left: 120px !important;
  line-height: 36px;
  font-size: 14px;
}

/* ===================== 通用输入框/选择框 ===================== */
/* 统一高度、圆角、字体 */
.config-panel .el-input__inner,
.config-panel .el-textarea__inner,
.config-panel .el-select .el-input__inner {
  height: 40px;
  line-height: 40px;
  border-radius: 4px;
  font-size: 14px;
  color: #303133;
  border-color: #dcdfe6;
  transition: border-color 0.2s;
}

.config-panel .el-textarea__inner {
  height: auto;
  line-height: 1.6;
  padding-top: 8px;
  padding-bottom: 8px;
}

.config-panel .el-input__inner::placeholder,
.config-panel .el-textarea__inner::placeholder {
  color: #c0c4cc;
}

.config-panel .el-input__inner:hover,
.config-panel .el-select .el-input__inner:hover {
  border-color: #c0c4cc;
}

.config-panel .el-input__inner:focus,
.config-panel .el-textarea__inner:focus,
.config-panel .el-select .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.15);
}

/* 多选标签样式 */
.config-panel .el-select__tags {
  height: auto;
  max-height: 76px;
  overflow-y: auto;
  flex-wrap: wrap;
}

.config-panel .el-tag {
  height: 26px;
  line-height: 24px;
  font-size: 12px;
  border-radius: 4px;
  margin: 2px 4px 2px 0;
}

.config-panel .el-tag .el-icon-close {
  font-size: 12px;
  color: #909399;
  transition: color 0.15s;
}

.config-panel .el-tag .el-icon-close:hover {
  color: #fff;
  background-color: #f56c6c;
}

/* Switch */
.config-panel .el-switch {
  height: 36px;
  line-height: 36px;
}

/* ===================== 审批人类型单选组 ===================== */
.handler-type-item .el-form-item__content {
  line-height: 1;
}

.handler-type-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 2×2 网格布局 */
.handler-type-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.handler-type-grid .el-radio-group {
  display: contents;
}

/* 每个选项 box 样式 */
.handler-type-option {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  color: #606266;
  font-size: 13px;
  transition: all 0.2s;
  cursor: pointer;
  box-sizing: border-box;
}

.handler-type-option:hover {
  border-color: #409eff;
  color: #409eff;
}

/* 选中态：蓝色边框+浅蓝背景 */
.handler-type-option.is-checked {
  border-color: #409eff;
  background-color: #ecf5ff;
  color: #409eff;
  font-weight: 500;
}

.handler-type-option .el-radio {
  margin: 0;
}

.handler-type-option .el-radio__input {
  line-height: 1;
}

.handler-type-option .el-radio__label {
  padding-left: 4px;
  font-size: 13px;
  line-height: 1;
}

/* 选中圆点 */
.handler-type-option .el-radio__input .el-radio__inner {
  border-color: #409eff;
  background-color: #409eff;
  transition: all 0.15s;
}

/* 说明文字 */
.handler-type-tip {
  min-height: 0;
}

.handler-tip-alert {
  border: none;
  padding: 6px 10px;
  background: #f4f4f5;
  border-radius: 4px;
  border-left: 3px solid #909399;
}

.handler-tip-alert .el-alert__title {
  font-size: 12px;
  line-height: 1.5;
  color: #909399;
}

/* ===================== 节点配置页签 ===================== */
.node-config-tabs {
  margin-top: -5px;
}

.node-config-tabs .el-tabs__header {
  margin-bottom: 16px;
}

.node-config-tabs .el-tabs__content {
  overflow: visible;
}

.node-config-tabs .el-form-item {
  margin-bottom: 20px;
}

/* 节点属性/审批属性页签内容间距 */
.node-config-tabs .el-tab-pane {
  padding-top: 4px;
}

/* ===================== 自定义字段 ===================== */
.custom-fields-container {
  width: 100%;
}

.custom-field-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.custom-field-item .el-input {
  flex: 1;
}

/* ===================== 底部按钮组 ===================== */
.config-actions {
  margin-top: 32px;
  margin-bottom: 0;
  border-top: 1px solid #f0f0f0;
  padding-top: 24px;
}

.config-actions .el-form-item__content {
  margin-left: 0 !important;
  line-height: 1;
}

.action-buttons {
  display: flex;
  gap: 16px;
  align-items: center;
}

/* 统一高度和圆角 */
.btn-save,
.btn-delete {
  height: 40px;
  line-height: 40px;
  padding: 0 24px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 400;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s;
}

.btn-save {
  background-color: #409eff;
  border-color: #409eff;
  color: #fff;
}

.btn-save:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

.btn-save:active {
  background-color: #3a8ee6;
  border-color: #3a8ee6;
}

.btn-delete {
  background-color: #fff;
  border-color: #f56c6c;
  color: #f56c6c;
}

.btn-delete:hover {
  background-color: #fef0f0;
  border-color: #f78989;
  color: #f78989;
}

.btn-delete:active {
  background-color: #fde2e2;
  border-color: #e04040;
  color: #e04040;
}

.btn-save i,
.btn-delete i {
  font-size: 14px;
}

/* 保存状态提示 */
.save-status {
  margin-top: 10px;
  font-size: 12px;
  padding: 4px 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.save-status.success {
  color: #67c23a;
}

.save-status.error {
  color: #f56c6c;
}

/* ===================== 其他 ===================== */
.config-empty {
  text-align: center;
  padding: 50px 20px;
}

.empty-tip {
  color: #999;
  font-size: 14px;
}

.config-title {
  font-weight: bold;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
  color: #303133;
  font-size: 15px;
}

.no-options {
  color: #999;
  font-size: 12px;
}

/* ===================== 响应式：小屏标签上置 ===================== */
@media (max-width: 768px) {
  .config-panel-inner {
    padding: 4px 2px 20px;
  }

  /* 标签变为顶部对齐，内容全宽 */
  .config-panel .el-form-item__label {
    text-align: left;
    padding: 0 0 4px 0;
    line-height: 1.4;
    width: 100% !important;
    white-space: normal;
  }

  .config-panel .el-form-item__content {
    margin-left: 0 !important;
    line-height: 36px;
  }

  /* 2×2 网格小屏保持两列 */
  .handler-type-grid {
    grid-template-columns: 1fr 1fr;
  }

  /* 按钮保持横向排列 */
  .action-buttons {
    flex-direction: row;
  }

  .btn-save,
  .btn-delete {
    flex: 1;
    padding: 0 12px;
  }
}

/* ===================== 流程属性弹窗 ===================== */
.flow-attr-form {
  padding: 10px 0;
}

.flow-attr-btn {
  background-color: #1890ff;
  border-color: #1890ff;
  color: #ffffff;
  border-radius: 6px;
  padding: 10px 18px;
  font-weight: 400;
  transition: background-color 0.2s, border-color 0.2s, box-shadow 0.2s;
}

.flow-attr-btn:hover,
.flow-attr-btn:focus {
  background-color: #40a9ff;
  border-color: #40a9ff;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
}

.flow-attr-btn:active {
  background-color: #096dd9;
  border-color: #096dd9;
  color: #ffffff;
}

/* ===================== 流程参数弹窗 ===================== */
.param-dialog-content {
  max-height: 500px;
  overflow-y: auto;
}

.param-tip {
  padding: 10px 15px;
  background: #f0f9eb;
  color: #67c23a;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.5;
}

.param-tip i {
  margin-right: 5px;
}
</style>
