<template>
  <div class="asset-type-management">
    <div class="card-container">
      <div class="card-header">
        <div class="card-title-left">
          <span class="card-title">
            <i class="el-icon-s-grid"></i>
            资产类型
          </span>
          <el-select v-model="searchForm.moduleCode" placeholder="请选择模块" @change="handleModuleChange" clearable
            class="module-select">
            <el-option v-for="item in modules" :key="item.code" :label="item.label" :value="item.code"></el-option>
          </el-select>
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增类型</el-button>
      </div>

      <el-table :data="tableData" row-key="id" v-loading="tableLoading"
        class="modern-table modern-tree-table"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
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
        <el-table-column label="操作" width="280" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-plus"
                @click="handleAddChild(scope.row)">添加子类型</el-button>
              <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">编辑</el-button>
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
        <el-form-item label="父级类型" prop="parentId">
          <el-cascader v-model="parentIdPath" :options="treeOptions"
            :props="{ expandTrigger: 'hover', label: 'typeName', value: 'id', checkStrictly: true, emitPath: false }"
            placeholder="选择父级类型（顶级请留空）" clearable style="width: 100%">
          </el-cascader>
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
  </div>
</template>

<script>
import {
  getAssetTypeTree,
  getAssetTypeTreeOptions,
  addAssetType,
  updateAssetType,
  deleteAssetTypeCascade,
  updateAssetTypeStatus,
  checkAssetTypeCode
} from '@/api/modules'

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
      treeOptions: [],
      parentIdPath: null,
      codeChecking: false,
      codeExists: false,
      searchForm: {
        moduleCode: ''
      },
      form: {
        id: null,
        parentId: 0,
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
    this.loadTreeOptions()
  },
  watch: {
    currentModule(newVal) {
      this.searchForm.moduleCode = newVal
      this.loadData()
      this.loadTreeOptions()
    }
  },
  methods: {
    refreshModules() {
      this.$store.dispatch('updateModules')
    },
    loadData() {
      this.tableLoading = true
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      getAssetTypeTree(moduleCode).then(res => {
        this.tableData = res.data || []
      }).finally(() => {
        this.tableLoading = false
      })
    },
    loadTreeOptions() {
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      getAssetTypeTreeOptions(moduleCode).then(res => {
        this.treeOptions = res.data || []
      })
    },
    handleModuleChange() {
      this.loadData()
      this.loadTreeOptions()
    },
    handleAdd() {
      this.dialogType = 'add'
      this.dialogTitle = '新增资产类型'
      this.form = {
        id: null,
        parentId: 0,
        typeName: '',
        typeCode: '',
        sort: 0,
        status: 1,
        remark: '',
        moduleCode: this.searchForm.moduleCode || this.currentModule
      }
      this.parentIdPath = null
      this.codeExists = false
      this.dialogVisible = true
      this.loadTreeOptions()
    },
    handleAddChild(row) {
      this.dialogType = 'add'
      this.dialogTitle = '添加子类型'
      this.form = {
        id: null,
        parentId: row.id,
        typeName: '',
        typeCode: '',
        sort: 0,
        status: 1,
        remark: '',
        moduleCode: row.moduleCode
      }
      this.parentIdPath = row.id
      this.codeExists = false
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogType = 'edit'
      this.dialogTitle = '编辑资产类型'
      this.form = {
        id: row.id,
        parentId: row.parentId,
        typeName: row.typeName,
        typeCode: row.typeCode,
        sort: row.sort,
        status: row.status,
        remark: row.remark,
        moduleCode: row.moduleCode
      }
      this.parentIdPath = row.parentId === 0 ? null : row.parentId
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
        this.form.parentId = this.parentIdPath === null ? 0 : this.parentIdPath

        const fn = this.dialogType === 'add' ? addAssetType : updateAssetType
        fn(this.form).then(() => {
          this.$message.success(this.dialogType === 'add' ? '新增成功' : '修改成功')
          this.dialogVisible = false
          this.loadData()
          this.loadTreeOptions()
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
      const message = row.children && row.children.length > 0
        ? `该类型下还有 ${row.children.length} 个子类型，确认删除该类型及所有子类型吗？`
        : `确认删除【${row.typeName}】吗？`

      this.$confirm(message, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        deleteAssetTypeCascade(row.id).then(() => {
          this.$message.success('删除成功')
          this.loadData()
          this.loadTreeOptions()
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

.modern-tree-table {
  width: 100%;
}

::v-deep .modern-tree-table .el-table__header th {
  background: #F8F9FA !important;
  color: #64748B;
  font-weight: 600;
}

::v-deep .modern-tree-table .el-table__row {
  height: 52px;
}

::v-deep .modern-tree-table .el-table__row:hover > td {
  background: #F9FAFB !important;
}

::v-deep .modern-tree-table .el-table__row--striped > td {
  background: #FAFBFC !important;
}

::v-deep .modern-tree-table .el-table__expand-icon {
  color: #64748B;
  font-size: 14px;
}

::v-deep .modern-tree-table .el-table__expand-icon--expanded {
  transform: rotate(90deg);
  transition: transform 0.3s ease-in-out;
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
</style>
