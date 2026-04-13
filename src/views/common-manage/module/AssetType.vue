<template>
  <div class="asset-type-management">
    <div class="card-container">
      <div class="card-header">
        <div class="card-title-left">
          <span class="card-title">
            <i class="el-icon-s-grid"></i>
            资源类型
          </span>
          <el-select v-model="searchForm.moduleCode" placeholder="请选择模块" @change="handleModuleChange" clearable
            class="module-select">
            <el-option v-for="item in modules" :key="item.code" :label="item.label" :value="item.code"></el-option>
          </el-select>
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增类型</el-button>
      </div>

      <el-table :data="tableData" row-key="id" v-loading="tableLoading"
        class="modern-table">
        <el-table-column prop="typeName" label="类型名称" min-width="180"></el-table-column>
        <el-table-column prop="typeCode" label="类型编码" min-width="150"></el-table-column>
        <el-table-column prop="sort" label="排序" width="80"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" active-color="#3672E0"
              @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip></el-table-column>
        <el-table-column label="操作" width="260">
          <template slot-scope="scope">
              <div class="table-actions">
                <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">编辑</el-button>
                <el-button size="mini" type="text" icon="el-icon-s-grid" class="allocate-btn"
                  @click="handleAllocate(scope.row)">资源清单</el-button>
                <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                  @click="handleDelete(scope.row)">删除</el-button>
              </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px" class="modern-dialog"
      :close-on-click-modal="false" @closed="handleDialogClosed">
      <el-form :model="form" :rules="rules" ref="form" label-width="100px" class="modern-form">
        <el-form-item label="所属模块" prop="moduleCode">
          <el-select v-model="form.moduleCode" placeholder="请选择所属模块" style="width: 100%">
            <el-option v-for="item in modules" :key="item.code" :label="item.label" :value="item.code"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="类型名称" prop="typeName">
          <el-input v-model="form.typeName" placeholder="请输入资产类型名称" maxlength="64"></el-input>
        </el-form-item>
        <el-form-item label="类型编码" prop="typeCode">
          <el-input v-model="form.typeCode" placeholder="请输入唯一编码，程序使用" maxlength="64"
            @blur="handleCodeBlur">
            <template slot="prepend">
              <i class="el-icon-link"></i>
            </template>
          </el-input>
          <div v-if="codeChecking" class="code-check-tip">
            <i class="el-icon-loading"></i> 校验中...
          </div>
          <div v-else-if="codeExists" class="code-check-tip error">
            <i class="el-icon-error"></i> 编码已存在，请更换
          </div>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="9999"></el-input-number>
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
        <el-form-item label="备注" prop="remark">
          <el-input type="textarea" v-model="form.remark" placeholder="选填备注信息" :rows="3" maxlength="255"
            show-word-limit></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading" class="submit-btn">
          {{ submitLoading ? '提交中...' : '确 定' }}
        </el-button>
      </span>
    </el-dialog>

    <!-- 资产清单弹窗 -->
    <el-dialog title="资源清单" :visible.sync="allocateDialogVisible" width="900px" class="modern-dialog"
      :close-on-click-modal="false">
      <!-- 右上角新增按钮 -->
      <div slot="title" class="allocate-dialog-title">
        <span>资源清单</span>
        <el-button type="primary" size="small" icon="el-icon-plus" @click="openAssetDialog"
          class="dialog-add-btn">
          新增资产
        </el-button>
      </div>
      <div class="allocate-dialog-content">
        <!-- 多租户模块：显示租户切换下拉框 -->
        <div v-if="isMultiTenant" class="allocate-tenant-bar">
          <span class="tenant-label">选择租户：</span>
          <el-select v-model="allocateTenantCode" placeholder="请选择租户" clearable style="width: 300px;"
            @change="handleAllocateTenantChange" :loading="tenantLoading">
            <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName" :value="tenant.tenantCode">
            </el-option>
          </el-select>
        </div>

        <!-- 已分配资产列表 -->
        <div class="allocated-section">
          <div class="section-header">
            <span class="section-title">已分配资产</span>
            <span class="section-tip">（共 {{ allocatedTotal }} 条）</span>
          </div>
          <el-table :data="allocatedAssets" v-loading="allocatedLoading" border max-height="360"
            class="allocated-table">
            <el-table-column prop="assetName" label="资产名称" min-width="160"></el-table-column>
            <el-table-column prop="assetCode" label="资产编码" min-width="160"></el-table-column>
            <el-table-column prop="assetDesc" label="资产描述" min-width="150" show-overflow-tooltip></el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template slot-scope="scope">
                <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                  @click="handleDeleteAllocated(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination v-if="allocatedTotal > 0" :total="allocatedTotal" :page.sync="allocatePageNum"
            :limit.sync="allocatePageSize" layout="total, prev, pager, next" @current-change="loadAllocatedAssets"
            style="margin-top: 10px; text-align: right;">
          </el-pagination>
          <div v-if="!allocatedLoading && allocatedAssets.length === 0" class="empty-tip">
            暂无分配的资产，点击右上角「新增资产」添加
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 新增资产弹窗 -->
    <el-dialog title="新增资产" :visible.sync="assetDialogVisible" width="580px" class="modern-dialog"
      :close-on-click-modal="false" @closed="handleAssetDialogClosed">
      <el-form :model="allocateForm" ref="allocateForm" label-width="100px" class="modern-form">
        <el-form-item label="资产名称" prop="assetName">
          <el-input v-model="allocateForm.assetName" placeholder="请输入资产名称" maxlength="64"></el-input>
        </el-form-item>
        <el-form-item label="资产编码" prop="assetCode">
          <el-input v-model="allocateForm.assetCode" placeholder="请输入资产编码" maxlength="64"></el-input>
        </el-form-item>
        <el-form-item label="资产描述" prop="assetDesc">
          <el-input v-model="allocateForm.assetDesc" placeholder="选填，简要描述资产" maxlength="255"></el-input>
        </el-form-item>
        <el-form-item label="自定义参数" prop="customParams">
          <el-input type="textarea" v-model="allocateForm.customParams"
            placeholder='选填，JSON格式，如: {"cpu":"8核","mem":"16G"}'
            :rows="4" maxlength="2000" show-word-limit style="font-family: monospace;"></el-input>
          <div class="custom-params-tip">
            <i class="el-icon-info"></i> 请输入标准JSON字符串，用于存储资产的额外配置信息
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="assetDialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="handleAddAllocatedAsset" :loading="allocateSubmitLoading" class="submit-btn">
          {{ allocateSubmitLoading ? '添加中...' : '确 定' }}
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  getAssetTypeList,
  addAssetType,
  updateAssetType,
  deleteAssetType,
  updateAssetTypeStatus,
  checkAssetTypeCode,
  getAllocatedAssets,
  allocateAsset,
  deleteAllocatedAsset,
  checkModuleMultiTenant
} from '@/api/modules'
import { getTenantList } from '@/api/tenant'

