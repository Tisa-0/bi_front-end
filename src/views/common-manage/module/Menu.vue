<template>
  <div class="menu-management">
    <!-- 卡片容器 -->
    <div class="card-container">
      <div class="card-header">
        <div class="card-title-left">
          <span class="card-title">
            <i class="el-icon-menu"></i>
            菜单管理
          </span>
          <!-- 模块选择器 -->
          <el-select v-model="searchForm.moduleCode" placeholder="请选择模块" @change="handleModuleChange" clearable
            class="module-select">
            <el-option v-for="item in modules" :key="item.code" :label="item.label" :value="item.code"></el-option>
          </el-select>
          <!-- 多租户模块显示租户选择器 -->
          <el-select v-if="isMultiTenantModule" v-model="currentTenantCode" placeholder="请选择租户" filterable
            @change="handleTenantChange" :loading="tenantLoading" :disabled="tenantList.length === 0"
            class="tenant-select">
            <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName"
              :value="tenant.tenantCode"></el-option>
          </el-select>
        </div>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增菜单</el-button>
      </div>

      <!-- 树形表格 -->
      <el-table :data="tableData" row-key="menuId" v-loading="tableLoading" class="modern-table modern-tree-table"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
        <el-table-column prop="menuName" label="菜单名称" min-width="180"></el-table-column>
        <el-table-column prop="path" label="路由路径" min-width="150"></el-table-column>
        <el-table-column prop="component" label="组件路径" min-width="180"></el-table-column>
        <el-table-column prop="sort" label="排序" width="80"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" active-color="#3672E0"
              @change="handleStatusChange(scope.row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column prop="horizontalMenu" label="横向菜单" width="120">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.horizontalMenu === 1" type="success" size="small">是</el-tag>
            <el-tag v-else type="info" size="small">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-plus"
                @click="handleAddChild(scope.row)">添加子菜单</el-button>
              <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                @click="handleDelete(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="650px" class="modern-dialog"
      :close-on-click-modal="false" @closed="handleDialogClosed">
      <el-form :model="form" :rules="rules" ref="form" label-width="100px" class="modern-form">
        <el-form-item label="父级菜单" prop="parentId">
          <el-cascader v-model="parentIdPath" :options="menuTreeOptions"
            :props="{ expandTrigger: 'hover', label: 'menuName', value: 'menuId', checkStrictly: true, emitPath: false }"
            placeholder="选择父菜单（顶级菜单请留空）" clearable
            :disabled="dialogType === 'add' && form.parentId !== 0 && form.parentId !== null" style="width: 100%">
          </el-cascader>
        </el-form-item>
        <el-form-item label="菜单名称" prop="menuName">
          <el-input v-model="form.menuName" placeholder="请输入菜单名称"></el-input>
        </el-form-item>
        <el-form-item label="路由路径" prop="path">
          <el-input v-model="form.path" placeholder="请输入路由路径"></el-input>
        </el-form-item>
        <el-form-item label="组件路径" prop="component">
          <el-input v-model="form.component" placeholder="请输入组件路径"></el-input>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0"></el-input-number>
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
        <el-form-item label="横向菜单" prop="horizontalMenu">
          <el-switch v-model="form.horizontalMenu" :active-value="1" :inactive-value="0" active-color="#3672E0"></el-switch>
          <span class="form-tip">开启后，该菜单将在顶部导航栏中显示</span>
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
import { getMenuTree, getMenuTreeOptions, addMenu, updateMenu, deleteMenuCascade, updateMenuStatus, getTenantList } from '@/api/modules'

