<template>
  <div class="flow-initiated-container">
    <!-- 卡片容器 -->
    <div class="card-container">
      <div class="card-header">
        <span class="card-title">
          <i class="el-icon-s-claim"></i>
          我的流转
        </span>
        <el-select v-model="filterModuleCode" placeholder="选择模块" clearable style="width: 150px;" @change="loadMyInitiated">
          <el-option v-for="mod in moduleList" :key="mod.moduleCode" :label="mod.moduleName" :value="mod.moduleCode"></el-option>
        </el-select>
      </div>

      <!-- 表格 -->
      <el-table :data="initiatedList" v-loading="tableLoading" class="modern-table" stripe @row-click="viewDetail"
        row-class-name="clickable-row">
        <el-table-column prop="flowName" label="流程名称" min-width="150"></el-table-column>
        <el-table-column prop="instanceName" label="实例名称" min-width="180"></el-table-column>
        <el-table-column prop="currentNodeName" label="当前节点" width="130"></el-table-column>
        <el-table-column prop="statusName" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusTagType(scope.row.statusName)" size="small">{{ scope.row.statusName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发起时间" width="180">
          <template slot-scope="scope">{{ formatDate(scope.row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-view" @click.stop="viewDetail(scope.row)">详情</el-button>
              <el-button size="mini" type="text" icon="el-icon-close" class="cancel-btn"
                @click.stop="cancelFlow(scope.row)" v-if="scope.row.statusName === '运行中'">撤销</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="initiatedList.length === 0 && !tableLoading" description="暂无发起的流程"></el-empty>
    </div>
  </div>
</template>

<script>
import { myInitiated, cancelFlow as apiCancelFlow } from '@/api/flow'
import { getModuleList } from '@/api/modules'

export default {
  name: 'FlowMyInitiated',
  data() {
    return {
      initiatedList: [],
      tableLoading: false,
      // 模块筛选
      moduleList: [],
      filterModuleCode: ''
    }
  },
  mounted() {
    this.loadModuleList()
    this.loadMyInitiated()
  },
  methods: {
    async loadModuleList() {
      try {
        const res = await getModuleList()
        this.moduleList = res.data || []
      } catch (error) {
        console.error('加载模块列表失败', error)
      }
    },
    async loadMyInitiated() {
      this.tableLoading = true
      try {
        const userId = this.$store.getters.userId || 1
        const res = await myInitiated(userId, this.filterModuleCode || null)
        if (res.code === 200) {
          this.initiatedList = res.data || []
        }
      } catch (error) {
        this.$message.error('加载数据失败')
      } finally {
        this.tableLoading = false
      }
    },

    viewDetail(row) {
      this.$router.push({
        path: '/flow/instance/detail',
        query: { instanceId: row.id }
      })
    },

    async cancelFlow(row) {
      this.$confirm('确定要撤销该流程吗？', '提示', {
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(async () => {
        try {
          const userId = this.$store.getters.userId || 1
          await apiCancelFlow(row.id, userId)
          this.$message.success('流程撤销成功')
          this.loadMyInitiated()
        } catch (error) {
          this.$message.error('撤销失败')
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
</style>