export default {
  name: 'AssetTypeManagement',
  data() {
    const validateCode = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入类型编码'))
        return
      }
      if (!/^[a-zA-Z0-9_]+$/.test(value)) {
        callback(new Error('编码只能包含字母、数字、下划线'))
        return
      }
      if (this.codeExists) {
        callback(new Error('该编码已被占用'))
        return
      }
      callback()
    }

    return {
      tableData: [],
      tableLoading: false,
      dialogVisible: false,
      dialogType: 'add',
      dialogTitle: '新增资产类型',
      submitLoading: false,
      codeChecking: false,
      codeExists: false,
      searchForm: {
        moduleCode: ''
      },
      form: {
        id: null,
        typeName: '',
        typeCode: '',
        sort: 0,
        status: 1,
        remark: '',
        moduleCode: ''
      },
      rules: {
        moduleCode: [{
          required: true,
          message: '请选择所属模块',
          trigger: 'change'
        }],
        typeName: [{
          required: true,
          message: '请输入类型名称',
          trigger: 'blur'
        }, {
          max: 64,
          message: '类型名称不能超过64个字符',
          trigger: 'blur'
        }],
        typeCode: [{
          required: true,
          validator: validateCode,
          trigger: 'blur'
        }]
      },
      // 分配资产弹窗
      allocateDialogVisible: false,
      assetDialogVisible: false,            // 新增资产弹窗
      allocateCurrentRow: null,          // 当前操作的资产类型行
      isMultiTenant: false,               // 当前模块是否多租户
      tenantLoading: false,
      tenantList: [],
      allocateTenantCode: null,             // 分配资产时选择的租户
      allocatedAssets: [],                // 已分配资产列表
      allocatedLoading: false,
      allocatedTotal: 0,
      allocatePageNum: 1,
      allocatePageSize: 10,
      allocateSubmitLoading: false,
      allocateForm: {
        assetName: '',
        assetCode: '',
        assetDesc: '',
        customParams: ''                 // 自定义参数 JSON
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
    }
  },
  mounted() {
    this.refreshModules()
    this.searchForm.moduleCode = this.currentModule
    this.loadData()
  },
  watch: {
    currentModule(newVal) {
      this.searchForm.moduleCode = newVal
      this.loadData()
    },
    // 多租户模块：租户切换时重新加载资产列表
    allocateTenantCode() {
      if (this.allocateDialogVisible) {
        this.allocatePageNum = 1
        this.loadAllocatedAssets()
      }
    }
  },
  methods: {
    refreshModules() {
      this.$store.dispatch('updateModules')
    },
    loadData() {
      this.tableLoading = true
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      getAssetTypeList(moduleCode).then(res => {
        this.tableData = res.data || []
      }).finally(() => {
        this.tableLoading = false
      })
    },
    handleModuleChange() {
      this.loadData()
    },
    handleAdd() {
      this.dialogType = 'add'
      this.dialogTitle = '新增资产类型'
      this.form = {
        id: null,
        typeName: '',
        typeCode: '',
        sort: 0,
        status: 1,
        remark: '',
        moduleCode: this.searchForm.moduleCode || this.currentModule
      }
      this.codeExists = false
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogType = 'edit'
      this.dialogTitle = '编辑资产类型'
      this.form = {
        id: row.id,
        typeName: row.typeName,
        typeCode: row.typeCode,
        sort: row.sort,
        status: row.status,
        remark: row.remark,
        moduleCode: row.moduleCode
      }
      this.codeExists = false
      this.dialogVisible = true
    },
    handleCodeBlur() {
      if (!this.form.typeCode) return
      const excludeId = this.dialogType === 'edit' ? this.form.id : null
      this.codeChecking = true
      checkAssetTypeCode(this.form.typeCode, excludeId).then(res => {
        this.codeExists = !res.data
        if (this.codeExists) {
          this.$refs.form.validateField('typeCode')
        }
      }).finally(() => {
        this.codeChecking = false
      })
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (!valid) return
        if (this.codeExists) return

        this.submitLoading = true
        const fn = this.dialogType === 'add' ? addAssetType : updateAssetType
        fn(this.form).then(() => {
          this.$message.success(this.dialogType === 'add' ? '新增成功' : '修改成功')
          this.dialogVisible = false
          this.loadData()
        }).catch(err => {
          if (err.message) {
            this.$message.error(err.message)
          }
        }).finally(() => {
          this.submitLoading = false
        })
      })
    },
    handleDelete(row) {
      this.$confirm(`确认删除【${row.typeName}】吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        deleteAssetType(row.id).then(() => {
          this.$message.success('删除成功')
          this.loadData()
        })
      }).catch(() => { })
    },
    handleStatusChange(row) {
      updateAssetTypeStatus(row.id, row.status).then(() => {
        this.$message.success('状态更新成功')
      })
    },
    handleDialogClosed() {
      this.$refs.form.resetFields()
      this.codeExists = false
    },
    // 打开分配资产弹窗
    async handleAllocate(row) {
      this.allocateCurrentRow = row
      this.allocateDialogVisible = true
      this.allocateTenantCode = null
      this.allocatedAssets = []
      this.allocatedTotal = 0
      this.resetAllocateForm()

      // 检查当前模块是否多租户
      const moduleCode = row.moduleCode || this.searchForm.moduleCode || this.currentModule
      try {
        const res = await checkModuleMultiTenant(moduleCode)
        this.isMultiTenant = res.data === true
        if (this.isMultiTenant) {
          this.loadTenantList()
        } else {
          this.tenantList = []
          // 非多租户模块直接加载数据（watch allocateTenantCode 不会触发，因为值为 null）
          this.loadAllocatedAssets()
        }
      } catch (e) {
        console.error('检查多租户失败', e)
        this.isMultiTenant = false
        this.tenantList = []
        this.loadAllocatedAssets()
      }
    },
    // 打开新增资产弹窗
    openAssetDialog() {
      this.assetDialogVisible = true
    },
    // 新增资产弹窗关闭后重置表单
    handleAssetDialogClosed() {
      this.resetAllocateForm()
    },
    // 加载租户列表
    loadTenantList() {
      this.tenantLoading = true
      getTenantList({}).then(res => {
        this.tenantList = res.data || []
        // 多租户模块默认选中第一个租户
        if (this.tenantList.length > 0) {
          this.allocateTenantCode = this.tenantList[0].tenantCode
        }
      }).finally(() => {
        this.tenantLoading = false
      })
    },
    // 租户切换时重新加载资产列表
    handleAllocateTenantChange() {
      this.allocatePageNum = 1
      this.loadAllocatedAssets()
    },
    // 加载已分配的资产
    loadAllocatedAssets() {
      if (!this.allocateCurrentRow) return
      const moduleCode = this.allocateCurrentRow.moduleCode || this.searchForm.moduleCode || this.currentModule
      const params = {
        moduleCode,
        typeId: this.allocateCurrentRow.id,
        pageNum: this.allocatePageNum,
        pageSize: this.allocatePageSize
      }
      if (this.isMultiTenant && this.allocateTenantCode) {
        params.tenantCode = this.allocateTenantCode
      }
      this.allocatedLoading = true
      getAllocatedAssets(params).then(res => {
        this.allocatedAssets = res.data?.records || res.data || []
        this.allocatedTotal = res.data?.total || 0
      }).finally(() => {
        this.allocatedLoading = false
      })
    },
    // 重置新增资产表单
    resetAllocateForm() {
      this.allocateForm = {
        assetName: '',
        assetCode: '',
        assetDesc: '',
        customParams: ''
      }
    },
    // 新增分配资产
    handleAddAllocatedAsset() {
      if (!this.allocateForm.assetName) {
        this.$message.error('请输入资产名称')
        return
      }
      if (!this.allocateForm.assetCode) {
        this.$message.error('请输入资产编码')
        return
      }
      // 校验 customParams 为合法 JSON
      if (this.allocateForm.customParams) {
        try {
          JSON.parse(this.allocateForm.customParams)
        } catch (e) {
          this.$message.error('自定义参数格式不正确，请输入标准JSON字符串')
          return
        }
      }
      const moduleCode = this.allocateCurrentRow.moduleCode || this.searchForm.moduleCode || this.currentModule
      const data = {
        moduleCode,
        typeId: this.allocateCurrentRow.id,
        assetName: this.allocateForm.assetName,
        assetCode: this.allocateForm.assetCode,
        assetDesc: this.allocateForm.assetDesc,
        customParams: this.allocateForm.customParams || null
      }
      if (this.isMultiTenant && this.allocateTenantCode) {
        data.tenantCode = this.allocateTenantCode
      }
      this.allocateSubmitLoading = true
      allocateAsset(data).then(() => {
        this.$message.success('资产添加成功')
        this.assetDialogVisible = false
        this.resetAllocateForm()
        this.loadAllocatedAssets()
      }).finally(() => {
        this.allocateSubmitLoading = false
      })
    },
    // 删除已分配的资产
    handleDeleteAllocated(row) {
      this.$confirm(`确认删除资产「${row.assetName}」吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        deleteAllocatedAsset(row.id).then(() => {
          this.$message.success('删除成功')
          this.loadAllocatedAssets()
        })
      }).catch(() => { })
    }
  }
}
</script>

