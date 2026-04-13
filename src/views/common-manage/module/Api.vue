<template>
  <div class="api-management">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="模块">
          <el-select v-model="searchForm.moduleCode" placeholder="请选择模块" @change="handleModuleChange" clearable>
            <el-option v-for="item in modules" :key="item.code" :label="item.label" :value="item.code"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="接口路径">
          <el-input v-model="searchForm.apiPath" placeholder="请输入接口路径" clearable @keyup.enter.native="handleSearch"
            class="search-input"></el-input>
        </el-form-item>
        <el-form-item label="请求方法">
          <el-select v-model="searchForm.requestMethod" placeholder="请选择" clearable class="search-select">
            <el-option label="GET" value="GET"></el-option>
            <el-option label="POST" value="POST"></el-option>
            <el-option label="PUT" value="PUT"></el-option>
            <el-option label="DELETE" value="DELETE"></el-option>
          </el-select>
        </el-form-item>
        <!-- 多租户模块专属：租户选择器 -->
        <el-form-item label="选择租户" v-if="isMultiTenantModule">
          <el-select v-model="selectedTenantCode" placeholder="请选择租户" clearable @change="handleTenantChange" :loading="tenantLoading">
            <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName" :value="tenant.tenantCode"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch" class="search-btn">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset" class="reset-btn">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 卡片容器 -->
    <div class="card-container">
      <div class="card-header">
        <span class="card-title">
          <i class="el-icon-connection"></i>
          接口管理
        </span>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增接口</el-button>
      </div>

      <!-- 表格 -->
      <el-table :data="tableData" v-loading="tableLoading" class="modern-table" stripe>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="apiPath" label="接口路径" min-width="200">
          <template slot-scope="scope">
            <span class="api-path">{{ scope.row.apiPath }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="apiDesc" label="接口描述" min-width="150"></el-table-column>
        <el-table-column prop="requestMethod" label="请求方法" width="120">
          <template slot-scope="scope">
            <span :class="['http-method', 'method-' + scope.row.requestMethod.toLowerCase()]">
              {{ scope.row.requestMethod }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" active-color="#3672E0"
              @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180"></el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                @click="handleDelete(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]" :page-size="pageSize" layout="total, sizes, prev, pager, next, jumper"
          :total="total" background>
        </el-pagination>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="550px" class="modern-dialog"
      :close-on-click-modal="false" @closed="handleDialogClosed">
      <el-form :model="form" :rules="rules" ref="form" label-width="100px" class="modern-form">
        <el-form-item label="接口路径" prop="apiPath">
          <el-input v-model="form.apiPath" placeholder="/api/xxx"></el-input>
        </el-form-item>
        <el-form-item label="接口描述" prop="apiDesc">
          <el-input v-model="form.apiDesc" placeholder="请输入接口描述"></el-input>
        </el-form-item>
        <el-form-item label="请求方法" prop="requestMethod">
          <el-select v-model="form.requestMethod" placeholder="请选择请求方法" class="full-width">
            <el-option label="GET" value="GET">
              <span class="http-method method-get">GET</span>
            </el-option>
            <el-option label="POST" value="POST">
              <span class="http-method method-post">POST</span>
            </el-option>
            <el-option label="PUT" value="PUT">
              <span class="http-method method-put">PUT</span>
            </el-option>
            <el-option label="DELETE" value="DELETE">
              <span class="http-method method-delete">DELETE</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">
              <span class="radio-label">启用</span>
            </el-radio>
            <el-radio :label="0">
              <span class="radio-label">禁用</span>
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading" class="submit-btn">
          {{ submitLoading ? '提交中...' : '确 定' }}
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getApiList, addApi, updateApi, deleteApi, getTenantList } from '@/api/modules'
export default {
  name: 'ApiManagement',
  data() {
    return {
      tableData: [],
      tableLoading: false,
      pageNum: 1,
      pageSize: 10,
      total: 0,
      searchForm: {
        apiPath: '',
        requestMethod: '',
        moduleCode: ''
      },
      dialogVisible: false,
      dialogType: 'add',
      dialogTitle: '新增接口',
      submitLoading: false,
      // 租户相关（多租户模块）
      tenantLoading: false,
      tenantList: [],
      selectedTenantCode: null,
      form: {
        id: null,
        apiPath: '',
        apiDesc: '',
        requestMethod: 'GET',
        status: 1,
        moduleCode: ''
      },
      rules: {
        apiPath: [{
          required: true,
          message: '请输入接口路径',
          trigger: 'blur'
        }, {
          validator: (rule, value, callback) => {
            if (value && !/^\//.test(value)) {
              callback(new Error('接口路径必须以/开头'))
            } else {
              callback()
            }
          },
          trigger: 'blur'
        }],
        apiDesc: [{
          required: true,
          message: '请输入接口描述',
          trigger: 'blur'
        }, {
          max: 100,
          message: '接口描述不能超过100个字符',
          trigger: 'blur'
        }],
        requestMethod: [{
          required: true,
          message: '请选择请求方法',
          trigger: 'change'
        }]
      }
    }
  },
  computed: {
    currentModule() {
      return this.$store.getters.currentModule
    },
    modules() {
      const storeModules = this.$store.getters.modules
      return (storeModules && storeModules.length > 0) ? storeModules : [
        { code: 'bi_workstation', label: 'BI工作台' },
        { code: 'B', label: '灵活查询中心' },
        { code: 'bi_wx_product', label: '产品智能定制' }
      ]
    },
    // 判断当前选择的模块是否是多租户模块
    isMultiTenantModule() {
      const currentModule = this.modules.find(m => m.code === this.searchForm.moduleCode)
      return currentModule && currentModule.multiTenant === 1
    }
  },
  mounted() {
    this.searchForm.moduleCode = this.currentModule
    this.loadData()
  },
  watch: {
    currentModule() {
      this.pageNum = 1
      this.loadData()
    },
    'searchForm.moduleCode': {
      handler(newModule) {
        // 根据模块的 multiTenant 属性判断是否需要加载租户列表
        const isMultiTenant = this.modules.find(m => m.code === newModule)?.multiTenant === 1
        if (isMultiTenant) {
          this.loadTenants()
        } else {
          this.tenantList = []
          this.selectedTenantCode = null
        }
      }
    }
  },
  methods: {
    loadData() {
      this.tableLoading = true
      const params = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        moduleCode: this.searchForm.moduleCode || this.currentModule,
        apiPath: this.searchForm.apiPath,
        requestMethod: this.searchForm.requestMethod
      }
      // 多租户模块需要添加租户ID
      if (this.isMultiTenantModule && this.selectedTenantCode) {
        params.tenantCode = this.selectedTenantCode
      }
      getApiList(params).then(res => {
        this.tableData = res.data.records || []
        this.total = res.data.total || 0
      }).finally(() => {
        this.tableLoading = false
      })
    },
    loadTenants() {
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      this.tenantLoading = true
      getTenantList({ moduleCode: moduleCode }).then(res => {
        this.tenantList = res.data || []
        if (this.tenantList.length > 0) {
          // 保持之前选择的租户，如果不存在则选择第一个
          const exists = this.tenantList.find(t => t.tenantCode === this.selectedTenantCode)
          if (!exists) {
            this.selectedTenantCode = this.tenantList[0].tenantCode
          }
        } else {
          this.selectedTenantCode = null
        }
      }).finally(() => {
        this.tenantLoading = false
      })
    },
    handleTenantChange() {
      this.pageNum = 1
      this.loadData()
    },
    handleSearch() {
      this.pageNum = 1
      this.loadData()
    },
    handleReset() {
      this.searchForm = { apiPath: '', requestMethod: '', moduleCode: this.currentModule }
      this.pageNum = 1
      this.loadData()
    },
    handleModuleChange() {
      this.selectedTenantCode = null
      this.tenantList = []
      // 如果切换到多租户模块，加载租户列表
      if (this.isMultiTenantModule) {
        this.loadTenants()
      }
      this.pageNum = 1
      this.loadData()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.loadData()
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadData()
    },
    handleAdd() {
      this.dialogType = 'add'
      this.dialogTitle = '新增接口'
      this.form = {
        id: null,
        apiPath: '',
        apiDesc: '',
        requestMethod: 'GET',
        status: 1,
        moduleCode: this.searchForm.moduleCode || this.currentModule
      }
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogType = 'edit'
      this.dialogTitle = '编辑接口'
      this.form = { ...row }
      this.dialogVisible = true
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.submitLoading = true
          this.form.moduleCode = this.currentModule
          const fn = this.dialogType === 'add' ? addApi : updateApi
          fn(this.form).then(() => {
            this.$message.success(this.dialogType === 'add' ? '新增成功' : '修改成功')
            this.dialogVisible = false
            this.loadData()
          }).finally(() => {
            this.submitLoading = false
          })
        }
      })
    },
    handleDelete(row) {
      this.$confirm('确定删除该接口吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        deleteApi(row.id).then(() => {
          this.$message.success('删除成功')
          this.loadData()
        })
      }).catch(() => { })
    },
    handleStatusChange(row) {
      this.$message.success('状态更新成功')
    },
    handleDialogClosed() {
      this.$refs.form.resetFields()
    },
    getMethodType(method) {
      const typeMap = {
        GET: 'success',
        POST: 'primary',
        PUT: 'warning',
        DELETE: 'danger'
      }
      return typeMap[method] || 'info'
    }
  }
}
</script>

