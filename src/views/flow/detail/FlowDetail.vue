<template>
  <div class="flow-detail-container">
    <!-- 流程基本信息 -->
    <el-card class="basic-info-card">
      <div slot="header" class="card-header">
        <span>流程基本信息</span>
        <el-button type="text" @click="$router.back()">返回</el-button>
      </div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="流程名称">{{ detail.flowName }}</el-descriptions-item>
        <el-descriptions-item label="实例名称">{{ detail.instanceName }}</el-descriptions-item>
        <el-descriptions-item label="发起人">{{ detail.applicantName }}</el-descriptions-item>
        <el-descriptions-item label="流程状态">
          <el-tag :type="getStatusTagType(detail.statusName)">{{ detail.statusName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发起时间">{{ formatDate(detail.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="凭证" v-if="detail.attachmentUrl">
          <el-button type="text" icon="el-icon-download" @click="downloadAttachment">
            下载 {{ detail.attachmentName }}
          </el-button>
        </el-descriptions-item>
        <el-descriptions-item label="凭证" v-else>
          <span style="color: #999;">无</span>
        </el-descriptions-item>
        <el-descriptions-item label="额外信息" v-if="detail.extraInfo" :span="3">
          <span style="color: #409eff;">{{ detail.extraInfo }}</span>
        </el-descriptions-item>
        <!-- 流程参数展示 -->
        <template v-if="detail.flowParams && detail.flowParams.length > 0">
          <el-descriptions-item label="流程参数" :span="3">
            <el-table :data="detail.flowParams" border size="small" style="width: 100%;">
              <el-table-column prop="paramName" label="参数名称" width="200"></el-table-column>
              <el-table-column label="参数值">
                <template slot-scope="scope">
                  {{ scope.row.paramValueLabel || scope.row.paramValue }}
                </template>
              </el-table-column>
            </el-table>
          </el-descriptions-item>
        </template>
        <el-descriptions-item label="操作">
          <el-button type="text" @click="cancelFlow" v-if="detail.statusName === '运行中' && isApplicant">
            撤销流程
          </el-button>
          <el-button type="text" @click="terminateFlow" v-if="detail.statusName === '运行中' && isAdmin"
            style="color: #f56c6c;">
            终止流程
          </el-button>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 节点执行记录 -->
    <el-card class="node-list-card" style="margin-top: 20px;">
      <div slot="header" class="card-header">
        <span>流程节点执行记录</span>
      </div>

      <!-- 节点可视化展示：按层级分组渲染 -->
      <!-- 同一层级的节点渲染在同一列，层级之间用箭头连接 -->
      <div class="node-visual-container">
        <div v-if="groupedNodes.length === 0" class="no-nodes">
          <span>暂无节点记录</span>
        </div>

        <div v-for="(levelGroup, levelIndex) in groupedNodes" :key="levelGroup.level" class="level-row">
      <!-- 同一层级的节点（同一行展示并列节点） -->
          <div class="level-nodes">
            <div
              class="node-item"
              :class="getNodeClass(node)"
              v-for="node in levelGroup.nodes"
              :key="node.nodeKey"
            >
              <!-- 节点图标 -->
              <div class="node-icon">
                <i class="el-icon-s-data" v-if="node.nodeType === '审批节点'"></i>
                <i class="el-icon-circle-check" v-if="node.nodeType === '开始节点'"></i>
                <i class="el-icon-circle-close" v-if="node.nodeType === '结束节点'"></i>
                <i class="el-icon-document" v-if="node.nodeType === '文本节点'"></i>
                <i class="el-icon-bell" v-if="node.nodeType === '通知节点'"></i>
              </div>

              <!-- 节点信息 -->
              <div class="node-info">
                <div class="node-name">{{ node.nodeName }}</div>
                <div class="node-handler" v-if="node.handlerNames">
                  <span class="label">处理人：</span>
                  <span>{{ node.handlerNames }}</span>
                </div>
                <div class="node-action" v-if="node.action">
                  <span class="label">操作：</span>
                  <span>{{ node.action }}</span>
                </div>
                <div class="node-comment" v-if="node.comment">
                  <span class="label">意见/内容：</span>
                  <span>{{ node.comment }}</span>
                </div>
                <!-- 自定义字段展示 -->
                <div class="node-custom-fields" v-if="getParsedCustomFields(node).length > 0">
                  <div v-for="field in getParsedCustomFields(node)" :key="field.fieldName" class="custom-field-item">
                    <span class="label">{{ field.fieldLabel || field.fieldName }}：</span>
                    <span v-if="isUrl(getCustomFieldValue(node, field.fieldName))" class="value url-value"
                      @click="openUrl(getCustomFieldValue(node, field.fieldName))">
                      {{ getCustomFieldValue(node, field.fieldName) }}
                    </span>
                    <span v-else class="value">{{ getCustomFieldValue(node, field.fieldName) }}</span>
                  </div>
                </div>
                <div class="node-time" v-if="node.executeTime">
                  <span class="label">执行时间：</span>
                  <span>{{ formatDate(node.executeTime) }}</span>
                </div>
                <div class="node-status">
                  <span class="label">状态：</span>
                  <el-tag :type="getNodeStatusTagType(node.status)" size="small">{{ node.status }}</el-tag>
                </div>
                <!-- 【新增】显示外部模块执行日志 -->
                <div class="node-execute-log" v-if="node.executeLog">
                  <span class="label">执行日志：</span>
                  <el-tooltip effect="dark" placement="top" :open-delay="300">
                    <div slot="content" class="log-tooltip-content">
                      <div v-for="(log, index) in parseExecuteLog(node.executeLog)" :key="index" class="log-item">
                        <span class="log-time">[{{ log.time }}]</span>
                        <span class="log-text">{{ log.content }}</span>
                      </div>
                    </div>
                    <el-button type="text" size="mini" class="log-btn">
                      <i class="el-icon-document"></i> 查看日志 ({{ getLogCount(node.executeLog) }}条)
                    </el-button>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </div>

          <!-- 层级之间的箭头连接线 -->
          <div class="level-connector" v-if="levelIndex < groupedNodes.length - 1">
            <div class="connector-line"></div>
            <i class="el-icon-arrow-down connector-arrow"></i>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 操作日志 -->
    <el-card class="log-list-card" style="margin-top: 20px;">
      <div slot="header" class="card-header">
        <span>流程操作日志</span>
      </div>
      <el-table :data="detail.logList" border>
        <el-table-column prop="operationTime" label="操作时间" width="180">
          <template slot-scope="scope">{{ formatDate(scope.row.operationTime) }}</template>
        </el-table-column>
        <el-table-column prop="operatorName" label="操作人" width="150">
          <template slot-scope="scope">{{ scope.row.operatorName || '系统自动' }}</template>
        </el-table-column>
        <el-table-column prop="operationType" label="操作类型" width="100">
          <template slot-scope="scope">
            <el-tag size="small">{{ getOperationTypeName(scope.row.operationType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operationContent" label="操作内容"></el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import { getFlowDetail, cancelFlow as apiCancelFlow, terminateFlow as apiTerminateFlow } from '@/api/flow'

export default {
  name: 'FlowDetail',
  computed: {
    // 按层级分组节点：level 相同的节点分到同一组
    groupedNodes() {
      const map = new Map()
      for (const node of (this.detail.nodeList || [])) {
        const level = node.level ?? 0
        if (!map.has(level)) {
          map.set(level, { level, nodes: [] })
        }
        map.get(level).nodes.push(node)
      }
      // 按 level 从小到大排序
      return Array.from(map.values()).sort((a, b) => a.level - b.level)
    }
  },
  data() {
    return {
      detail: {
        flowName: '',
        instanceName: '',
        applicantName: '',
        statusName: '',
        createTime: '',
        nodeList: [],
        lineList: [],
        logList: [],
        attachmentUrl: '',
        attachmentName: '',
        extraInfo: '',
        flowParams: []
      },
      instanceId: this.$route.query.instanceId,
      isApplicant: false,
      isAdmin: false
    }
  },
  mounted() {
    this.loadFlowDetail()
  },
  methods: {
    async loadFlowDetail() {
      try {
        const res = await getFlowDetail(this.instanceId)
        if (res.code === 200) {
          this.detail = res.data
          // 判断是否是发起人
          const currentUserId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
          this.isApplicant = currentUserId === this.detail.applicantId
          // 简单判断是否为管理员（实际应根据角色判断）
          this.isAdmin = true // 可根据实际需求修改
        }
      } catch (error) {
        this.$message.error('加载流程详情失败')
      }
    },

    async cancelFlow() {
      this.$confirm('确定要撤销该流程吗？', '提示', {
        type: 'warning'
      }).then(async () => {
        try {
          const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
          await apiCancelFlow(this.instanceId, userId)
          this.$message.success('流程撤销成功')
          this.$router.push('/flow/instance/myInitiated')
        } catch (error) {
          this.$message.error('撤销失败')
        }
      }).catch(() => {
        this.$message.info('已取消操作')
      })
    },

    async terminateFlow() {
      this.$confirm('确定要终止该流程吗？', '提示', {
        type: 'warning'
      }).then(async () => {
        try {
          const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
          await apiTerminateFlow(this.instanceId, userId)
          this.$message.success('流程终止成功')
          this.loadFlowDetail()
        } catch (error) {
          this.$message.error('终止失败')
        }
      }).catch(() => {
        this.$message.info('已取消操作')
      })
    },

    // 下载凭证附件
    downloadAttachment() {
      if (!this.detail.attachmentUrl) {
        this.$message.warning('凭证文件不存在')
        return
      }
      // 打开新窗口下载
      window.open(this.detail.attachmentUrl, '_blank')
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

    // 解析自定义字段配置
    getParsedCustomFields(node) {
      if (!node.customFields) return []
      try {
        if (typeof node.customFields === 'string') {
          return JSON.parse(node.customFields)
        }
        return node.customFields
      } catch (e) {
        return []
      }
    },

    // 获取自定义字段值
    getCustomFieldValue(node, fieldName) {
      if (!node.customFieldValues) return ''
      try {
        let values = node.customFieldValues
        if (typeof values === 'string') {
          values = JSON.parse(values)
        }
        return values[fieldName] || ''
      } catch (e) {
        return ''
      }
    },

    // 判断字符串是否为URL
    isUrl(str) {
      if (!str) return false
      return /^https?:\/\/.+/i.test(str)
    },

    // 在新窗口打开URL
    openUrl(url) {
      if (url) {
        window.open(url, '_blank')
      }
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

    getNodeStatusTagType(status) {
      switch (status) {
        case '待处理': return 'warning'
        case '已完成': return 'success'
        case '未执行': return 'info'
        case '已跳过': return 'warning'
        default: return ''
      }
    },

    getNodeClass(node) {
      return {
        'node-item': true,
        'node-pending': node.status === '待处理',
        'node-completed': node.status === '已完成',
        'node-unexecuted': node.status === '未执行',
        'node-skipped': node.status === '已跳过'
      }
    },

    getOperationTypeName(type) {
      const typeMap = {
        init: '发起',
        approve: '通过',
        reject: '驳回',
        notify: '通知',
        cancel: '撤销',
        terminate: '终止',
        complete: '完成',
        rollback: '回退',
        skip: '跳过'
      }
      return typeMap[type] || type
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
    },

    // 【新增】获取执行日志条数
    getLogCount(logJson) {
      if (!logJson) return 0
      try {
        const logs = typeof logJson === 'string' ? JSON.parse(logJson) : logJson
        return Array.isArray(logs) ? logs.length : 0
      } catch (e) {
        return 0
      }
    }
  }
}
</script>

<style scoped>
.flow-detail-container {
  padding: 20px;
}

.basic-info-card {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.node-list-card {
  margin-top: 20px;
}

/* ==================== 节点可视化（层级分组） ==================== */
.node-visual-container {
  padding: 20px;
  overflow-x: auto;
}

/* 无节点时 */
.no-nodes {
  text-align: center;
  color: #999;
  padding: 30px;
}

/* 每一层级（一个步骤） */
.level-row {
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 同一层级的节点（竖向展示） */
.level-nodes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
}

/* 单个节点 */
.node-item {
  display: flex;
  align-items: flex-start;
  min-width: 280px;
  max-width: 320px;
  position: relative;
}

/* 节点图标 */
.node-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #666;
  flex-shrink: 0;
}

/* 节点信息卡片 */
.node-info {
  flex: 1;
  min-width: 220px;
  padding: 10px 15px;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  margin-left: 10px;
}

.node-info .label {
  color: #999;
  margin-right: 5px;
  font-size: 12px;
}

.node-name {
  font-weight: bold;
  margin-bottom: 8px;
  font-size: 14px;
}

.node-handler,
.node-action,
.node-comment,
.node-time,
.node-status {
  font-size: 12px;
  margin-bottom: 5px;
}

.node-status {
  margin-top: 5px;
}

/* 节点状态样式 */
.node-pending .node-icon {
  border-color: #e6a23c;
  color: #e6a23c;
}

.node-pending .node-info {
  border-color: #f5d5a0;
  background: #fffdf5;
}

.node-completed .node-icon {
  border-color: #67c23a;
  color: #67c23a;
}

.node-completed .node-info {
  border-color: #b3e09a;
  background: #f5fdf5;
}

.node-unexecuted .node-icon {
  border-color: #909399;
  color: #909399;
}

.node-unexecuted .node-info {
  border-color: #d3d3d3;
  background: #f8f8f8;
}

/* 已跳过节点样式 */
.node-skipped .node-icon {
  border-color: #909399;
  color: #909399;
}

.node-skipped .node-info {
  border-color: #d3d3d3;
  background: #f8f8f8;
}

/* 层级之间的连接线 */
.level-connector {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 10px 0;
  height: 40px;
}

.line-relation-container {
  margin-top: 20px;
  padding: 12px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  background: #fafbfc;
}

.line-relation-title {
  font-size: 13px;
  color: #606266;
  font-weight: 600;
  margin-bottom: 10px;
}

.line-relation-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
}

.line-relation-item {
  display: inline-flex;
  align-items: center;
  font-size: 12px;
  color: #606266;
}

.line-node {
  padding: 2px 8px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 999px;
}

.line-arrow {
  margin: 0 6px;
  color: #909399;
}

.connector-line {
  width: 2px;
  flex: 1;
  background: #c0c4cc;
  min-height: 20px;
}

.connector-arrow {
  color: #c0c4cc;
  font-size: 18px;
  line-height: 1;
}

/* 旧样式兼容（废弃） */
.node-custom-fields {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #eee;
}

.custom-field-item {
  font-size: 12px;
  margin-bottom: 4px;
}

.custom-field-item .label {
  color: #999;
}

.custom-field-item .value {
  color: #409eff;
}

.custom-field-item .value.url-value {
  cursor: pointer;
  text-decoration: underline;
}

.custom-field-item .value.url-value:hover {
  color: #66b1ff;
}

/* 执行日志按钮样式 */
.log-btn {
  padding: 2px 4px;
  font-size: 12px;
}

.log-btn:hover {
  color: #3672E0;
}

/* 执行日志 tooltip 样式 */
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
