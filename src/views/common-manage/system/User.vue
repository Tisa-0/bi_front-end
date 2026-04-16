<template>
    <div class="user-management">
        <!-- 搜索栏 -->
        <div class="search-bar">
            <el-form :inline="true" :model="searchForm" class="search-form">
                <el-form-item label="用户名">
                    <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable
                        @keyup.enter.native="handleSearch"></el-input>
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
                    <i class="el-icon-user"></i>
                    用户管理
                </span>
                <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增用户</el-button>
            </div>

            <!-- 表格 -->
            <el-table :data="tableData" v-loading="tableLoading" class="modern-table" stripe>
                <el-table-column prop="id" label="ID" width="80"></el-table-column>
                <el-table-column prop="staffId" label="职工ID" min-width="120"></el-table-column>
                <el-table-column prop="username" label="用户名" min-width="120"></el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                    <template slot-scope="scope">
                        <span
                            :class="['status-tag', scope.row.status === 1 ? 'status-tag--active' : 'status-tag--inactive']">
                            {{ scope.row.status === 1 ? '启用' : '禁用' }}
                        </span>
                    </template>
                </el-table-column>
                <el-table-column prop="createTime" label="创建时间" min-width="180"></el-table-column>
                <el-table-column label="操作" width="430" fixed="right">
                    <template slot-scope="scope">
                        <div class="table-actions">
                            <el-button size="mini" type="text" icon="el-icon-edit"
                                @click="handleEdit(scope.row)">编辑</el-button>
                            <el-button size="mini" type="text" icon="el-icon-office-building"
                                @click="handleBindOrg(scope.row)">授权机构</el-button>
                            <el-button size="mini" type="text" icon="el-icon-s-tools"
                                @click="handleManageAsset(scope.row)">资源管理</el-button>
                            <el-button size="mini" type="text" icon="el-icon-key"
                                @click="handleBindRole(scope.row)">绑定角色</el-button>
                            <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                                @click="handleDelete(scope.row)">删除</el-button>
                        </div>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-container">
                <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
                    :current-page="pageNum" :page-sizes="[10, 20, 50, 100]" :page-size="pageSize"
                    layout="total, sizes, prev, pager, next, jumper" :total="total" background>
                </el-pagination>
            </div>
        </div>

        <!-- 新增/编辑弹窗 -->
        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="500px" class="modern-dialog"
            :close-on-click-modal="false" @closed="handleDialogClosed">
            <el-form :model="form" :rules="rules" ref="form" label-width="80px" class="modern-form">
                <el-form-item label="用户ID" prop="id">
                    <el-input v-model.number="form.id" placeholder="请输入用户ID" :disabled="dialogType === 'edit'"></el-input>
                </el-form-item>
                <el-form-item label="职工ID" prop="staffId">
                    <el-input v-model="form.staffId" placeholder="请输入职工ID"></el-input>
                </el-form-item>
                <el-form-item label="用户名" prop="username">
                    <el-input v-model="form.username" placeholder="请输入用户名"></el-input>
                </el-form-item>
                <el-form-item label="密码" prop="password" v-if="dialogType === 'add'">
                    <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password></el-input>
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

        <!-- 绑定角色弹窗 -->
        <el-dialog title="绑定角色" :visible.sync="roleDialogVisible" width="500px" class="modern-dialog"
            :close-on-click-modal="false" @closed="handleRoleDialogClosed">
            <!-- 模块选择（移动到弹窗内） -->
            <el-form label-width="80px">
                <el-form-item label="选择模块">
                    <el-select v-model="roleDialogModuleCode" placeholder="请选择模块" style="width: 100%"
                        @change="handleRoleModuleChange">
                        <el-option v-for="item in orgDialogModules" :key="item.code" :label="item.label" :value="item.code"></el-option>
                    </el-select>
                </el-form-item>
                <!-- 多租户模块需选择租户 -->
                <el-form-item label="选择租户" v-if="roleDialogNeedSelectTenant">
                    <el-select v-model="roleDialogTenantCode" placeholder="请选择租户" style="width: 100%"
                        @change="handleRoleTenantChange">
                        <el-option v-for="tenant in roleDialogTenantList" :key="tenant.tenantCode"
                            :label="tenant.tenantName" :value="tenant.tenantCode"></el-option>
                    </el-select>
                </el-form-item>
            </el-form>
            <div class="role-info">
                <i class="el-icon-info"></i>
                已选择 <span class="count">{{ selectedRoles.length }}</span> 个角色
            </div>
            <el-checkbox-group v-model="selectedRoles" class="role-checkbox-group">
                <el-checkbox v-for="role in roleDialogRoles" :key="role.roleCode" :label="role.roleCode" class="role-checkbox">
                    {{ role.roleName }}
                </el-checkbox>
            </el-checkbox-group>
            <div v-if="roleDialogRoles.length === 0" class="empty-role-tip">
                <el-empty description="暂无角色数据" :image-size="60"></el-empty>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="roleDialogVisible = false" class="cancel-btn">取 消</el-button>
                <el-button type="primary" @click="handleBindRoleSubmit" :loading="roleLoading" class="submit-btn">
                    {{ roleLoading ? '提交中...' : '确 定' }}
                </el-button>
            </span>
        </el-dialog>

        <!-- 资产管理弹窗 -->
        <el-dialog title="资源管理" :visible.sync="assetDialogVisible" width="900px" top="5vh"
            class="modern-dialog asset-dialog" :close-on-click-modal="false"
            @closed="handleAssetDialogClosed">
            <!-- 模块/资产类型/租户筛选栏 -->
            <div class="asset-header">
                <div class="filter-row">
                    <div class="filter-item">
                        <span class="filter-label">选择模块：</span>
                        <el-select v-model="assetModuleCode" placeholder="请选择模块" style="width: 160px;"
                            @change="handleAssetModuleChange" clearable>
                            <el-option v-for="item in assetModules" :key="item.code" :label="item.label" :value="item.code"></el-option>
                        </el-select>
                    </div>
                    <div class="filter-item" v-if="assetModuleCode">
                        <span class="filter-label">资产类型：</span>
                        <el-select v-model="assetTypeId" placeholder="请选择资产类型" style="width: 180px;"
                            @change="handleAssetTypeChange">
                            <el-option v-for="item in assetTypeList" :key="item.id" :label="item.typeName" :value="item.id"></el-option>
                        </el-select>
                    </div>
                    <div class="filter-item" v-if="assetModuleCode && assetModuleIsMultiTenant">
                        <span class="filter-label">选择租户：</span>
                        <el-select v-model="assetTenantCode" placeholder="请选择租户" style="width: 160px;"
                            @change="handleAssetTenantChange" clearable>
                            <el-option v-for="item in assetTenantList" :key="item.tenantCode"
                                :label="item.tenantName" :value="item.tenantCode"></el-option>
                        </el-select>
                    </div>
                </div>
            </div>

            <!-- 资产绑定区域 -->
            <div class="asset-bind-container">
                <!-- 可选资产区域 -->
                <div class="asset-panel">
                    <div class="panel-header">
                        <span>可选资产</span>
                        <span class="selected-tip">已选 {{ selectedAvailableAssets.length }} 项</span>
                    </div>
                    <el-table :data="availableAssetList" v-loading="availableAssetLoading" border stripe height="350"
                        @selection-change="handleAvailableSelectionChange" class="asset-table">
                        <el-table-column type="selection" width="50"></el-table-column>
                        <el-table-column prop="assetCode" label="资产编码" width="120"></el-table-column>
                        <el-table-column prop="assetName" label="资产名称" min-width="120"></el-table-column>
                    </el-table>
                    <div class="bind-actions">
                        <el-button type="primary" size="small" :disabled="selectedAvailableAssets.length === 0"
                            @click="handleBindAssets">
                            <i class="el-icon-plus"></i> 绑定选中资产
                        </el-button>
                    </div>
                </div>

                <!-- 已绑定资产区域 -->
                <div class="asset-panel">
                    <div class="panel-header">
                        <span>已绑定资产</span>
                        <span class="count-tip">共 {{ boundAssetList.length }} 项</span>
                    </div>
                    <el-table :data="boundAssetList" v-loading="boundAssetLoading" border stripe height="350"
                        class="asset-table">
                        <el-table-column prop="assetCode" label="资产编码" width="120"></el-table-column>
                        <el-table-column prop="assetName" label="资产名称" min-width="120"></el-table-column>
                        <el-table-column prop="createTime" label="绑定时间" width="160"></el-table-column>
                        <el-table-column label="操作" width="80" fixed="right">
                            <template slot-scope="scope">
                                <el-button type="text" icon="el-icon-delete" @click="handleUnbindAsset(scope.row)"
                                    style="color: #F53F3F;">解绑</el-button>
                            </template>
                        </el-table-column>
                    </el-table>
                </div>
            </div>

            <!-- 空状态提示 -->
            <div v-if="assetModuleCode && boundAssetList.length === 0 && !boundAssetLoading && availableAssetList.length === 0 && !availableAssetLoading"
                class="empty-tip">
                <i class="el-icon-folder-opened"></i>
                <p>该模块下暂无可用资产</p>
            </div>
        </el-dialog>

        <!-- 授权机构弹窗 -->
        <el-dialog title="授权机构" :visible.sync="orgDialogVisible" width="720px" class="modern-dialog"
            :close-on-click-modal="false" @closed="handleOrgDialogClosed">
            <div class="role-info">
                <i class="el-icon-info"></i>
                当前授权机构：
                <span class="count">{{ selectedOrgNode ? selectedOrgNode.name : '未选择' }}</span>
            </div>

            <el-form label-width="90px">
                <el-form-item label="选择模块">
                    <el-select v-model="orgDialogModuleCode" placeholder="请选择模块" style="width: 100%;"
                        @change="handleOrgModuleChange">
                        <el-option v-for="item in modules" :key="item.code" :label="item.label" :value="item.code"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="选择租户" v-if="needSelectTenant">
                    <el-select v-model="orgDialogTenantCode" placeholder="请选择租户" style="width: 100%;"
                        @change="handleOrgTenantChange">
                        <el-option v-for="tenant in orgDialogTenantList" :key="tenant.tenantCode" :label="tenant.tenantName"
                            :value="tenant.tenantCode"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="授权机构">
                    <el-tree ref="orgSelectTree" :data="orgTreeData" node-key="id" :props="orgTreeProps"
                        lazy :load="loadSubOrgTree"
                        :highlight-current="true" :expand-on-click-node="false" :default-expanded-keys="[rootOrgCode]"
                        @node-click="handleOrgNodeClick" class="org-select-tree">
                        <span slot-scope="{ data }" class="tree-node">
                            <span>{{ data.name }}</span>
                            <span class="tree-node-level">L{{ data.level }}</span>
                        </span>
                    </el-tree>
                </el-form-item>
            </el-form>

            <span slot="footer" class="dialog-footer">
                <el-button @click="orgDialogVisible = false" class="cancel-btn">取 消</el-button>
                <el-button type="primary" @click="handleBindOrgSubmit" :loading="orgLoading" class="submit-btn">
                    {{ orgLoading ? '提交中...' : '确 定' }}
                </el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import {
    getUserList,
    addUser,
    updateUser,
    deleteUser,
    getRoleList,
    getUserRoles,
    bindUserRoles,
    getUserAssetList,
    getAvailableAssets,
    bindUserAsset,
    unbindUserAsset,
    getUserBoundAssetIds,
    getTenantList,
    getUserOrgAuth,
    bindUserOrgAuth,
    getBankOrgPath,
    getSubOrgList,
    getModuleListEnabled,
    getAssetTypeList
} from '@/api/modules'
export default {
    name: 'UserManagement',
    data() {
        return {
            tableData: [],
            tableLoading: false,
            pageNum: 1,
            pageSize: 10,
            total: 0,
            searchForm: {
                username: '',
                moduleCode: ''
            },
            dialogVisible: false,
            dialogType: 'add',
            dialogTitle: '新增用户',
            submitLoading: false,
            form: {
                id: null,
                staffId: '',
                username: '',
                password: '',
                status: 1
            },
            rules: {
                id: [{
                    required: true,
                    message: '请输入用户ID',
                    trigger: 'blur'
                }],
                staffId: [{
                    required: true,
                    message: '请输入职工ID',
                    trigger: 'blur'
                }],
                username: [{
                    required: true,
                    message: '请输入用户名',
                    trigger: 'blur'
                }, {
                    validator: (rule, value, callback) => {
                        if (value && value.length < 2) {
                            callback(new Error('用户名至少2个字符'))
                        } else {
                            callback()
                        }
                    },
                    trigger: 'blur'
                }],
                password: [{
                    required: true,
                    message: '请输入密码',
                    trigger: 'blur'
                }, {
                    min: 6,
                    message: '密码长度至少6位',
                    trigger: 'blur'
                }]
            },
            roleDialogVisible: false,
            roleLoading: false,
            currentUserId: null,
            // 绑定角色弹窗内的变量
            roleDialogModuleCode: 'bi_workstation',
            roleDialogTenantCode: null,
            roleDialogTenantList: [],
            roleDialogRoles: [],
            selectedRoles: [],
            // 资产管理弹窗
            assetDialogVisible: false,
            currentAssetUser: null,
            assetModuleCode: '',             // 选中的模块编码
            assetTypeId: null,               // 选中的资产类型ID
            assetTenantCode: null,             // 选中的租户编码
            assetModules: [],                // 弹窗内可选模块列表（从接口加载）
            assetModuleIsMultiTenant: false, // 当前选中模块是否多租户
            assetTypeList: [],               // 当前模块下的资产类型列表
            assetTenantList: [],             // 租户列表
            // 已绑定资产列表
            boundAssetList: [],
            boundAssetLoading: false,
            // 可选资产列表
            availableAssetList: [],
            availableAssetLoading: false,
            selectedAvailableAssets: [],
            // 授权机构弹窗
            orgDialogVisible: false,
            orgLoading: false,
            currentOrgUserId: null,
            orgDialogModuleCode: 'bi_workstation',
            orgDialogTenantCode: null,
            orgDialogTenantList: [],
            orgDialogModules: [],
            rootOrgCode: '99H999',
            orgTreeData: [],
            orgTreeProps: { label: 'name', children: 'children' },
            selectedOrgNode: null
        }
    },
    computed: {
        currentModuleCode() {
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
        needSelectTenant() {
            const current = (this.orgDialogModules || []).find(item => item.code === this.orgDialogModuleCode)
            return !!(current && current.multiTenant === 1)
        },
        /** 绑定角色弹窗：当前选中模块是否多租户（与模块管理数据一致） */
        roleDialogNeedSelectTenant() {
            const current = (this.orgDialogModules || []).find(item => item.code === this.roleDialogModuleCode)
            return !!(current && current.multiTenant === 1)
        }
    },
    mounted() {
        this.loadData()
    },
    watch: {
        async roleDialogVisible(val) {
            if (!val) return
            // 从模块管理接口拉取已启用模块，供下拉框使用（与授权机构弹窗同源）
            await this.loadOrgModules()
            const preferred = this.orgDialogModules.find(item => item.code === 'bi_workstation')
            this.roleDialogModuleCode = preferred
                ? preferred.code
                : (this.orgDialogModules[0] && this.orgDialogModules[0].code) || ''
            this.roleDialogTenantCode = null
            this.roleDialogTenantList = []
            this.roleDialogRoles = []
            this.selectedRoles = []
            if (this.roleDialogNeedSelectTenant) {
                await this.loadRoleDialogTenants()
            }
            this.loadRoleDialogRoles()
            this.loadUserBoundRoles()
        }
    },
    methods: {
        loadData() {
            this.tableLoading = true
            getUserList({
                pageNum: this.pageNum,
                pageSize: this.pageSize,
                username: this.searchForm.username
            }).then(res => {
                this.tableData = res.data.records || []
                this.total = res.data.total || 0
            }).finally(() => {
                this.tableLoading = false
            })
        },
        // 加载租户列表（所有多租户模块共用同一套租户）
        loadRoleDialogTenants() {
            return getTenantList({}).then(res => {
                this.roleDialogTenantList = res.data || []
                if (this.roleDialogTenantList.length > 0) {
                    this.roleDialogTenantCode = this.roleDialogTenantList[0].tenantCode
                } else {
                    this.roleDialogTenantCode = null
                }
            })
        },
        // 根据模块加载角色列表
        loadRoleDialogRoles() {
            if (!this.roleDialogModuleCode) {
                this.roleDialogRoles = []
                return
            }
            if (this.roleDialogNeedSelectTenant) {
                if (this.roleDialogTenantCode) {
                    getRoleList({
                        moduleCode: this.roleDialogModuleCode,
                        tenantCode: this.roleDialogTenantCode
                    }).then(res => {
                        this.roleDialogRoles = res.data.records || []
                    })
                } else {
                    this.roleDialogRoles = []
                }
            } else {
                getRoleList({ moduleCode: this.roleDialogModuleCode }).then(res => {
                    this.roleDialogRoles = res.data.records || []
                })
            }
        },
        // 绑定角色弹窗中模块切换
        handleRoleModuleChange() {
            if (this.roleDialogNeedSelectTenant) {
                this.loadRoleDialogTenants().then(() => {
                    this.loadRoleDialogRoles()
                    this.loadUserBoundRoles()
                })
            } else {
                this.roleDialogTenantCode = null
                this.roleDialogTenantList = []
                this.loadRoleDialogRoles()
                this.loadUserBoundRoles()
            }
            this.selectedRoles = []
        },
        // 绑定角色弹窗中租户切换
        handleRoleTenantChange() {
            this.loadRoleDialogRoles()
            this.loadUserBoundRoles()
            this.selectedRoles = []
        },
        handleSearch() {
            this.pageNum = 1
            this.loadData()
        },
        handleReset() {
            this.searchForm = { username: '' }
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
            this.dialogTitle = '新增用户'
            this.form = { id: null, staffId: '', username: '', password: '', status: 1 }
            this.dialogVisible = true
        },
        handleEdit(row) {
            this.dialogType = 'edit'
            this.dialogTitle = '编辑用户'
            this.form = { ...row, password: '' }
            this.dialogVisible = true
        },
        handleSubmit() {
            this.$refs.form.validate(valid => {
                if (valid) {
                    this.submitLoading = true
                    const fn = this.dialogType === 'add' ? addUser : updateUser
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
            this.$confirm('确定删除该用户吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                customClass: 'modern-confirm'
            }).then(() => {
                deleteUser(row.id).then(() => {
                    this.$message.success('删除成功')
                    this.loadData()
                })
            }).catch(() => { })
        },
        handleBindRole(row) {
            this.currentUserId = row.id
            this.roleDialogVisible = true
        },
        // 加载用户当前已绑定的角色
        loadUserBoundRoles() {
            if (!this.currentUserId || !this.roleDialogModuleCode) {
                this.selectedRoles = []
                return
            }
            const params = {
                moduleCode: this.roleDialogModuleCode
            }
            if (this.roleDialogNeedSelectTenant && this.roleDialogTenantCode) {
                params.tenantCode = this.roleDialogTenantCode
            }
            getUserRoles(this.currentUserId, params).then(res => {
                this.selectedRoles = res.data || []
            })
        },
        handleBindRoleSubmit() {
            if (!this.roleDialogModuleCode) {
                this.$message.warning('暂无可用模块或请先选择模块')
                return
            }
            if (this.roleDialogNeedSelectTenant && !this.roleDialogTenantCode) {
                this.$message.warning('请先选择租户')
                return
            }
            this.roleLoading = true
            const data = {
                roleCodes: this.selectedRoles,
                moduleCode: this.roleDialogModuleCode
            }
            if (this.roleDialogNeedSelectTenant && this.roleDialogTenantCode) {
                data.tenantCode = this.roleDialogTenantCode
            }
            bindUserRoles(this.currentUserId, data).then(() => {
                this.$message.success('绑定成功')
                this.roleDialogVisible = false
            }).finally(() => {
                this.roleLoading = false
            })
        },
        handleRoleDialogClosed() {
            this.roleDialogModuleCode = 'bi_workstation'
            this.roleDialogTenantCode = null
            this.roleDialogTenantList = []
            this.roleDialogRoles = []
            this.selectedRoles = []
        },
        // ==================== 授权机构相关方法 ====================
        async handleBindOrg(row) {
            this.currentOrgUserId = row.id
            this.orgDialogVisible = true
            this.orgDialogModuleCode = ''
            this.orgDialogTenantCode = null
            this.orgDialogTenantList = []
            this.orgDialogModules = []
            this.selectedOrgNode = null

            await this.loadOrgModules()
            // 默认优先选择 BI工作台，不存在则选择首项
            const preferred = this.orgDialogModules.find(item => item.code === 'bi_workstation')
            if (preferred) {
                this.orgDialogModuleCode = preferred.code
            } else if (this.orgDialogModules.length > 0) {
                this.orgDialogModuleCode = this.orgDialogModules[0].code
            }

            await this.loadOrgTree()
            if (this.orgDialogModuleCode) {
                await this.handleOrgModuleChange()
            }
        },
        async loadOrgModules() {
            const res = await getModuleListEnabled()
            const list = res.data || []
            this.orgDialogModules = list.map(item => ({
                code: item.moduleCode,
                label: item.moduleName,
                multiTenant: item.multiTenant
            }))
        },
        async loadOrgTree() {
            let rootName = this.rootOrgCode
            try {
                const rootRes = await getBankOrgPath(this.rootOrgCode)
                const rootPath = rootRes.data || []
                if (rootPath.length > 0) {
                    rootName = rootPath[rootPath.length - 1].name || this.rootOrgCode
                }
            } catch (e) {}

            this.orgTreeData = [{
                id: this.rootOrgCode,
                code: this.rootOrgCode,
                name: rootName,
                level: 1
            }]
        },
        async loadSubOrgTree(node, resolve) {
            try {
                if (node.level === 0) {
                    resolve(this.orgTreeData)
                    return
                }
                const res = await getSubOrgList(node.data.id)
                resolve((res.data || []).map(item => ({ ...item, leaf: false })))
            } catch (e) {
                console.error('加载子机构失败', e)
                resolve([])
            }
        },
        async handleOrgModuleChange() {
            this.selectedOrgNode = null
            if (this.needSelectTenant) {
                const tenantRes = await getTenantList({})
                this.orgDialogTenantList = tenantRes.data || []
                this.orgDialogTenantCode = this.orgDialogTenantList.length > 0 ? this.orgDialogTenantList[0].tenantCode : null
            } else {
                this.orgDialogTenantCode = null
                this.orgDialogTenantList = []
            }
            await this.loadCurrentOrgAuth()
        },
        async handleOrgTenantChange() {
            this.selectedOrgNode = null
            await this.loadCurrentOrgAuth()
        },
        async loadCurrentOrgAuth() {
            if (!this.currentOrgUserId || !this.orgDialogModuleCode) return
            const params = { moduleCode: this.orgDialogModuleCode }
            if (this.needSelectTenant && this.orgDialogTenantCode) {
                params.tenantCode = this.orgDialogTenantCode
            }

            const res = await getUserOrgAuth(this.currentOrgUserId, params)
            const currentAuthOrg = res.data
            if (currentAuthOrg && currentAuthOrg.id) {
                this.selectedOrgNode = currentAuthOrg
                this.$nextTick(() => {
                    if (this.$refs.orgSelectTree) {
                        this.$refs.orgSelectTree.setCurrentKey(currentAuthOrg.id)
                    }
                })
            } else if (this.$refs.orgSelectTree) {
                this.$refs.orgSelectTree.setCurrentKey(null)
            }
        },
        handleOrgNodeClick(node) {
            this.selectedOrgNode = node
        },
        async handleBindOrgSubmit() {
            if (!this.selectedOrgNode || !this.selectedOrgNode.id) {
                this.$message.warning('请选择授权机构')
                return
            }
            if (this.needSelectTenant && !this.orgDialogTenantCode) {
                this.$message.warning('请先选择租户')
                return
            }

            this.orgLoading = true
            try {
                const payload = {
                    moduleCode: this.orgDialogModuleCode,
                    orgId: this.selectedOrgNode.id
                }
                if (this.needSelectTenant) {
                    payload.tenantCode = this.orgDialogTenantCode
                }
                await bindUserOrgAuth(this.currentOrgUserId, payload)
                this.$message.success('授权机构保存成功')
                this.orgDialogVisible = false
            } finally {
                this.orgLoading = false
            }
        },
        handleOrgDialogClosed() {
            this.currentOrgUserId = null
            this.orgDialogModuleCode = 'bi_workstation'
            this.orgDialogTenantCode = null
            this.orgDialogTenantList = []
            this.orgDialogModules = []
            this.selectedOrgNode = null
            if (this.$refs.orgSelectTree) {
                this.$refs.orgSelectTree.setCurrentKey(null)
            }
        },
        handleDialogClosed() {
            this.$refs.form.resetFields()
        },
        // ==================== 资产管理相关方法 ====================
        async handleManageAsset(row) {
            this.currentAssetUser = row
            this.assetDialogVisible = true
            // 重置筛选条件
            this.assetModuleCode = ''
            this.assetTypeId = null
            this.assetTenantCode = null
            this.assetModules = []
            this.assetModuleIsMultiTenant = false
            this.assetTypeList = []
            this.assetTenantList = []
            this.boundAssetList = []
            this.availableAssetList = []
            this.selectedAvailableAssets = []
            // 加载模块列表
            await this.loadAssetModules()
        },
        // 加载弹窗内模块列表
        async loadAssetModules() {
            const res = await getModuleListEnabled()
            const list = res.data || []
            this.assetModules = list.map(item => ({
                code: item.moduleCode,
                label: item.moduleName,
                multiTenant: item.multiTenant
            }))
        },
        // 资产管理弹窗 - 模块切换
        async handleAssetModuleChange() {
            this.assetTypeId = null
            this.assetTenantCode = null
            this.assetTypeList = []
            this.assetTenantList = []
            this.boundAssetList = []
            this.availableAssetList = []
            this.selectedAvailableAssets = []
            if (!this.assetModuleCode) {
                this.assetModuleIsMultiTenant = false
                return
            }
            // 判断是否多租户
            const selected = this.assetModules.find(item => item.code === this.assetModuleCode)
            this.assetModuleIsMultiTenant = !!(selected && selected.multiTenant === 1)
            // 加载资产类型
            await this.loadAssetTypes()
            // 如果是多租户模块，加载租户列表
            if (this.assetModuleIsMultiTenant) {
                await this.loadAssetTenants()
            }
        },
        // 加载资产类型列表
        async loadAssetTypes() {
            if (!this.assetModuleCode) return
            const res = await getAssetTypeList(this.assetModuleCode)
            this.assetTypeList = res.data || []
        },
        // 加载租户列表（资产管理弹窗用）
        async loadAssetTenants() {
            const res = await getTenantList({})
            this.assetTenantList = res.data || []
        },
        // 资产管理弹窗 - 资产类型切换
        handleAssetTypeChange() {
            this.loadAssetData()
        },
        // 资产管理弹窗 - 租户切换
        handleAssetTenantChange() {
            this.loadAssetData()
        },
        // 统一加载资产数据（已绑定 + 可选）
        loadAssetData() {
            if (!this.assetModuleCode) return
            this.loadBoundAssets()
            this.loadAvailableAssets()
        },
        // 加载已绑定资产
        loadBoundAssets() {
            if (!this.currentAssetUser || !this.assetModuleCode) return
            this.boundAssetLoading = true
            const params = {
                userId: this.currentAssetUser.id,
                moduleCode: this.assetModuleCode,
                pageNum: 1,
                pageSize: 100
            }
            if (this.assetTypeId) {
                params.typeId = this.assetTypeId
            }
            if (this.assetModuleIsMultiTenant && this.assetTenantCode) {
                params.tenantCode = this.assetTenantCode
            }
            getUserAssetList(params).then(res => {
                this.boundAssetList = res.data?.records || res.data || []
            }).finally(() => {
                this.boundAssetLoading = false
            })
        },
        // 加载可选资产
        loadAvailableAssets() {
            if (!this.currentAssetUser || !this.assetModuleCode) return
            this.availableAssetLoading = true
            const params = {
                moduleCode: this.assetModuleCode,
                userId: this.currentAssetUser.id
            }
            if (this.assetTypeId) {
                params.typeId = this.assetTypeId
            }
            if (this.assetModuleIsMultiTenant && this.assetTenantCode) {
                params.tenantCode = this.assetTenantCode
            }
            getAvailableAssets(params).then(res => {
                const boundIds = this.boundAssetList.map(item => item.assetId)
                this.availableAssetList = (res.data || []).filter(item => !boundIds.includes(item.id))
            }).finally(() => {
                this.availableAssetLoading = false
            })
        },
        // 可选资产选择变化
        handleAvailableSelectionChange(selection) {
            this.selectedAvailableAssets = selection
        },
        // 绑定选中的资产
        handleBindAssets() {
            if (this.selectedAvailableAssets.length === 0) {
                this.$message.warning('请选择要绑定的资产')
                return
            }
            const assetIds = this.selectedAvailableAssets.map(item => item.id)
            const data = {
                userId: this.currentAssetUser.id,
                moduleCode: this.assetModuleCode,
                assetIds: assetIds
            }
            if (this.assetTypeId) {
                data.typeId = this.assetTypeId
            }
            if (this.assetModuleIsMultiTenant && this.assetTenantCode) {
                data.tenantCode = this.assetTenantCode
            }
            bindUserAssets(data).then(() => {
                this.$message.success('绑定成功')
                this.selectedAvailableAssets = []
                this.loadAssetData()
            }).catch(err => {
                this.$message.error(err.msg || '绑定失败')
            })
        },
        // 解绑资产
        handleUnbindAsset(row) {
            this.$confirm('确定解绑该资产吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                customClass: 'modern-confirm'
            }).then(() => {
                unbindUserAsset(row.id).then(() => {
                    this.$message.success('解绑成功')
                    this.loadAssetData()
                }).catch(err => {
                    this.$message.error(err.msg || '解绑失败')
                })
            }).catch(() => { })
        },
        // 弹窗关闭
        handleAssetDialogClosed() {
            this.currentAssetUser = null
            this.assetModuleCode = ''
            this.assetTypeId = null
            this.assetTenantCode = null
            this.assetModules = []
            this.assetModuleIsMultiTenant = false
            this.assetTypeList = []
            this.assetTenantList = []
            this.boundAssetList = []
            this.availableAssetList = []
            this.selectedAvailableAssets = []
        }
    }
}
</script>

<style scoped>
.user-management {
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
    border: 1px solid #C9CDD4;
    width: 200px;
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

::v-deep .modern-table .el-table__row:hover>td {
    background: #F9FAFB !important;
}

::v-deep .modern-table .el-table__row--striped>td {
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

::v-deep .pagination-container .el-pagination {
    font-weight: 500;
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

/* 角色选择 */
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

.role-checkbox-group {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

::v-deep .role-checkbox {
    padding: 8px 16px;
    border-radius: 6px;
    border: 1px solid #E2E8F0;
    margin: 0;
    transition: all 0.2s ease;
}

::v-deep .role-checkbox:hover {
    border-color: #3672E0;
    background: #F8F9FA;
}

::v-deep .role-checkbox.is-checked {
    border-color: #3672E0;
    background: rgba(54, 114, 224, 0.1);
}

.empty-role-tip {
    padding: 20px 0;
}

/* 状态标签 - 科技蓝/浅灰风格 */
.status-tag {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
    transition: all 0.2s ease;
    border: 1px solid;
}

/* 启用状态 - 科技蓝 */
.status-tag--active {
    background: #E6F4FF;
    color: #165DFF;
    border-color: #B6D8FF;
}

.status-tag--active:hover {
    background: #D0E8FF;
}

/* 禁用状态 - 浅灰 */
.status-tag--inactive {
    background: #F5F7FA;
    color: #86909C;
    border-color: #E5E7EB;
}

.status-tag--inactive:hover {
    background: #EEF0F2;
}

/* 加载动画 */
.fade-in {
    animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* ==================== 资产管理样式 ==================== */

/* 资产管理弹窗 */
.asset-dialog ::v-deep .el-dialog {
    border-radius: 8px;
    box-shadow: 0 8px 40px rgba(0, 0, 0, 0.12);
}

/* 资产头部区域 */
.asset-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #F8F9FA;
    border-radius: 6px;
    margin-bottom: 16px;
}

.filter-row {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    width: 100%;
}

.filter-item {
    display: flex;
    align-items: center;
    gap: 8px;
}

.filter-label {
    color: #4E5969;
    font-weight: 500;
    font-size: 14px;
    white-space: nowrap;
}

/* 资产绑定容器 */
.asset-bind-container {
    display: flex;
    gap: 16px;
}

.asset-panel {
    flex: 1;
    border: 1px solid #E5E6EB;
    border-radius: 6px;
    overflow: hidden;
}

.panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: #F5F7FA;
    border-bottom: 1px solid #E5E6EB;
    font-weight: 500;
    color: #4E5969;
}

.selected-tip {
    font-size: 12px;
    color: #1677FF;
    font-weight: normal;
}

.count-tip {
    font-size: 12px;
    color: #909399;
    font-weight: normal;
}

/* 资产表格 */
.asset-table {
    width: 100%;
}

::v-deep .asset-table .el-table__header th {
    background: #F8F9FA !important;
    color: #606266 !important;
    font-weight: 600;
}

::v-deep .asset-table .el-table__row {
    height: 40px;
}

::v-deep .asset-table .el-table__row:hover>td {
    background: #F8FAFC !important;
}

/* 绑定操作按钮 */
.bind-actions {
    padding: 12px 16px;
    border-top: 1px solid #E5E6EB;
    text-align: right;
}

/* 空状态提示 */
.empty-tip {
    text-align: center;
    padding: 40px 0;
    color: #909399;
}

.empty-tip i {
    font-size: 48px;
    color: #C0C4CC;
    margin-bottom: 16px;
    display: block;
}

.empty-tip p {
    font-size: 14px;
    margin: 0;
}

/* 操作列按钮间距 */
.table-actions .el-button+.el-button {
    margin-left: 8px;
}

.org-select-tree {
    border: 1px solid #E5E6EB;
    border-radius: 6px;
    padding: 8px;
    max-height: 320px;
    overflow: auto;
}

.tree-node {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.tree-node-level {
    color: #86909C;
    font-size: 12px;
}
</style>
