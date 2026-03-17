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
          <el-button
            type="text"
            @click="cancelFlow"
            v-if="detail.statusName === '运行中' && isApplicant"
          >
            撤销流程
          </el-button>
          <el-button
            type="text"
            @click="terminateFlow"
            v-if="detail.statusName === '运行中' && isAdmin"
            style="color: #f56c6c;"
          >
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

      <!-- 节点可视化展示 -->
      <div class="node-visual-container">
        <div
          class="node-item"
          :class="getNodeClass(node)"
          v-for="(node, index) in detail.nodeList"
          :key="node.nodeKey"
        >
          <!-- 节点图标 -->
          <div class="node-icon">
            <i class="el-icon-s-data" v-if="node.nodeType === '审批节点'"></i>
            <i class="el-icon-bell" v-if="node.nodeType === '通知节点'"></i>
            <i class="el-icon-circle-check" v-if="node.nodeType === '开始节点'"></i>
            <i class="el-icon-circle-close" v-if="node.nodeType === '结束节点'"></i>
            <i class="el-icon-document" v-if="node.nodeType === '文本节点'"></i>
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
                <span v-if="isUrl(getCustomFieldValue(node, field.fieldName))"
                      class="value url-value"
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
          </div>

          <!-- 连线 -->
          <div class="node-line" v-if="index < detail.nodeList.length - 1">
            <i class="el-icon-arrow-right"></i>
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
  data() {
    return {
      detail: {
        flowName: '',
        instanceName: '',
        applicantName: '',
        statusName: '',
        createTime: '',
        nodeList: [],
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
          const currentUserId = this.$store.getters.userId || 1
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
          const userId = this.$store.getters.userId || 1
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
          const userId = this.$store.getters.userId || 1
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
        default: return ''
      }
    },

    getNodeClass(node) {
      return {
        'node-item': true,
        'node-pending': node.status === '待处理',
        'node-completed': node.status === '已完成',
        'node-unexecuted': node.status === '未执行'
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
        complete: '完成'
      }
      return typeMap[type] || type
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

.node-visual-container {
  display: flex;
  align-items: flex-start;
  padding: 20px;
  overflow-x: auto;
  flex-wrap: wrap;
}

.node-item {
  display: flex;
  align-items: flex-start;
  min-width: 280px;
  margin-bottom: 20px;
}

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

.node-info {
  min-width: 200px;
  padding: 10px 15px;
  background: #f5f7fa;
  border: 1px solid #ddd;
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

.node-handler, .node-action, .node-comment, .node-time, .node-status {
  font-size: 12px;
  margin-bottom: 5px;
}

.node-status {
  margin-top: 5px;
}

.node-line {
  display: flex;
  align-items: center;
  margin: 0 15px;
  color: #999;
  font-size: 20px;
}

/* 节点状态样式 */
.node-pending .node-icon {
  border-color: #e6a23c;
  color: #e6a23c;
}

.node-completed .node-icon {
  border-color: #67c23a;
  color: #67c23a;
}

.node-unexecuted .node-icon {
  border-color: #909399;
  color: #909399;
}

.log-list-card {
  margin-top: 20px;
}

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
</style>
