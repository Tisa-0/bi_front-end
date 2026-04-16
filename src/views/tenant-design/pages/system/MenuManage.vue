<template>
    <div class="design-page">
        <div class="design-header">
            <h2>菜单管理</h2>
            <!-- 租户切换器 -->
            <div class="tenant-selector">
                <el-select v-model="currentTenantCode" placeholder="请选择租户" filterable @change="handleTenantChange"
                    :loading="tenantLoading" :disabled="tenantList.length === 0">
                    <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName"
                        :value="tenant.tenantCode"></el-option>
                </el-select>
            </div>
        </div>
        <div class="design-content">
            <el-card class="design-card">
                <!-- 工具栏 -->
                <div class="card-header">
                    <span class="card-title">
                        <i class="el-icon-menu"></i>
                        产品智能定制菜单 - {{ currentTenantName }}
                    </span>
                    <div class="header-actions">
                        <el-button type="warning" icon="el-icon-refresh" @click="handleSyncAllTenant" class="sync-btn">
                            同步结构到所有租户
                        </el-button>
                        <el-button type="primary" icon="el-icon-plus" @click="handleAdd" class="add-btn">新增菜单</el-button>
                    </div>
                </div>

                <!-- 提示信息 -->
                <div class="tips-box">
                    <i class="el-icon-info"></i>
                    <span>提示：修改菜单名称/路径/组件/排序将对所有租户生效；修改状态仅对当前租户【{{ currentTenantName }}】生效</span>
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
                            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0"
                                active-color="#3672E0" @change="handleStatusChange(scope.row)"></el-switch>
                        </template>
                    </el-table-column>
                    <el-table-column label="操作" width="280" fixed="right">
                        <template slot-scope="scope">
                            <div class="table-actions">
                                <el-button size="mini" type="text" icon="el-icon-plus"
                                    @click="handleAddChild(scope.row)">添加子菜单</el-button>
                                <el-button size="mini" type="text" icon="el-icon-edit"
                                    @click="handleEdit(scope.row)">编辑</el-button>
                                <el-button size="mini" type="text" icon="el-icon-delete" class="delete-btn"
                                    @click="handleDelete(scope.row)">删除</el-button>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </el-card>
        </div>

        <!-- 新增/编辑弹窗 -->
        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="650px" class="modern-dialog"
            :close-on-click-modal="false" @closed="handleDialogClosed">
            <el-form :model="form" :rules="rules" ref="form" label-width="100px" class="modern-form">
                <el-form-item label="所属模块" prop="moduleCode">
                    <el-select v-model="form.moduleCode" placeholder="请选择模块" style="width: 100%" @change="handleModuleChange">
                        <el-option v-for="module in moduleList" :key="module.moduleCode" :label="module.moduleName" :value="module.moduleCode"></el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="父级菜单" prop="parentId">
                    <el-cascader v-model="parentIdPath" :options="menuTreeOptions"
                        :props="{ expandTrigger: 'hover', label: 'menuName', value: 'menuId', checkStrictly: true, emitPath: false }"
                        placeholder="选择父菜单（顶级菜单请留空）" clearable style="width: 100%">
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
            </el-form>
            <div class="dialog-tips">
                <i class="el-icon-warning"></i>
                <span>保存后将同步更新所有租户的菜单结构，仅状态字段保持独立</span>
            </div>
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
    getProductCustomMenuList,
    getProductCustomMenuTreeOptions,
    updateProductCustomMenu,
    deleteProductCustomMenu,
    saveProductCustomMenu,
    syncProductCustomMenu,
    initTenantMenuStatus,
    getTenantList,
    getModuleList
} from '@/api/modules'

