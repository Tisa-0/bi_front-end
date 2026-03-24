<template>
  <div class="module-management">
    <div class="card-container">
      <div class="card-header">
        <span class="card-title">
          <i class="el-icon-s-grid"></i>
          模块管理
        </span>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增模块</el-button>
      </div>

      <!-- 表格 -->
      <el-table :data="tableData" v-loading="tableLoading" class="modern-table" stripe>
        <el-table-column prop="moduleCode" label="模块编码" width="150"></el-table-column>
        <el-table-column prop="moduleName" label="模块名称" min-width="180"></el-table-column>
        <el-table-column prop="multiTenant" label="是否多租户" width="150">
          <template slot-scope="scope">
            <el-tag :type="scope.row.multiTenant === 1 ? 'warning' : 'info'" size="small">
              {{ scope.row.multiTenant === 1 ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="模块描述" min-width="200"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" active-color="#3672E0"
              @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template slot-scope="scope">{{ formatDate(scope.row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                @click="handleDelete(scope.row)" :disabled="isFixedModule(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="550px" class="modern-dialog"
      :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="form" label-width="120px" class="modern-form">
        <el-form-item label="模块编码" prop="moduleCode">
          <el-input v-model="form.moduleCode" placeholder="请输入模块编码（英文、数字、下划线）"></el-input>
        </el-form-item>
        <el-form-item label="模块名称" prop="moduleName">
          <el-input v-model="form.moduleName" placeholder="请输入模块名称"></el-input>
        </el-form-item>
        <el-form-item label="是否多租户" prop="multiTenant">
          <el-radio-group v-model="form.multiTenant">
            <el-radio :label="1">
              <span class="radio-label">是</span>
              <span class="radio-desc">（该模块下的角色管理等数据仅对当前租户生效）</span>
            </el-radio>
            <el-radio :label="0">
              <span class="radio-label">否</span>
              <span class="radio-desc">（该模块下的数据全局共享）</span>
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="模块描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入模块描述（可选）"></el-input>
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
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading" class="submit-btn">
          {{ submitLoading ? '提交中...' : '确 定' }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getModuleList, saveModule, updateModule, deleteModule } from '@/api/modules'

export default {
  name: 'ModuleManagement',
  data() {
    return {
      tableData: [],
      tableLoading: false,
      dialogVisible: false,
      dialogType: 'add',
      dialogTitle: '新增模块',
      submitLoading: false,
      form: {
        id: null,
        moduleCode: '',
        moduleName: '',
        multiTenant: 0,
        description: '',
        status: 1
      },
      rules: {
        moduleCode: [{
          required: true,
          message: '请输入模块编码',
          trigger: 'blur'
        }, {
          pattern: /^[a-zA-Z_][a-zA-Z0-9_]*$/,
          message: '模块编码只能包含英文字母、数字和下划线，且不能以数字开头',
          trigger: 'blur'
        }],
        moduleName: [{
          required: true,
          message: '请输入模块名称',
          trigger: 'blur'
        }, {
          max: 50,
          message: '模块名称不能超过50个字符',
          trigger: 'blur'
        }],
        multiTenant: [{
          required: true,
          message: '请选择是否多租户',
          trigger: 'change'
        }],
        status: [{
          required: true,
          message: '请选择状态',
          trigger: 'change'
        }]
      },
      // 固定模块编码列表（不允许修改、删除）
      fixedModuleCodes: ['bi_workstation', 'bi_wx_product']
    }
  },
  computed: {
    showTip() {
      return this.tableData.some(t => this.fixedModuleCodes.includes(t.moduleCode))
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.tableLoading = true
      try {
        const res = await getModuleList()
        if (res.code === 200) {
          this.tableData = res.data || []
        }
      } catch (error) {
        this.$message.error('加载模块列表失败')
      } finally {
        this.tableLoading = false
      }
    },

    handleAdd() {
      this.dialogType = 'add'
      this.dialogTitle = '新增模块'
      this.resetForm()
      this.dialogVisible = true
    },

    handleEdit(row) {
      this.dialogType = 'edit'
      this.dialogTitle = '编辑模块'
      this.form = {
        id: row.id,
        moduleCode: row.moduleCode,
        moduleName: row.moduleName,
        multiTenant: row.multiTenant || 0,
        description: row.description || '',
        status: row.status || 1
      }
      this.dialogVisible = true
    },

    async handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (!valid) return

        this.submitLoading = true
        try {
          if (this.dialogType === 'add') {
            await saveModule(this.form)
            this.$message.success('新增模块成功')
          } else {
            await updateModule(this.form)
            this.$message.success('编辑模块成功')
          }
          this.dialogVisible = false
          this.loadData()
          // 更新 store 中的模块列表
          this.$store.dispatch('updateModules')
        } catch (error) {
          this.$message.error((error.message) || '操作失败')
        } finally {
          this.submitLoading = false
        }
      })
    },

    handleDelete(row) {
      if (this.isFixedModule(row)) {
        this.$message.warning('固定模块不可删除')
        return
      }

      this.$confirm('确定要删除该模块吗？删除后相关数据可能无法恢复。', '提示', {
        type: 'warning'
      }).then(async () => {
        try {
          await deleteModule(row.id)
          this.$message.success('删除模块成功')
          this.loadData()
          // 更新 store 中的模块列表
          this.$store.dispatch('updateModules')
        } catch (error) {
          this.$message.error((error.message) || '删除失败')
        }
      }).catch(() => { })
    },

    async handleStatusChange(row) {
      try {
        await updateModule({
          id: row.id,
          moduleCode: row.moduleCode,
          moduleName: row.moduleName,
          multiTenant: row.multiTenant,
          description: row.description,
          status: row.status
        })
        this.$message.success('状态更新成功')
        // 更新 store 中的模块列表
        this.$store.dispatch('updateModules')
      } catch (error) {
        this.$message.error('状态更新失败')
        // 恢复原状态
        row.status = row.status === 1 ? 0 : 1
      }
    },

    isFixedModule(row) {
      return this.fixedModuleCodes.includes(row.moduleCode)
    },

    resetForm() {
      this.form = {
        id: null,
        moduleCode: '',
        moduleName: '',
        multiTenant: 0,
        description: '',
        status: 1
      }
      this.$nextTick(() => {
        this.$refs.form && this.$refs.form.clearValidate()
      })
    },

    formatDate(dateStr) {
      if (!dateStr) return '-'
      const date = new Date(dateStr)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      return `${year}-${month}-${day} ${hours}:${minutes}`
    }
  }
}
</script>

<style scoped>
.module-management {
  padding: 20px;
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

.radio-label {
  font-weight: 500;
}

.radio-desc {
  color: #909399;
  font-size: 12px;
  margin-left: 5px;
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