<style scoped>
.asset-type-management {
  min-height: 100%;
}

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

.card-title-left {
  display: flex;
  align-items: center;
  gap: 16px;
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

.module-select {
  width: 200px;
}

.add-btn {
  border-radius: 6px;
  padding: 10px 20px;
}

::v-deep .modern-table .el-table__header th {
  background: #F8F9FA !important;
  color: #64748B;
  font-weight: 600;
}

::v-deep .modern-table .el-table__row {
  height: 52px;
}

::v-deep .modern-table .el-table__row:hover > td {
  background: #F9FAFB !important;
}

::v-deep .modern-table .el-table__row--striped > td {
  background: #FAFBFC !important;
}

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

.table-actions .allocate-btn:hover {
  color: #67c23a;
}

.table-actions .delete-btn:hover {
  color: #EF4444;
}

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

.modern-form ::v-deep .el-form-item__label {
  color: #475569;
  font-weight: 500;
}

.modern-form ::v-deep .el-input__inner {
  border-radius: 6px;
}

.modern-form ::v-deep .el-input__inner:focus {
  border-color: #3672E0;
  box-shadow: 0 0 0 2px rgba(54, 114, 224, 0.1);
}

.radio-label {
  color: #475569;
}

::v-deep .modern-form .el-input-number {
  width: 100%;
}

::v-deep .modern-form .el-input-number .el-input__inner {
  text-align: left;
}

.code-check-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.code-check-tip.error {
  color: #F56C6C;
}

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

/* ===================== 分配资产弹窗样式 ===================== */
.allocate-dialog-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 40px;   /* 避免与右上角关闭图标重叠 */
  width: 100%;
}

.dialog-add-btn {
  border-radius: 4px;
  padding: 7px 16px;
}

.allocate-dialog-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.allocate-tenant-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.tenant-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
  white-space: nowrap;
}

.allocated-section {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px;
  background: #fafafa;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

.section-tip {
  font-size: 12px;
  color: #909399;
}

.allocated-table {
  background: #fff;
  border-radius: 4px;
}

.empty-tip {
  text-align: center;
  color: #909399;
  font-size: 13px;
  padding: 20px 0;
}

.custom-params-tip {
  font-size: 11px;
  color: #909399;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
  line-height: 1.4;
}
</style>
