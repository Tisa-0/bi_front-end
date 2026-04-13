<template>
  <div class="tenant-management">
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="租户名称">
          <el-input
            v-model="searchForm.tenantName"
            placeholder="请输入租户名称"
            clearable
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="card-container">
      <div class="card-header">
        <span class="card-title">
          <i class="el-icon-office-building"></i>
          租户管理
        </span>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增租户</el-button>
      </div>

      <el-table :data="tableData" v-loading="tableLoading" class="modern-table" stripe>
        <el-table-column prop="tenantCode" label="租户编码" min-width="180"></el-table-column>
        <el-table-column prop="tenantName" label="租户名称" min-width="180"></el-table-column>
        <el-table-column prop="tenantEnableSwitch" label="启用状态" width="120">
          <template slot-scope="scope">
            <span :class="['status-tag', String(scope.row.tenantEnableSwitch) === '1' ? 'status-tag--active' : 'status-tag--inactive']">
              {{ String(scope.row.tenantEnableSwitch) === '1' ? '启用' : '禁用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180"></el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn" @click="handleDelete(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          background
        />
      </div>
    </div>

    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="500px"
      class="modern-dialog"
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <el-form :model="form" :rules="rules" ref="form" label-width="100px" class="modern-form">
        <el-form-item label="租户名称" prop="tenantName">
          <el-input v-model="form.tenantName" placeholder="请输入租户名称"></el-input>
        </el-form-item>
        <el-form-item label="租户编码" prop="tenantCode">
          <el-input
            v-model="form.tenantCode"
            placeholder="请输入租户编码"
            :disabled="dialogType === 'edit'"
          ></el-input>
        </el-form-item>
        <el-form-item label="启用状态" prop="tenantEnableSwitch">
          <el-radio-group v-model="form.tenantEnableSwitch">
            <el-radio label="1"><span class="radio-label">启用</span></el-radio>
            <el-radio label="0"><span class="radio-label">禁用</span></el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" class="cancel-btn">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading" class="submit-btn">
          {{ submitLoading ? '提交中...' : '确定' }}
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getTenantPage, saveTenant, updateTenant, deleteTenant } from '@/api/tenant'

export default {
  name: 'TenantManagement',
  data() {
    return {
      searchForm: {
        tenantName: ''
      },
      tableData: [],
      tableLoading: false,
      pageNum: 1,
      pageSize: 10,
      total: 0,
      dialogVisible: false,
      dialogType: 'add',
      dialogTitle: '新增租户',
      submitLoading: false,
      form: {
        tenantName: '',
        tenantCode: '',
        tenantEnableSwitch: '1'
      },
      rules: {
        tenantName: [
          { required: true, message: '请输入租户名称', trigger: 'blur' }
        ],
        tenantCode: [
          { required: true, message: '请输入租户编码', trigger: 'blur' }
        ],
        tenantEnableSwitch: [
          { required: true, message: '请选择启用状态', trigger: 'change' }
        ]
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.tableLoading = true
      try {
        const res = await getTenantPage({
          tenantName: this.searchForm.tenantName,
          pageNum: this.pageNum,
          pageSize: this.pageSize
        })
        this.tableData = res.data?.records || []
        this.total = res.data?.total || 0
      } catch (error) {
        console.error('加载租户数据失败:', error)
      } finally {
        this.tableLoading = false
      }
    },
    handleSearch() {
      this.pageNum = 1
      this.loadData()
    },
    handleReset() {
      this.searchForm.tenantName = ''
      this.pageNum = 1
      this.loadData()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadData()
    },
    handleAdd() {
      this.dialogType = 'add'
      this.dialogTitle = '新增租户'
      this.form = {
        tenantName: '',
        tenantCode: '',
        tenantEnableSwitch: '1'
      }
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogType = 'edit'
      this.dialogTitle = '编辑租户'
      this.form = {
        tenantName: row.tenantName,
        tenantCode: row.tenantCode,
        tenantEnableSwitch: String(row.tenantEnableSwitch ?? '1')
      }
      this.dialogVisible = true
    },
    handleDelete(row) {
      this.$confirm('确定要删除该租户吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteTenant(row.tenantCode)
          this.$message.success('删除成功')
          this.loadData()
        } catch (error) {
          console.error('删除失败:', error)
          this.$message.error(error.message || '删除失败')
        }
      }).catch(() => {})
    },
    handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return

        this.submitLoading = true
        try {
          const payload = {
            tenantName: this.form.tenantName,
            tenantCode: this.form.tenantCode,
            tenantEnableSwitch: this.form.tenantEnableSwitch
          }
          if (this.dialogType === 'add') {
            await saveTenant(payload)
            this.$message.success('新增成功')
          } else {
            await updateTenant(payload)
            this.$message.success('更新成功')
          }
          this.dialogVisible = false
          this.loadData()
        } catch (error) {
          console.error('操作失败:', error)
          this.$message.error(error.message || '操作失败')
        } finally {
          this.submitLoading = false
        }
      })
    },
    handleDialogClosed() {
      this.$refs.form.resetFields()
    }
  }
}
</script>

<style scoped>
.tenant-management {
  height: 100%;
}

.search-bar {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.search-form .el-form-item {
  margin-bottom: 0;
}

.card-container {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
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
  color: #3672e0;
}

.add-btn {
  background: #3672e0;
  border-color: #3672e0;
}

.modern-table {
  margin-top: 16px;
}

.table-actions .el-button {
  padding: 4px 8px;
}

.table-actions .delete-btn {
  color: #f56c6c;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-tag--active {
  background: #e8f5e9;
  color: #4caf50;
}

.status-tag--inactive {
  background: #ffebee;
  color: #f56c6c;
}

.radio-label {
  color: #334155;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn {
  background: #fff;
  border: 1px solid #dcdfe6;
  color: #606266;
}

.submit-btn {
  background: #3672e0;
  border-color: #3672e0;
}
</style>
