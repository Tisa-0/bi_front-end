<template>
  <div class="role-management">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="模块">
          <el-select v-model="searchForm.moduleCode" placeholder="请选择模块" @change="handleModuleChange" clearable>
            <el-option v-for="item in modules" :key="item.code" :label="item.label" :value="item.code"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="角色名称">
          <el-input v-model="searchForm.roleName" placeholder="请输入角色名称" clearable @keyup.enter.native="handleSearch"></el-input>
        </el-form-item>
        <!-- 多租户模块专属：租户选择器 -->
        <el-form-item label="选择租户" v-if="isMultiTenantModule">
          <el-select v-model="selectedTenantCode" placeholder="请选择租户" clearable @change="handleTenantChange" :loading="tenantLoading">
            <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName" :value="tenant.tenantCode"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 卡片容器 -->
    <div class="card-container">
      <div class="card-header">
        <span class="card-title">
          <i class="el-icon-s-custom"></i>
          角色管理
        </span>
        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增角色</el-button>
      </div>

      <!-- 表格 -->
      <el-table 
        :data="tableData" 
        v-loading="tableLoading" 
        class="modern-table"
        stripe
      >
        <el-table-column prop="roleName" label="角色名称" min-width="120"></el-table-column>
        <el-table-column prop="roleCode" label="角色编码" min-width="120"></el-table-column>
        <el-table-column prop="description" label="描述" min-width="150"></el-table-column>
        <el-table-column prop="orgRelated" label="与机构相关" width="110">
          <template slot-scope="scope">
            <el-tag :type="scope.row.orgRelated ? 'success' : 'info'" size="small">
              {{ scope.row.orgRelated ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180"></el-table-column>
        <el-table-column label="操作" width="450" fixed="right">
          <template slot-scope="scope">
            <div class="table-actions">
              <el-button size="mini" type="text" icon="el-icon-edit" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="mini" type="text" icon="el-icon-menu" @click="handleBindMenu(scope.row)">绑定菜单</el-button>
              <el-button size="mini" type="text" icon="el-icon-connection" @click="handleBindApi(scope.row)">绑定接口</el-button>
              <el-button size="mini" type="text" icon="el-icon-user" @click="handleBindUser(scope.row)">成员维护</el-button>
              <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn" @click="handleDelete(scope.row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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
        >
        </el-pagination>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog 
      :title="dialogTitle" 
      :visible.sync="dialogVisible" 
      width="560px"
      class="modern-dialog"
      :close-on-click-modal="false"
      @closed="handleDialogClosed"
    >
      <el-form :model="form" :rules="rules" ref="form" label-width="100px" class="modern-form">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称"></el-input>
        </el-form-item>
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="form.roleCode" placeholder="请输入角色编码"></el-input>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入描述"></el-input>
        </el-form-item>
        <el-form-item label="是否与机构相关" label-width="140px" class="nowrap-form-item-label">
          <el-switch v-model="form.orgRelated" active-text="是" inactive-text="否"></el-switch>
          <div class="form-item-tip">开启后，该角色将自动与用户所属机构关联</div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading" class="submit-btn">
          {{ submitLoading ? '提交中...' : '确 定' }}
        </el-button>
      </span>
    </el-dialog>

    <!-- 绑定菜单弹窗 -->
    <el-dialog 
      title="绑定菜单" 
      :visible.sync="menuDialogVisible" 
      width="500px"
      class="modern-dialog"
      :close-on-click-modal="false"
    >
      <div class="role-info">
        <i class="el-icon-info"></i>
        已选择 <span class="count">{{ selectedMenuIds.length }}</span> 个菜单
      </div>
      <el-tree
        :data="menuTreeData"
        :props="menuProps"
        show-checkbox
        node-key="menuId"
        :default-checked-keys="selectedMenuIds"
        ref="menuTree"
        class="menu-tree"
      ></el-tree>
      <span slot="footer" class="dialog-footer">
        <el-button @click="menuDialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="handleBindMenuSubmit" :loading="menuLoading" class="submit-btn">
          {{ menuLoading ? '提交中...' : '确 定' }}
        </el-button>
      </span>
    </el-dialog>

    <!-- 绑定接口弹窗 -->
    <el-dialog
      title="绑定接口"
      :visible.sync="apiDialogVisible"
      width="600px"
      class="modern-dialog"
      :close-on-click-modal="false"
    >
      <div class="role-info">
        <i class="el-icon-info"></i>
        已选择 <span class="count">{{ selectedApiIds.length }}</span> 个接口
      </div>
      <el-checkbox-group v-model="selectedApiIds" class="api-checkbox-group">
        <el-checkbox
          v-for="api in allApis"
          :key="api.id"
          :label="api.id"
          class="api-checkbox"
        >
          <span class="api-method" :class="'method-' + api.requestMethod.toLowerCase()">{{ api.requestMethod }}</span>
          <span class="api-path">{{ api.apiPath }}</span>
          <span class="api-desc">{{ api.apiDesc }}</span>
        </el-checkbox>
      </el-checkbox-group>
      <span slot="footer" class="dialog-footer">
        <el-button @click="apiDialogVisible = false" class="cancel-btn">取 消</el-button>
        <el-button type="primary" @click="handleBindApiSubmit" :loading="apiLoading" class="submit-btn">
          {{ apiLoading ? '提交中...' : '确 定' }}
        </el-button>
      </span>
    </el-dialog>

    <!-- 角色成员维护弹窗 -->
    <el-dialog
      title="角色成员维护"
      :visible.sync="userDialogVisible"
      width="900px"
      class="modern-dialog"
      :close-on-click-modal="false"
      @close="handleUserDialogClose"
    >
      <div class="role-user-container">
        <!-- 左侧：可选用户 -->
        <div class="user-panel left">
          <div class="panel-header">
            <span class="panel-title">可选用户</span>
            <span class="selected-count">已选 {{ selectedOptionalUsers.length }} 人</span>
          </div>
          <div class="search-box">
            <el-input v-model="optionalSearchForm.keyword" placeholder="输入用户名搜索" clearable @keyup.enter.native="loadOptionalUsers">
              <i slot="prefix" class="el-input__icon el-icon-search"></i>
            </el-input>
            <el-select v-model="optionalSearchForm.status" placeholder="状态" clearable style="width: 100px" @change="loadOptionalUsers">
              <el-option label="启用" :value="1"></el-option>
              <el-option label="禁用" :value="0"></el-option>
            </el-select>
          </div>
          <el-table
            :data="optionalUserList"
            @selection-change="handleOptionalSelectionChange"
            height="300"
            border
            class="user-table"
          >
            <el-table-column type="selection" width="45"></el-table-column>
            <el-table-column prop="id" label="ID" width="60"></el-table-column>
            <el-table-column prop="username" label="用户名"></el-table-column>
            <el-table-column prop="status" label="状态" width="70">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="small">
                  {{ scope.row.status === 1 ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            @size-change="handleOptionalSizeChange"
            @current-change="handleOptionalPageChange"
            :current-page="optionalPagination.pageNum"
            :page-sizes="[10, 20, 50]"
            :page-size="optionalPagination.pageSize"
            layout="total, prev, pager, next"
            :total="optionalPagination.total"
            small
          >
          </el-pagination>
          <el-button type="primary" size="small" :disabled="selectedOptionalUsers.length === 0" @click="handleBatchBindUsers" style="margin-top: 10px; width: 100%">
            批量添加 ({{ selectedOptionalUsers.length }})
          </el-button>
        </div>

        <!-- 右侧：已选成员 -->
        <div class="user-panel right">
          <div class="panel-header">
            <span class="panel-title">已选成员</span>
            <span class="selected-count">共 {{ selectedUserList.length }} 人</span>
          </div>
          <el-table
            :data="selectedUserList"
            @selection-change="handleSelectedSelectionChange"
            height="360"
            border
            class="user-table"
          >
            <el-table-column type="selection" width="45"></el-table-column>
            <el-table-column prop="id" label="ID" width="60"></el-table-column>
            <el-table-column prop="username" label="用户名"></el-table-column>
            <el-table-column prop="status" label="状态" width="70">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'" size="small">
                  {{ scope.row.status === 1 ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="60">
              <template slot-scope="scope">
                <el-button type="text" size="small" class="delete-btn" @click="handleUnbindSingleUser(scope.row)">移除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="action-buttons">
            <el-button type="danger" size="small" :disabled="selectedSelectedUsers.length === 0" @click="handleBatchUnbindUsers">
              批量移除 ({{ selectedSelectedUsers.length }})
            </el-button>
            <el-button type="warning" size="small" @click="handleClearAllUsers">
              清空成员
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getRoleList, addRole, updateRole, deleteRole, getMenuList, getApiList, getRoleMenus, bindRoleMenus, getRoleApis, bindRoleApis, getRoleUserList, getOptionalUsers, bindRoleUsersBatch, unbindRoleUsers, clearRoleUsers, getTenantList } from '@/api/modules'
export default {
  name: 'RoleManagement',
  data() {
    return {
      tableData: [],
      tableLoading: false,
      pageNum: 1,
      pageSize: 10,
      total: 0,
      searchForm: {
        roleName: '',
        moduleCode: ''
      },
      dialogVisible: false,
      dialogType: 'add',
      dialogTitle: '新增角色',
      submitLoading: false,
      form: {
        roleName: '',
        roleCode: '',
        description: '',
        orgRelated: false
      },
      rules: {
        roleName: [{ 
            required: true, 
            message: '请输入角色名称', 
            trigger: 'blur'
        }, {
            validator: (rule, value, callback) => {
                if (value && value.length > 20) {
                    callback(new Error('角色名称不能超过20个字符'))
                } else {
                    callback()
                }
            },
            trigger: 'blur'
        }],
        roleCode: [{ 
            required: true, 
            message: '请输入角色编码', 
            trigger: 'blur'
        }, {
            validator: (rule, value, callback) => {
                if (value && !/^[A-Z_]+$/.test(value)) {
                    callback(new Error('角色编码只能包含大写字母和下划线'))
                } else {
                    callback()
                }
            },
            trigger: 'blur'
        }]
      },
      menuDialogVisible: false,
      menuLoading: false,
      menuTreeData: [],
      menuProps: {
        children: 'children',
        label: 'menuName'
      },
      selectedMenuIds: [],
      currentRoleId: null,
      // 租户相关（多租户模块）
      tenantLoading: false,
      tenantList: [],
      selectedTenantCode: null,
      currentTenantCode: null,
      // API相关
      apiDialogVisible: false,
      apiLoading: false,
      allApis: [],
      selectedApiIds: [],
      // 角色成员维护
      userDialogVisible: false,
      userLoading: false,
      optionalUserList: [],
      // 用于成员维护的局部模块和租户（避免触发 watch）
      _currentModuleForUser: null,
      _currentTenantCodeForUser: null,
      selectedUserList: [],
      selectedOptionalUsers: [],
      selectedSelectedUsers: [],
      optionalSearchForm: {
        keyword: '',
        status: null
      },
      optionalPagination: {
        pageNum: 1,
        pageSize: 10,
        total: 0
      }
    }
  },
  computed: {
    currentModule() {
      return this.$store.getters.currentModule
    },
    modules() {
      const storeModules = this.$store.getters.modules || []
      if (!storeModules || storeModules.length === 0) {
        return []
      }
      // 如果storeModules包含moduleCode字段（后端返回格式），转换为前端格式
      if (typeof storeModules[0] === 'object' && storeModules[0].moduleCode) {
        return storeModules.map(m => ({
          code: m.moduleCode,
          label: m.moduleName,
          multiTenant: m.multiTenant
        }))
      }
      // 如果storeModules包含code字段（前端格式），直接返回
      if (typeof storeModules[0] === 'object' && storeModules[0].code) {
        return storeModules
      }
      // 如果storeModules是字符串数组，转换为对象数组
      if (typeof storeModules[0] === 'string') {
        return storeModules.map(code => ({ code: code, label: code }))
      }
      return storeModules
    },
    // 判断当前选择的模块是否是多租户模块
    isMultiTenantModule() {
      const currentModule = this.modules.find(m => m.code === this.searchForm.moduleCode)
      return currentModule && currentModule.multiTenant === 1
    }
  },
  watch: {
    currentModule: {
      handler(newModule) {
        this.searchForm.moduleCode = newModule
        this.pageNum = 1
        this.loadTenants()
        this.loadData()
      },
      immediate: true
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
  mounted() {
    this.refreshModules()
    this.searchForm.moduleCode = this.currentModule
    this.loadTenants()
    this.loadData()
  },
  methods: {
    // 刷新模块列表
    refreshModules() {
      this.$store.dispatch('updateModules')
    },
    loadData() {
      this.tableLoading = true
      const params = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        roleName: this.searchForm.roleName,
        moduleCode: this.searchForm.moduleCode || this.currentModule
      }
      // 多租户模块需要添加租户ID
      if (this.isMultiTenantModule && this.selectedTenantCode) {
        params.tenantCode = this.selectedTenantCode
      }
      getRoleList(params).then(res => {
        this.tableData = res.data.records || []
        this.total = res.data.total || 0
      }).finally(() => {
        this.tableLoading = false
      })
    },
    loadTenants() {
      // 使用搜索表单中选择的模块，而不是全局当前模块
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      // 根据模块的 multiTenant 属性判断是否需要加载租户
      const isMultiTenant = this.modules.find(m => m.code === moduleCode)?.multiTenant === 1
      if (isMultiTenant) {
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
      } else {
        this.tenantList = []
        this.selectedTenantCode = null
      }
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
      this.searchForm = { roleName: '', moduleCode: this.currentModule }
      this.selectedTenantCode = null
      this.pageNum = 1
      this.loadData()
    },
    handleModuleChange() {
      this.selectedTenantCode = null
      this.tenantList = []
      this.pageNum = 1
      this.loadTenants()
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
      this.dialogTitle = '新增角色'
      // 使用搜索表单中选择的模块，而不是全局当前模块
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      const formData = { roleName: '', roleCode: '', description: '', moduleCode: moduleCode, orgRelated: false }
      // 多租户模块需要设置租户ID
      if (this.isMultiTenantModule) {
        formData.tenantCode = this.selectedTenantCode
      }
      this.form = formData
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogType = 'edit'
      this.dialogTitle = '编辑角色'
      this.form = { ...row, orgRelated: row.orgRelated ?? false }
      this.dialogVisible = true
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.submitLoading = true
          // 使用搜索表单中选择的模块，而不是全局当前模块
          this.form.moduleCode = this.searchForm.moduleCode || this.currentModule
          // 多租户模块需要设置租户ID
          if (this.isMultiTenantModule) {
            this.form.tenantCode = this.selectedTenantCode
          }
          const fn = this.dialogType === 'add' ? addRole : updateRole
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
      this.$confirm('确定删除该角色吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        deleteRole(row.roleCode).then(() => {
          this.$message.success('删除成功')
          this.loadData()
        })
      }).catch(() => {})
    },
    handleBindMenu(row) {
      this.currentRoleId = row.roleCode
      // 使用搜索表单中的模块编码，确保显示对应模块的菜单
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      // 多租户模块使用当前选择的租户ID
      const tenantCode = this.isMultiTenantModule ? this.selectedTenantCode : null
      getMenuList({ moduleCode: moduleCode }).then(res => {
        this.menuTreeData = this.buildTree(res.data || [])
      })
      getRoleMenus(row.roleCode, moduleCode, tenantCode).then(res => {
        this.selectedMenuIds = res.data || []
      })
      this.menuDialogVisible = true
    },
    handleBindMenuSubmit() {
      this.menuLoading = true
      const menuIds = this.$refs.menuTree.getCheckedKeys()
      // 使用搜索表单中的模块编码，确保绑定对应模块的菜单
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      // 多租户模块使用当前选择的租户ID
      const tenantCode = this.isMultiTenantModule ? this.selectedTenantCode : null
      bindRoleMenus(this.currentRoleId, { menuIds, moduleCode: moduleCode }, tenantCode).then(() => {
        this.$message.success('绑定成功')
        this.menuDialogVisible = false
      }).finally(() => {
        this.menuLoading = false
      })
    },
    handleBindApi(row) {
      this.currentRoleId = row.roleCode
      // 使用搜索表单中的模块编码，确保显示对应模块的接口
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      getApiList({ moduleCode: moduleCode }).then(res => {
        this.allApis = res.data.records || []
      })
      getRoleApis(row.roleCode, moduleCode).then(res => {
        this.selectedApiIds = res.data || []
      })
      this.apiDialogVisible = true
    },
    handleBindApiSubmit() {
      this.apiLoading = true
      const moduleCode = this.searchForm.moduleCode || this.currentModule
      bindRoleApis(this.currentRoleId, { apiIds: this.selectedApiIds, moduleCode: moduleCode }).then(() => {
        this.$message.success('绑定成功')
        this.apiDialogVisible = false
      }).finally(() => {
        this.apiLoading = false
      })
    },
    // ============ 角色成员维护方法 ============
    handleBindUser(row) {
      this.currentRoleId = row.roleCode
      // 使用局部变量存储模块编码，避免触发 watch
      const moduleCode = this.searchForm.moduleCode || this.$store.getters.currentModule
      // 多租户模块使用当前选择的租户ID
      const tenantCode = this.isMultiTenantModule ? this.selectedTenantCode : null
      this._currentModuleForUser = moduleCode
      this._currentTenantCodeForUser = tenantCode
      this.userDialogVisible = true
      this.refreshRoleUserLists()
    },
    refreshRoleUserLists() {
      const moduleCode = this._currentModuleForUser || this.currentModule
      const tenantCode = this._currentTenantCodeForUser
      return Promise.all([
        getRoleUserList(this.currentRoleId, moduleCode, tenantCode),
        getOptionalUsers(this.currentRoleId, {
          keyword: this.optionalSearchForm.keyword,
          status: this.optionalSearchForm.status,
          pageNum: this.optionalPagination.pageNum,
          pageSize: this.optionalPagination.pageSize
        }, tenantCode)
      ]).then(([selectedRes, optionalRes]) => {
        this.selectedUserList = selectedRes.data || []
        this.setFilteredOptionalUsers(optionalRes.data || [])
      })
    },
    loadRoleUsers() {
      const moduleCode = this._currentModuleForUser || this.currentModule
      const tenantCode = this._currentTenantCodeForUser
      getRoleUserList(this.currentRoleId, moduleCode, tenantCode).then(res => {
        this.selectedUserList = res.data || []
        this.optionalUserList = this.filterSelectedUsers(this.optionalUserList)
        this.optionalPagination.total = this.optionalUserList.length
      })
    },
    loadOptionalUsers() {
      const moduleCode = this._currentModuleForUser || this.currentModule
      const tenantCode = this._currentTenantCodeForUser
      getOptionalUsers(this.currentRoleId, {
        keyword: this.optionalSearchForm.keyword,
        status: this.optionalSearchForm.status,
        pageNum: this.optionalPagination.pageNum,
        pageSize: this.optionalPagination.pageSize
      }, tenantCode).then(res => {
        this.setFilteredOptionalUsers(res.data || [])
      })
    },
    filterSelectedUsers(users) {
      const selectedIds = new Set((this.selectedUserList || []).map(user => String(user.id)))
      return (users || []).filter(user => !selectedIds.has(String(user.id)))
    },
    setFilteredOptionalUsers(users) {
      this.optionalUserList = this.filterSelectedUsers(users)
      this.optionalPagination.total = this.optionalUserList.length
    },
    handleOptionalSelectionChange(val) {
      this.selectedOptionalUsers = val
    },
    handleSelectedSelectionChange(val) {
      this.selectedSelectedUsers = val
    },
    handleOptionalSizeChange(val) {
      this.optionalPagination.pageSize = val
      this.loadOptionalUsers()
    },
    handleOptionalPageChange(val) {
      this.optionalPagination.pageNum = val
      this.loadOptionalUsers()
    },
    handleBatchBindUsers() {
      if (this.selectedOptionalUsers.length === 0) return
      const userIds = this.selectedOptionalUsers.map(u => u.id)
      const moduleCode = this._currentModuleForUser || this.currentModule
      const tenantCode = this._currentTenantCodeForUser
      bindRoleUsersBatch({
        roleCode: this.currentRoleId,
        userIds: userIds,
        moduleCode: moduleCode
      }, tenantCode).then(res => {
        this.$message.success(res.data.message)
        this.selectedOptionalUsers = []
        this.refreshRoleUserLists()
      })
    },
    handleUnbindSingleUser(row) {
      const moduleCode = this._currentModuleForUser || this.currentModule
      const tenantCode = this._currentTenantCodeForUser
      this.$confirm('确定移除该成员吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        unbindRoleUsers({
          roleCode: this.currentRoleId,
          userIds: [row.id],
          moduleCode: moduleCode
        }, tenantCode).then(res => {
          this.$message.success(res.data.message)
          this.refreshRoleUserLists()
        })
      }).catch(() => {})
    },
    handleBatchUnbindUsers() {
      if (this.selectedSelectedUsers.length === 0) return
      const moduleCode = this._currentModuleForUser || this.currentModule
      const tenantCode = this._currentTenantCodeForUser
      this.$confirm(`确定移除选中的 ${this.selectedSelectedUsers.length} 个成员吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        const userIds = this.selectedSelectedUsers.map(u => u.id)
        unbindRoleUsers({
          roleCode: this.currentRoleId,
          userIds: userIds,
          moduleCode: moduleCode
        }, tenantCode).then(res => {
          this.$message.success(res.data.message)
          this.selectedSelectedUsers = []
          this.refreshRoleUserLists()
        })
      }).catch(() => {})
    },
    handleClearAllUsers() {
      const moduleCode = this._currentModuleForUser || this.currentModule
      const tenantCode = this._currentTenantCodeForUser
      this.$confirm('清空后该角色将无任何成员，是否继续？', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        customClass: 'modern-confirm'
      }).then(() => {
        clearRoleUsers(this.currentRoleId, moduleCode, tenantCode).then(() => {
          this.$message.success('已清空所有成员')
          this.refreshRoleUserLists()
        })
      }).catch(() => {})
    },
    handleDialogClosed() {
      this.$refs.form.resetFields()
    },
    handleUserDialogClose() {
      // 关闭成员维护对话框时，清除局部变量
      this._currentModuleForUser = null
      this._currentTenantCodeForUser = null
      this.selectedUserList = []
      this.optionalUserList = []
      this.selectedOptionalUsers = []
      this.selectedSelectedUsers = []
    },
    buildTree(data) {
      const map = {}
      const result = []
      data.forEach(item => {
        map[item.menuId] = { ...item, children: [] }
      })
      data.forEach(item => {
        if (!item.parentId || item.parentId === '0') {
          result.push(map[item.menuId])
        } else if (map[item.parentId]) {
          map[item.parentId].children.push(map[item.menuId])
        }
      })
      return result
    }
  }
}
</script>

<style scoped>
.role-management {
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
  box-shadow: 0 2px 12px 0 rgba(22, 93, 255, 0.08);
  transition: all 0.2s ease;
}

.search-form:hover {
  box-shadow: 0 4px 16px 0 rgba(22, 93, 255, 0.12);
}

::v-deep .search-form .el-form-item {
  margin-bottom: 0;
}

::v-deep .search-form .el-input__inner {
  border-radius: 6px;
  width: 200px;
  border: 1px solid #C9CDD4;
  transition: all 0.2s ease;
}

::v-deep .search-form .el-input__inner:focus {
  border-color: #1677FF;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
}

/* 卡片容器 */
.card-container {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(22, 93, 255, 0.08);
  padding: 20px;
  transition: all 0.2s ease;
}

.card-container:hover {
  box-shadow: 0 4px 16px 0 rgba(22, 93, 255, 0.12);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #E5E6EB;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1D2129;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-title i {
  color: #1677FF;
}

.add-btn {
  border-radius: 6px;
  padding: 10px 20px;
  background: linear-gradient(90deg, #1677FF 0%, #00C6FF 100%) !important;
  border: none !important;
  transition: all 0.2s ease;
}

.add-btn:hover {
  filter: brightness(1.1);
  box-shadow: 0 4px 12px rgba(22, 93, 255, 0.3);
  transform: scale(1.02);
}

.add-btn:active {
  transform: scale(0.98);
}

/* 表格样式 - 简洁灰 */
.modern-table {
  width: 100%;
}

::v-deep .modern-table .el-table__header th {
  background: #F8F9FA !important;
  color: #64748B !important;
  font-weight: 600;
  border-bottom: none !important;
}

::v-deep .modern-table .el-table__header th:first-child {
  border-left: none;
}

::v-deep .modern-table .el-table__header th:last-child {
  border-right: none;
}

::v-deep .modern-table .el-table__row {
  height: 48px !important;
  transition: all 0.2s ease;
}

::v-deep .modern-table .el-table__row:hover > td {
  background: #F9FAFB !important;
}

::v-deep .modern-table .el-table__row--striped > td {
  background: #FAFBFC !important;
}

/* 操作按钮 */
.table-actions .el-button {
  padding: 4px 8px;
  font-size: 12px;
  transition: all 0.2s ease;
  border-radius: 4px;
}

.table-actions .el-button:hover {
  transform: scale(1.05);
  background: #F0F7FF;
}

.table-actions .el-button--text {
  color: #4E5969;
}

.table-actions .el-button--text:hover {
  color: #1677FF;
}

.table-actions .delete-btn:hover {
  color: #F53F3F;
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 0;
}

::v-deep .pagination-container .el-pagination.is-background .el-pager li:not(.disabled).active {
  background: linear-gradient(90deg, #1677FF 0%, #00C6FF 100%) !important;
}

/* 弹窗样式 - 科技感 */
.modern-dialog ::v-deep .el-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.modern-dialog ::v-deep .el-dialog__header {
  padding: 20px 24px 16px;
  background: linear-gradient(90deg, #F0F7FF 0%, #E6F7FF 100%);
  border-bottom: 1px solid #E5E6EB;
}

.modern-dialog ::v-deep .el-dialog__title {
  color: #1677FF;
  font-size: 18px;
  font-weight: 600;
}

.modern-dialog ::v-deep .el-dialog__body {
  padding: 24px;
}

.modern-dialog ::v-deep .el-dialog__footer {
  padding: 16px 24px 20px;
  border-top: 1px solid #E5E6EB;
}

/* 表单样式 */
.modern-form ::v-deep .el-form-item__label {
  color: #4E5969;
  font-weight: 500;
}

.modern-form ::v-deep .el-input__inner,
.modern-form ::v-deep .el-textarea__inner {
  border-radius: 6px;
  border: 1px solid #C9CDD4;
  transition: all 0.2s ease;
}

.modern-form ::v-deep .el-input__inner:focus,
.modern-form ::v-deep .el-textarea__inner:focus {
  border-color: #1677FF;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
}

.modern-form ::v-deep .el-input__inner:focus,
.modern-form ::v-deep .el-textarea__inner:focus {
  border-color: #3672E0;
  box-shadow: 0 0 0 2px rgba(54, 114, 224, 0.1);
}

.form-item-tip {
  color: #94A3B8;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.4;
}

.nowrap-form-item-label ::v-deep .el-form-item__label {
  white-space: nowrap;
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

/* 角色信息 */
.role-info {
  background: #F8F9FA;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 16px;
  color: #64748B;
  display: flex;
  align-items: center;
  gap: 8px;
}

.role-info i {
  color: #3672E0;
  font-size: 16px;
}

.role-info .count {
  color: #3672E0;
  font-weight: 600;
  margin: 0 4px;
}

/* 菜单树 */
.menu-tree {
  padding: 8px;
  background: #F8F9FA;
  border-radius: 6px;
}

::v-deep .menu-tree .el-tree-node__content {
  height: 36px;
  border-radius: 4px;
}

::v-deep .menu-tree .el-tree-node__content:hover {
  background: #E2E8F0;
}

/* 接口选择 */
.api-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 400px;
  overflow-y: auto;
}

::v-deep .api-checkbox {
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid #E2E8F0;
  margin: 0;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
}

::v-deep .api-checkbox:hover {
  border-color: #3672E0;
  background: #F8F9FA;
}

::v-deep .api-checkbox.is-checked {
  border-color: #3672E0;
  background: rgba(54, 114, 224, 0.1);
}

.api-method {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  margin-right: 10px;
}

.method-get {
  background: rgba(82, 185, 135, 0.1);
  color: #52B987;
}

.method-post {
  background: rgba(54, 114, 224, 0.1);
  color: #3672E0;
}

.method-put {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.method-delete {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.api-path {
  color: #334155;
  font-family: monospace;
  margin-right: 10px;
}

.api-desc {
  color: #64748B;
  font-size: 12px;
}

/* 角色成员维护弹窗 */
.role-user-container {
  display: flex;
  gap: 20px;
}

.user-panel {
  flex: 1;
  min-width: 0;
}

.user-panel.left {
  border-right: 1px solid #E2E8F0;
  padding-right: 20px;
}

.user-panel.right {
  padding-left: 0;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

.selected-count {
  font-size: 12px;
  color: #3672E0;
}

.search-box {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.search-box .el-input {
  flex: 1;
}

.user-table {
  font-size: 12px;
}

.user-panel .el-pagination {
  margin-top: 10px;
  text-align: center;
}

.action-buttons {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  justify-content: flex-end;
}

::v-deep .user-table .el-table__header th {
  background: #F8F9FA !important;
}
</style>
