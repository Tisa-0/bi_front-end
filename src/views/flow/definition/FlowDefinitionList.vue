<template>
  <div class="flow-definition-list-container">
    <!-- 卡片容器 -->
    <div class="card-container">
      <div class="card-header">
        <span class="card-title">
          <i class="el-icon-document"></i>
          流程设计
        </span>
        <el-button type="primary" icon="el-icon-plus" @click="$router.push('/flow/design')"
          class="add-btn">新建流程</el-button>
      </div>

      <!-- 表格 -->
      <el-table :data="flowList" v-loading="tableLoading" class="modern-table" stripe>
        <el-table-column prop="flowName" label="流程名称" min-width="150"></el-table-column>
        <el-table-column prop="flowCode" label="流程编码" min-width="150">
          <template slot-scope="scope">
            <span class="flow-code">{{ scope.row.flowCode }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180">
          <template slot-scope="scope">{{ formatDate(scope.row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-edit" @click="editFlow(scope.row)">编辑</el-button>
              <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                @click="deleteFlow(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="flowList.length === 0 && !tableLoading" description="暂无流程定义"></el-empty>
    </div>
  </div>
</template>

<script>
import { listFlowDefinition, deleteFlowDefinition } from '@/api/flow'

export default {
  name: 'FlowDefinitionList',
  data() {
    return {
      flowList: [],
      tableLoading: false
    }
  },
  mounted() {
    this.loadFlowList()
  },
  methods: {
    async loadFlowList() {
      this.tableLoading = true
      try {
        const res = await listFlowDefinition()
        if (res.code === 200) {
          this.flowList = res.data || []
        }
      } catch (error) {
        this.$message.error('加载数据失败')
      } finally {
        this.tableLoading = false
      }
    },

    viewDetail(row) {
      this.$router.push({
        path: '/flow/definition/detail',
        query: { id: row.flowCode || row.id }
      })
    },

    editFlow(row) {
      this.$router.push({
        path: '/flow/design',
        query: { id: row.flowCode || row.id }
      })
    },

    deleteFlow(row) {
      this.$confirm('确定要删除该流程吗？', '提示', {
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(async () => {
        try {
          await deleteFlowDefinition(row.flowCode || row.id)
          this.$message.success('删除成功')
          this.loadFlowList()
        } catch (error) {
          this.$message.error('删除失败')
        }
      }).catch(() => { })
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
    }
  }
}
</script>

<style scoped>
.flow-definition-list-container {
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

.add-btn {
  border-radius: 6px;
  padding: 10px 20px;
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

.flow-code {
  font-family: 'Monaco', 'Consolas', monospace;
  color: #334155;
  font-size: 13px;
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

.table-actions .delete-btn:hover {
  color: #EF4444;
}
</style>