<style scoped>
.api-management {
  min-height: 100%;
}

/* 搜索栏 */
.search-bar {
  margin-bottom: 20px;
}

.search-form {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.04);
}

.search-form ::v-deep .el-form-item {
  margin-bottom: 0;
}

.search-input ::v-deep .el-input__inner {
  border-radius: 6px;
  width: 200px;
}

.search-select ::v-deep .el-input__inner {
  border-radius: 6px;
  width: 120px;
}

::v-deep .search-btn {
  border-radius: 6px;
  padding: 10px 20px;
}

::v-deep .reset-btn {
  border-radius: 6px;
  padding: 10px 20px;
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

.api-path {
  font-family: 'Monaco', 'Consolas', monospace;
  color: #334155;
  font-size: 13px;
}

::v-deep .http-method {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

::v-deep .method-get {
  background: rgba(82, 185, 135, 0.1);
  color: #52B987;
}

::v-deep .method-post {
  background: rgba(54, 114, 224, 0.1);
  color: #3672E0;
}

::v-deep .method-put {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

::v-deep .method-delete {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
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

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 0;
}

::v-deep .pagination-container .el-pagination {
  font-weight: 500;
}

::v-deep .pagination-container .el-pagination.is-background .el-pager li:not(.disabled).active {
  background: #3672E0;
}

/* 弹窗样式 */
.modern-dialog ::v-deep .el-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.modern-dialog ::v-deep .el-dialog__header {
  padding: 20px 24px 16px;
  border-bottom: none;
}

.modern-dialog ::v-deep .el-dialog__title {
  color: #334155;
  font-size: 18px;
  font-weight: 600;
}

.modern-dialog ::v-deep .el-dialog__body {
  padding: 24px;
}

.modern-dialog ::v-deep .el-dialog__footer {
  padding: 16px 24px 20px;
  border-top: 1px solid #F1F5F9;
}

/* 表单样式 */
.modern-form ::v-deep .el-form-item__label {
  color: #475569;
  font-weight: 500;
}

.modern-form ::v-deep .el-input__inner,
.modern-form ::v-deep .el-textarea__inner {
  border-radius: 6px;
}

.modern-form ::v-deep .el-input__inner:focus,
.modern-form ::v-deep .el-textarea__inner:focus {
  border-color: #3672E0;
  box-shadow: 0 0 0 2px rgba(54, 114, 224, 0.1);
}

.full-width {
  width: 100%;
}

.radio-label {
  color: #475569;
}

/* 弹窗底部按钮 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn {
  border-radius: 6px;
  padding: 10px 20px;
}

.submit-btn {
  border-radius: 6px;
  padding: 10px 24px;
}
</style>