export default {
    name: 'MenuManage',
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
            // 模块列表
            moduleList: [],
            form: {
                menuId: null,
                parentId: 0,
                menuName: '',
                path: '',
                component: '',
                sort: 0,
                status: 1,
                moduleCode: ''
            },
            rules: {
                moduleCode: [{
                    required: true,
                    message: '请选择所属模块',
                    trigger: 'change'
                }],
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
        // 当前租户名称
        currentTenantName() {
            if (!this.currentTenantCode) return '请选择租户'
            const tenant = this.tenantList.find(t => t.tenantCode === this.currentTenantCode)
            return tenant ? tenant.tenantName : '未知租户'
        },
        // 获取所有租户ID列表
        allTenantCodes() {
            return this.tenantList.map(t => t.tenantCode)
        }
    },
    mounted() {
        this.loadModuleList()
        this.loadTenantList()
        // 监听租户切换事件
        this.$bus && this.$bus.$on('tenant-change', this.handleExternalTenantChange)
    },
    beforeDestroy() {
        // 移除事件监听
        this.$bus && this.$bus.$off('tenant-change', this.handleExternalTenantChange)
    },
    methods: {
        // 加载租户列表
        async loadTenantList() {
            this.tenantLoading = true
            try {
                const res = await getTenantList()
                // 兼容不同的返回结构
                this.tenantList = res.data || res || []

                // 如果没有选中租户且有租户列表，默认选中第一个
                if (!this.currentTenantCode && this.tenantList.length > 0) {
                    this.currentTenantCode = this.tenantList[0].tenantCode
                    // 为租户初始化菜单状态（如不存在）
                    await this.initTenantMenuStatusIfNeeded(this.currentTenantCode)
                    this.loadData()
                    this.loadMenuTreeOptions()
                } else if (this.currentTenantCode) {
                    // 确保当前租户有菜单状态
                    await this.initTenantMenuStatusIfNeeded(this.currentTenantCode)
                    this.loadData()
                    this.loadMenuTreeOptions()
                }
            } catch (error) {
                console.error('加载租户列表失败:', error)
                this.$message.error('加载租户列表失败')
            } finally {
                this.tenantLoading = false
            }
        },
        // 初始化租户菜单状态（如不存在）
        async initTenantMenuStatusIfNeeded(tenantCode) {
            try {
                await initTenantMenuStatus(tenantCode)
            } catch (error) {
                console.error('初始化租户菜单状态失败:', error)
            }
        },
        // 租户切换
        async handleTenantChange(tenantCode) {
            const tenant = this.tenantList.find(t => t.tenantCode === tenantCode)
            this.$message.success(`已切换至【${tenant ? tenant.tenantName : ''}】租户`)
            // 确保租户有菜单状态
            await this.initTenantMenuStatusIfNeeded(tenantCode)
            this.loadData()
            this.loadMenuTreeOptions()
        },
        // 加载模块列表
        async loadModuleList() {
            try {
                const res = await getModuleList()
                this.moduleList = res.data || res || []
                console.log('模块列表数据:', JSON.stringify(this.moduleList))
            } catch (error) {
                console.error('加载模块列表失败:', error)
                this.moduleList = []
            }
        },
        // 模块选择变化
        handleModuleChange(value) {
            console.log('选择的moduleCode:', value, '模块名称:', this.moduleList.find(m => m.moduleCode === value)?.moduleName)
        },
        // 外部触发的租户切换
        async handleExternalTenantChange(tenantCode) {
            if (tenantCode && tenantCode !== this.currentTenantCode) {
                this.currentTenantCode = tenantCode
                // 确保租户有菜单状态
                await this.initTenantMenuStatusIfNeeded(tenantCode)
                this.loadData()
                this.loadMenuTreeOptions()
            }
        },
        // 加载菜单数据（产品智能定制模块）
        loadData() {
            if (!this.currentTenantCode) {
                this.tableData = []
                return
            }
            this.tableLoading = true
            getProductCustomMenuList(this.currentTenantCode).then(res => {
                this.tableData = res.data || []
            }).finally(() => {
                this.tableLoading = false
            })
        },
        // 加载菜单树选项（产品智能定制模块）
        loadMenuTreeOptions() {
            if (!this.currentTenantCode) {
                this.menuTreeOptions = []
                return
            }
            getProductCustomMenuTreeOptions(this.currentTenantCode).then(res => {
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
            this.form = {
                menuId: null,
                parentId: 0,
                menuName: '',
                path: '',
                component: '',
                sort: 0,
                status: 1,
                moduleCode: ''
            }
            this.parentIdPath = null
            this.dialogVisible = true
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
                moduleCode: row.moduleCode || ''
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
                console.log('表单验证结果:', valid)
                console.log('表单数据:', JSON.stringify(this.form))
                if (valid) {
                    this.submitLoading = true
                    // 处理 parentId
                    this.form.parentId = this.parentIdPath === null ? 0 : this.parentIdPath

                    const handleSuccess = (isAdd) => {
                        this.$message.success(isAdd ? '新增成功（已同步到所有租户）' : '修改成功（已同步到所有租户）')
                        this.dialogVisible = false
                        this.loadData()
                        this.loadMenuTreeOptions()
                    }

                    if (this.dialogType === 'add') {
                        // 新增：创建全局记录并为所有租户生成状态记录
                        console.log('提交表单数据:', JSON.stringify(this.form))
                        saveProductCustomMenu(this.form, this.allTenantCodes).then(() => {
                            handleSuccess(true)
                        }).catch(err => {
                            if (err.message && err.message.includes('父菜单不能选择自身或子菜单')) {
                                this.$message.error(err.message)
                            } else {
                                this.$message.error(err.message || '新增失败')
                            }
                        }).finally(() => {
                            this.submitLoading = false
                        })
                    } else {
                        // 修改：结构字段全局生效
                        updateProductCustomMenu(this.form, this.currentTenantCode).then(() => {
                            handleSuccess(false)
                        }).catch(err => {
                            if (err.message && err.message.includes('父菜单不能选择自身或子菜单')) {
                                this.$message.error(err.message)
                            } else {
                                this.$message.error(err.message || '修改失败')
                            }
                        }).finally(() => {
                            this.submitLoading = false
                        })
                    }
                }
            })
        },
        handleDelete(row) {
            const hasChildren = row.children && row.children.length > 0
            const message = hasChildren
                ? `该菜单包含下级菜单，是否一并删除？（将删除所有租户的对应菜单）`
                : '确定删除该菜单吗？（将删除所有租户的对应菜单）'

            this.$confirm(message, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                customClass: 'modern-confirm'
            }).then(() => {
                deleteProductCustomMenu(row.menuId).then(() => {
                    this.$message.success('删除成功（已从所有租户中删除）')
                    this.loadData()
                    this.loadMenuTreeOptions()
                }).catch(err => {
                    this.$message.error(err.message || '删除失败')
                })
            }).catch(() => { })
        },
        // 修改菜单状态：仅对当前租户生效
        handleStatusChange(row) {
            // 仅传递 menuId 和 status，触发后端的"仅更新status"逻辑
            updateProductCustomMenu({
                menuId: row.menuId,
                status: row.status
            }, this.currentTenantCode).then(() => {
                this.$message.success('状态更新成功（仅当前租户）')
            }).catch(() => {
                // 如果失败，回滚状态
                row.status = row.status === 1 ? 0 : 1
            })
        },
        // 同步菜单结构到所有租户
        handleSyncAllTenant() {
            this.$confirm('确定要同步菜单结构到所有租户吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                syncProductCustomMenu().then(() => {
                    this.$message.success('同步成功，所有租户的菜单结构已更新')
                    this.loadData()
                }).catch(err => {
                    this.$message.error(err.message || '同步失败')
                })
            }).catch(() => { })
        },
        handleDialogClosed() {
            this.$refs.form.resetFields()
        }
    }
}
</script>

<style scoped>
.design-page {
    height: 100%;
}

.design-header {
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.design-header h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #334155;
}

/* 租户选择器 */
.tenant-selector {
    min-width: 200px;
}

.tenant-selector ::v-deep .el-select {
    width: 100%;
}

.design-card {
    min-height: 400px;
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

.header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
}

.add-btn {
    border-radius: 6px;
    padding: 10px 20px;
}

.sync-btn {
    border-radius: 6px;
    padding: 10px 20px;
}

/* 提示框 */
.tips-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: #f0f9ff;
    border: 1px solid #bae7ff;
    border-radius: 4px;
    margin-bottom: 16px;
    color: #1890ff;
    font-size: 14px;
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

/* 弹窗提示 */
.dialog-tips {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    background: #fffbe6;
    border: 1px solid #ffe58f;
    border-radius: 4px;
    margin-top: 16px;
    color: #faad14;
    font-size: 13px;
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