export default {
  name: 'MenuManagement',
  data() {
    // 自定义校验：父菜单不能选择自身或子菜单
    const validateParent = (rule, value, callback) => {
      if (this.dialogType === 'edit' && this.form.menuId) {
        // 获取所有子菜单ID
        const childIds = this.getAllChildIds(this.form.menuId, this.menuTreeOptions)
        if (this.parentIdPath === this.form.menuId || (this.parentIdPath && childIds.includes(this.parentIdPath))) {
          callback(new Error('父菜单不能选择自身或子菜单'))
          return
        }
      }
      callback()
    }

    return {
      tableData: [],
      tableLoading: false,
      searchForm: {
        moduleCode: ''
      },
      // 模块列表（使用computed中的modules）
      dialogVisible: false,
      dialogType: 'add',
      dialogTitle: '新增菜单',
      submitLoading: false,
      menuTreeOptions: [],
      parentIdPath: null,
      // 租户相关数据
      tenantLoading: false,
      tenantList: [],
      currentTenantCode: '',
      form: {
        menuId: null,
        parentId: 0,
        menuName: '',
        path: '',
        component: '',
        sort: 0,
        status: 1,
        horizontalMenu: 0,
        moduleCode: '',
        tenantCode: ''
      },
      rules: {
        menuName: [{
          required: true,
          message: '请输入菜单名称',
          trigger: 'blur'
        }, {
          max: 50,
          message: '菜单名称不能超过50个字符',
          trigger: 'blur'
        }],
        path: [{
          required: true,
          message: '请输入路由路径',
          trigger: 'blur'
        }, {
          validator: (rule, value, callback) => {
            if (value && !/^\//.test(value)) {
              callback(new Error('路由路径必须以/开头'))
            } else {
              callback()
            }
          },
          trigger: 'blur'
        }],
        parentId: [
          { validator: validateParent, trigger: 'change' }
        ]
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
    this.refreshModules()
    this.searchForm.moduleCode = this.currentModule
    // 模块 bi_wx_product 需要加载租户列表
    if (this.currentModule === 'bi_wx_product') {
      this.loadTenantList()
    }
    this.loadData()
    this.loadMenuTreeOptions()
  },
  watch: {
    currentModule(newVal) {
      // 同步更新本地模块选择
      this.searchForm.moduleCode = newVal
      if (this.isMultiTenantModule) {
        this.loadTenantList()
      } else {
        // 切换到其他模块时清空租户
        this.currentTenantCode = ''
        this.tenantList = []
      }
      this.loadData()
      this.loadMenuTreeOptions()
    }
  },
  methods: {
    // 刷新模块列表
    refreshModules() {
      this.$store.dispatch('updateModules')
    },
    async loadTenantList() {
      this.tenantLoading = true
      try {
        const res = await getTenantList()
        // 兼容不同的返回结构
        this.tenantList = res.data || res || []

        // 如果没有选中租户且有租户列表，默认选中第一个
        if (!this.currentTenantCode && this.tenantList.length > 0) {
          this.currentTenantCode = this.tenantList[0].tenantCode
        }
      } catch (error) {
        console.error('加载租户列表失败:', error)
        this.$message.error('加载租户列表失败')
      } finally {
        this.tenantLoading = false
      }
    },
    // 租户切换
    handleTenantChange(tenantCode) {
      const tenant = this.tenantList.find(t => t.tenantCode === tenantCode)
      this.$message.success(`已切换至【${tenant ? tenant.tenantName : ''}】租户`)
      this.loadData()
      this.loadMenuTreeOptions()
    },
    loadData() {
      this.tableLoading = true
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      const params = { moduleCode }
      // 多租户模块需要传递租户ID
      if (this.isMultiTenantModule && this.currentTenantCode) {
        params.tenantCode = this.currentTenantCode
      }
      getMenuTree(params).then(res => {
        this.tableData = res.data || []
      }).finally(() => {
        this.tableLoading = false
      })
    },
    loadMenuTreeOptions() {
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      const params = { moduleCode }
      // 多租户模块需要传递租户ID
      if (this.isMultiTenantModule && this.currentTenantCode) {
        params.tenantCode = this.currentTenantCode
      }
      getMenuTreeOptions(params).then(res => {
        this.menuTreeOptions = res.data || []
      })
    },
    // 获取所有子菜单ID
    getAllChildIds(id, treeData) {
      const result = []
      const findChildren = (nodeIds) => {
        for (const id of nodeIds) {
          result.push(id)
          const node = this.findNode(id, treeData)
          if (node && node.children && node.children.length > 0) {
            findChildren(node.children.map(c => c.menuId))
          }
        }
      }
      findChildren([id])
      return result
    },
    // 查找节点
    findNode(id, treeData) {
      for (const node of treeData) {
        if (node.menuId === id) return node
        if (node.children && node.children.length > 0) {
          const found = this.findNode(id, node.children)
          if (found) return found
        }
      }
      return null
    },
    handleAdd() {
      this.dialogType = 'add'
      this.dialogTitle = '新增菜单'
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      this.form = {
        menuId: null,
        parentId: 0,
        menuName: '',
        path: '',
        component: '',
        sort: 0,
        status: 1,
        horizontalMenu: 0,
        moduleCode: moduleCode,
        tenantCode: moduleCode === 'bi_wx_product' ? this.currentTenantCode : ''
      }
      this.parentIdPath = null
      this.dialogVisible = true
      this.loadMenuTreeOptions()
    },
    handleModuleChange() {
      this.currentTenantCode = ''
      this.tenantList = []
      // 如果切换到多租户模块，加载租户列表
      if (this.isMultiTenantModule) {
        this.loadTenantList()
      }
      this.loadData()
      this.loadMenuTreeOptions()
    },
    handleAddChild(row) {
      this.dialogType = 'add'
      this.dialogTitle = '添加子菜单'
      this.form = {
        menuId: null,
        parentId: row.menuId,
        menuName: '',
        path: '',
        component: '',
        sort: 0,
        status: 1,
        horizontalMenu: 0,
        moduleCode: this.currentModule,
        tenantCode: this.currentModule === 'bi_wx_product' ? this.currentTenantCode : ''
      }
      this.parentIdPath = row.menuId
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogType = 'edit'
      this.dialogTitle = '编辑菜单'
      this.form = { ...row }
      this.parentIdPath = row.parentId === 0 ? null : row.parentId
      this.dialogVisible = true
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.submitLoading = true
          this.form.moduleCode = this.searchForm.moduleCode
          // 处理 parentId
          this.form.parentId = this.parentIdPath === null ? 0 : this.parentIdPath

          const fn = this.dialogType === 'add' ? addMenu : updateMenu
          fn(this.form).then(() => {
            this.$message.success(this.dialogType === 'add' ? '新增成功' : '修改成功')
            this.dialogVisible = false
            this.loadData()
            this.loadMenuTreeOptions()
          }).catch(err => {
            if (err.message && err.message.includes('父菜单不能选择自身或子菜单')) {
              this.$message.error(err.message)
            }
          }).finally(() => {
            this.submitLoading = false
          })
        }
      })
    },
    handleDelete(row) {
      const hasChildren = row.children && row.children.length > 0
      const message = hasChildren
        ? `该菜单包含下级菜单，是否一并删除？`
        : '确定删除该菜单吗？'

      this.$confirm(message, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        deleteMenuCascade(row.menuId).then(() => {
          this.$message.success('删除成功')
          this.loadData()
          this.loadMenuTreeOptions()
        })
      }).catch(() => { })
    },
    handleStatusChange(row) {
      updateMenuStatus(row.menuId, row.status).then(() => {
        this.$message.success('状态更新成功')
      })
    },
    handleDialogClosed() {
      this.$refs.form.resetFields()
    }
  }
}
</script>

<style scoped>
.menu-management {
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

/* 租户选择器 */
.tenant-select {
  width: 200px;
}

.add-btn {
  border-radius: 6px;
  padding: 10px 20px;
}

/* 表格样式 */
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

::v-deep .modern-tree-table .el-table__row:hover>td {
  background: #F9FAFB !important;
}

::v-deep .modern-tree-table .el-table__row--striped>td {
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

.form-tip {
  margin-left: 12px;
  font-size: 12px;
  color: #94A3B8;
}

::v-deep .modern-form .el-input-number {
  width: 100%;
}

::v-deep .modern-form .el-input-number .el-input__inner {
  text-align: left;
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
