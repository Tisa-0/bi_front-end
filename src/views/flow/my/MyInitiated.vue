<template>
  <div class="flow-initiated-container">
    <!-- 卡片容器 -->
    <div class="card-container">
      <div class="card-header">
        <span class="card-title">
          <i class="el-icon-s-claim"></i>
          我的流转
        </span>
        <div class="filter-controls">
          <el-select v-model="filterModuleCode" placeholder="选择模块" clearable style="width: 150px; margin-right: 10px;"
            @change="handleModuleChange">
            <el-option v-for="mod in moduleList" :key="mod.code || mod.moduleCode" :label="mod.label || mod.moduleName" :value="mod.code || mod.moduleCode"></el-option>
          </el-select>
          <el-select v-model="filterTypeCode" placeholder="选择资产类型" clearable style="width: 150px; margin-right: 10px;"
            :loading="assetTypeLoading" @change="handleAssetTypeChange">
            <el-option v-for="t in assetTypeList" :key="t.typeCode" :label="t.typeName" :value="t.typeCode"></el-option>
          </el-select>
          <el-select v-model="filterFlowCode" placeholder="选择流程" clearable style="width: 180px; margin-right: 10px;"
            @change="handleFlowChange">
            <el-option v-for="flow in flowList" :key="flow.id" :label="flow.flowName" :value="flow.flowCode"></el-option>
          </el-select>
          <el-select v-model="filterNodeKey" placeholder="选择审批节点" clearable style="width: 150px; margin-right: 10px;"
            :loading="flowNodeLoading" :disabled="!filterFlowId" @change="handleNodeChange">
            <el-option v-for="node in flowNodeOptions" :key="node.nodeKey" :label="node.nodeName" :value="node.nodeKey"></el-option>
          </el-select>
          <!-- 多租户模块显示租户选择器 -->
          <el-select v-model="filterTenantCode" placeholder="选择租户" clearable style="width: 150px;"
            v-if="isMultiTenantModule" @change="handleTenantChange">
            <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName" :value="tenant.tenantCode"></el-option>
          </el-select>
        </div>
      </div>

      <!-- 表格 -->
      <el-table :data="initiatedList" v-loading="tableLoading" class="modern-table" stripe @row-click="viewDetail"
        row-class-name="clickable-row">
        <el-table-column prop="flowName" label="流程名称" min-width="150"></el-table-column>
        <el-table-column prop="assetTypeName" label="资产类型" width="130"></el-table-column>
        <el-table-column prop="instanceName" label="实例名称" min-width="180"></el-table-column>
        <el-table-column prop="currentNodeName" label="当前节点" width="130"></el-table-column>
        <el-table-column prop="statusName" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusTagType(scope.row.statusName)" size="small">{{ scope.row.statusName }}</el-tag>
          </template>
        </el-table-column>
        <!-- 【新增】显示外部模块执行日志 -->
        <el-table-column prop="executeLog" label="执行日志" width="150">
          <template slot-scope="scope">
            <el-tooltip v-if="scope.row.executeLog" effect="dark" placement="top" :open-delay="300">
              <div slot="content" class="log-tooltip-content">
                <div v-for="(log, index) in parseExecuteLog(scope.row.executeLog)" :key="index" class="log-item">
                  <span class="log-time">[{{ log.time }}]</span>
                  <span class="log-text">{{ log.content }}</span>
                </div>
              </div>
              <el-button type="text" size="mini" class="log-btn">
                <i class="el-icon-document"></i> 查看日志
              </el-button>
            </el-tooltip>
            <span v-else style="color: #c0c4cc;">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发起时间" width="180">
          <template slot-scope="scope">{{ formatDate(scope.row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-view" @click.stop="viewDetail(scope.row)">详情</el-button>
              <el-button size="mini" type="text" icon="el-icon-bell" class="notify-btn"
                @click.stop="handleNotify(scope.row)" v-if="scope.row.statusName === '运行中' && scope.row.enableNotify === '1'">通知</el-button>
              <el-button size="mini" type="text" icon="el-icon-close" class="cancel-btn"
                @click.stop="cancelFlow(scope.row)" v-if="scope.row.canCancel">撤销</el-button>
            </div>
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

      <el-empty v-if="initiatedList.length === 0 && !tableLoading" description="暂无发起的流程"></el-empty>
    </div>
  </div>
</template>

<script>
import { queryFlow, cancelFlow as apiCancelFlow, listFlowDefinition, getFlowDefinitionDetail, triggerNotify } from '@/api/flow'
import { getModuleList, getAssetTypeList } from '@/api/modules'
import { getTenantList } from '@/api/tenant'

export default {
  name: 'FlowMyInitiated',
  data() {
    return {
      initiatedList: [],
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
      filterTenantCode: ''
    }
  },
  computed: {
    // 判断当前选择的模块是否是多租户模块
    isMultiTenantModule() {
      const currentModule = this.moduleList.find(m => (m.code || m.moduleCode) === this.filterModuleCode)
      return currentModule && currentModule.multiTenant === 1
    }
  },
  mounted() {
    this.loadModuleList()
    this.loadFlowList()
    this.loadTenantList()
    this.loadMyInitiated()
  },
  methods: {
    // 加载流程列表
    async loadFlowList() {
      try {
        const res = await listFlowDefinition()
        this.flowList = res.data || []
      } catch (error) {
        console.error('加载流程列表失败', error)
        this.flowList = []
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
    // 模块选择变化时
    handleModuleChange() {
      // 重置流程、节点、租户和资产类型筛选
      this.filterFlowCode = ''
      this.filterFlowId = null
      this.filterTenantCode = null
      this.filterTenantCode = ''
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
      // 重新加载
      this.pagination.pageNum = 1
      this.loadMyInitiated()
    },

    // 流程选择变化时
    handleFlowChange() {
      // 重置节点筛选
      this.filterNodeKey = ''
      this.flowNodeOptions = []
      // filterFlowCode 变化后，同步 filterFlowId（用于加载节点详情）
      if (this.filterFlowCode) {
        const selectedFlow = this.flowList.find(f => f.flowCode === this.filterFlowCode)
        this.filterFlowId = selectedFlow ? selectedFlow.id : null
        if (this.filterFlowId) {
          this.loadFlowNodeOptions(this.filterFlowId)
        }
      } else {
        this.filterFlowId = null
      }
      this.loadMyInitiated()
    },

    // 资产类型选择变化
    handleAssetTypeChange() {
      this.pagination.pageNum = 1
      this.loadMyInitiated()
    },
    // 审批节点选择变化
    handleNodeChange() {
      this.pagination.pageNum = 1
      this.loadMyInitiated()
    },
    // 租户选择变化
    handleTenantChange() {
      this.pagination.pageNum = 1
      this.loadMyInitiated()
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
      this.loadMyInitiated()
    },
    // 当前页变化
    handleCurrentChange(val) {
      this.pagination.pageNum = val
      this.loadMyInitiated()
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
    async loadMyInitiated() {
      this.tableLoading = true
      try {
        const res = await queryFlow('myInitiated', {
          userId: this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1,
          moduleCode: this.filterModuleCode || null,
          tenantCode: this.filterTenantCode || null,
          flowCode: this.filterFlowCode || null,
          typeCode: this.filterTypeCode || null,
          nodeKey: this.filterNodeKey || null,
          pageNum: this.pagination.pageNum,
          pageSize: this.pagination.pageSize
        })
        if (res.code === 200) {
          this.initiatedList = res.data?.records || []
          this.total = res.data?.total || 0
        }
      } catch (error) {
        this.$message.error('加载数据失败')
        this.initiatedList = []
        this.total = 0
      } finally {
        this.tableLoading = false
      }
    },

    viewDetail(row) {
      this.$router.push({
        path: '/flow/instance/detail',
        query: { instanceId: row.instanceId }
      })
    },

    async cancelFlow(row) {
      this.$confirm('确定要撤销该流程吗？', '提示', {
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(async () => {
        try {
          const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
          await apiCancelFlow(row.instanceId, userId)
          this.$message.success('流程撤销成功')
          this.loadMyInitiated()
        } catch (error) {
          this.$message.error('撤销失败')
        }
      }).catch(() => {
        this.$message.info('已取消操作')
      })
    },

    // 主动触发通知
    async handleNotify(row) {
      this.$confirm(`确定要向当前节点「${row.currentNodeName}」的审批人发送通知吗？`, '通知确认', {
        type: 'info',
        customClass: 'modern-confirm',
        confirmButtonText: '确认发送',
        cancelButtonText: '取消'
      }).then(async () => {
        try {
          const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
          const res = await triggerNotify(row.instanceId, userId)
          if (res.code === 200) {
            this.$message.success(res.data || '通知发送成功')
          } else {
            this.$message.warning(res.data || res.msg || '通知发送失败')
          }
        } catch (error) {
          this.$message.error('通知发送失败')
        }
      }).catch(() => {
        this.$message.info('已取消操作')
      })
    },

    formatDate(time) {
      if (!time) return ''
      const date = new Date(time)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    },

    getStatusTagType(status) {
      switch (status) {
        case '运行中': return 'warning'
        case '已完成': return 'success'
        case '已驳回': return 'danger'
        case '已撤销': return 'info'
        case '已终止': return 'danger'
        default: return ''
      }
    },

    // 【新增】解析执行日志为数组
    parseExecuteLog(logJson) {
      if (!logJson) return []
      try {
        const logs = typeof logJson === 'string' ? JSON.parse(logJson) : logJson
        return Array.isArray(logs) ? logs : []
      } catch (e) {
        return []
      }
    }
  }
}
</script>

<style scoped>
.flow-initiated-container {
  min-height: 100%;
}

/* 卡片容器 */
.card-container {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.04);
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #F1F5F9;
  flex-wrap: wrap;
  gap: 10px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-title i {
  color: #3672E0;
}

.filter-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

/* 表格样式 */
.modern-table {
  width: 100%;
}

::v-deep .modern-table .el-table__header th {
  background: #F8F9FA !important;
  color: #64748B;
  font-weight: 600;
}

::v-deep .modern-table .el-table__row {
  height: 52px;
}

::v-deep .modern-table .el-table__row:hover>td {
  background: #F9FAFB !important;
}

::v-deep .modern-table .el-table__row--striped>td {
  background: #FAFBFC !important;
}

.clickable-row {
  cursor: pointer;
}

/* 操作按钮 */
.table-actions .el-button {
  padding: 4px 8px;
  font-size: 12px;
}

.table-actions .el-button--text {
  color: #64748B;
}

.table-actions .el-button--text:hover {
  color: #3672E0;
}

.table-actions .cancel-btn:hover {
  color: #EF4444;
}

/* 通知按钮样式 */
.table-actions .notify-btn:hover {
  color: #3672E0;
}

/* 【新增】执行日志 tooltip 样式 */
::v-deep .log-tooltip-content {
  max-width: 400px;
  max-height: 300px;
  overflow-y: auto;
}

::v-deep .log-tooltip-content .log-item {
  margin-bottom: 8px;
  line-height: 1.5;
  word-break: break-all;
}

::v-deep .log-tooltip-content .log-item:last-child {
  margin-bottom: 0;
}

::v-deep .log-tooltip-content .log-time {
  color: #909399;
  font-size: 12px;
  margin-right: 6px;
}

::v-deep .log-tooltip-content .log-text {
  color: #606266;
  font-size: 13px;
}
</style>
