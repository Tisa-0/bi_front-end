<template>
    <div class="flow-my-approval-container">
        <!-- 卡片容器 -->
        <div class="card-container">
            <div class="card-header">
                <span class="card-title">
                    <i class="el-icon-s-finance"></i>
                    我的审批
                </span>
                <div class="filter-controls">
                    <el-select v-model="filterModuleCode" placeholder="选择模块" clearable style="width: 150px; margin-right: 10px;"
                        @change="handleModuleChange">
                        <el-option v-for="mod in moduleList" :key="mod.moduleCode" :label="mod.moduleName" :value="mod.moduleCode"></el-option>
                    </el-select>
                    <el-select v-model="filterFlowId" placeholder="选择流程" clearable style="width: 180px; margin-right: 10px;"
                        @change="loadMyApproval">
                        <el-option v-for="flow in flowList" :key="flow.id" :label="flow.flowName" :value="flow.id"></el-option>
                    </el-select>
                    <el-select v-model="filterTenantId" placeholder="选择租户" clearable style="width: 150px;"
                        v-if="filterModuleCode === 'C'" @change="loadMyApproval">
                        <el-option v-for="tenant in tenantList" :key="tenant.id" :label="tenant.tenantName" :value="tenant.id"></el-option>
                    </el-select>
                </div>
            </div>

            <el-tabs v-model="activeTab" @tab-click="handleTabClick" class="modern-tabs">
                <el-tab-pane label="待处理" name="0"></el-tab-pane>
                <el-tab-pane label="已处理" name="1"></el-tab-pane>
            </el-tabs>

            <!-- 表格 -->
            <el-table :data="approvalList" v-loading="tableLoading" class="modern-table" stripe>
                <el-table-column prop="flowName" label="流程名称" min-width="120"></el-table-column>
                <el-table-column prop="instanceName" label="实例名称" min-width="150"></el-table-column>
                <el-table-column prop="nodeName" label="审批节点" width="120"></el-table-column>
                <el-table-column prop="applicantName" label="申请人" width="100"></el-table-column>
                <el-table-column prop="createTime" label="到达时间" width="170">
                    <template slot-scope="scope">{{ formatDate(scope.row.createTime) }}</template>
                </el-table-column>
                <el-table-column prop="executeTime" label="处理时间" width="170" v-if="activeTab === '1'">
                    <template slot-scope="scope">{{ formatDate(scope.row.executeTime) }}</template>
                </el-table-column>
                <el-table-column prop="action" label="处理结果" width="100" v-if="activeTab === '1'">
                    <template slot-scope="scope">
                        <el-tag :type="scope.row.action === 'approve' ? 'success' : 'danger'" size="small">
                            {{ scope.row.action === 'approve' ? '通过' : '驳回' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="220" fixed="right">
                    <template slot-scope="scope">
                        <div class="table-actions">
                            <el-button size="mini" type="text" icon="el-icon-view"
                                @click="viewDetail(scope.row)">详情</el-button>
                            <template v-if="activeTab === '0'">
                                <el-button size="mini" type="text" icon="el-icon-check" class="approve-btn"
                                    @click="approve(scope.row, 'approve')">通过</el-button>
                                <el-button size="mini" type="text" icon="el-icon-close" class="reject-btn"
                                    @click="approve(scope.row, 'reject')">驳回</el-button>
                            </template>
                        </div>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <el-pagination
                v-if="total > 0"
                style="margin-top: 20px; text-align: right;"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="pagination.pageNum"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="pagination.pageSize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total">
            </el-pagination>

            <el-empty v-if="approvalList.length === 0 && !tableLoading"
                :description="activeTab === '0' ? '暂无待处理任务' : '暂无已处理任务'"></el-empty>
        </div>

        <!-- 审批弹窗 -->
        <el-dialog :title="approveForm.action === 'approve' ? '审批通过' : '审批驳回'" :visible.sync="dialogVisible"
            width="450px" class="modern-dialog" :close-on-click-modal="false">
            <el-form :model="approveForm" label-width="80px" class="modern-form">
                <el-form-item label="审批意见">
                    <el-input type="textarea" v-model="approveForm.comment" rows="4"
                        placeholder="请输入审批意见（必填）"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="dialogVisible = false" class="cancel-btn">取消</el-button>
                <el-button type="primary" @click="submitApprove" :loading="submitLoading" class="submit-btn">
                    {{ submitLoading ? '提交中...' : '确认' }}
                </el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import { myApproval, approveFlow as apiApproveFlow, listFlowDefinition } from '@/api/flow'
import { getModuleList } from '@/api/modules'
import { getTenantList } from '@/api/tenant'

export default {
    name: 'FlowMyApproval',
    data() {
        return {
            activeTab: '0',
            approvalList: [],
            tableLoading: false,
            // 分页
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            total: 0,
            // 模块筛选
            moduleList: [],
            filterModuleCode: '',
            // 流程筛选
            flowList: [],
            filterFlowId: null,
            // 租户筛选
            tenantList: [],
            filterTenantId: null,
            dialogVisible: false,
            submitLoading: false,
            approveForm: {
                taskId: '',
                action: '',
                comment: ''
            }
        }
    },
    mounted() {
        this.loadModuleList()
        this.loadFlowList()
        this.loadTenantList()
        this.loadMyApproval()
    },
    methods: {
        // 加载流程列表
        async loadFlowList() {
            try {
                const res = await listFlowDefinition()
                this.flowList = res.data || []
            } catch (error) {
                console.error('加载流程列表失败', error)
                this.flowList = []
            }
        },
        // 加载租户列表
        async loadTenantList() {
            try {
                const res = await getTenantList()
                this.tenantList = res.data || []
            } catch (error) {
                console.error('加载租户列表失败', error)
                this.tenantList = []
            }
        },
        // Tab切换
        handleTabClick() {
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },
        // 模块选择变化时
        handleModuleChange() {
            // 重置流程和租户筛选
            this.filterFlowId = null
            this.filterTenantId = null
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },
        // 分页大小变化
        handleSizeChange(val) {
            this.pagination.pageSize = val
            this.loadMyApproval()
        },
        // 当前页变化
        handleCurrentChange(val) {
            this.pagination.pageNum = val
            this.loadMyApproval()
        },
        async loadModuleList() {
            try {
                const res = await getModuleList()
                this.moduleList = res.data || []
            } catch (error) {
                console.error('加载模块列表失败', error)
            }
        },
        async loadMyApproval() {
            this.tableLoading = true
            try {
                const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
                const res = await myApproval(
                    userId,
                    parseInt(this.activeTab),
                    this.filterModuleCode || null,
                    this.filterTenantId || null,
                    this.filterFlowId || null,
                    this.pagination.pageNum,
                    this.pagination.pageSize
                )
                if (res.code === 200) {
                    this.approvalList = res.data?.records || res.data?.list || []
                    this.total = res.data?.total || 0
                }
            } catch (error) {
                this.$message.error('加载数据失败')
                this.approvalList = []
                this.total = 0
            } finally {
                this.tableLoading = false
            }
        },

        viewDetail(row) {
            this.$router.push({
                path: '/flow/instance/detail',
                query: { instanceId: row.instanceId }
            })
        },

        approve(row, action) {
            this.approveForm.taskId = row.id
            this.approveForm.action = action
            this.approveForm.comment = ''
            this.dialogVisible = true
        },

        async submitApprove() {
            this.submitLoading = true
            try {
                const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
                await apiApproveFlow({
                    taskId: this.approveForm.taskId,
                    action: this.approveForm.action,
                    comment: this.approveForm.comment,
                    userId: userId
                })

                this.dialogVisible = false
                this.loadMyApproval()
                this.$message.success(this.approveForm.action === 'approve' ? '审批通过' : '审批驳回')
            } catch (error) {
                this.$message.error('操作失败')
            } finally {
                this.submitLoading = false
            }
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
        }
    }
}
</script>

<style scoped>
.flow-my-approval-container {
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
    flex-wrap: wrap;
    gap: 10px;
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

.filter-controls {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
}

/* Tabs样式 */
.modern-tabs {
    margin-bottom: 20px;
}

::v-deep .modern-tabs .el-tabs__item {
    font-size: 14px;
    color: #64748B;
}

::v-deep .modern-tabs .el-tabs__item.is-active {
    color: #3672E0;
    font-weight: 600;
}

::v-deep .modern-tabs .el-tabs__active-bar {
    background-color: #3672E0;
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

.table-actions .approve-btn:hover {
    color: #52B987;
}

.table-actions .reject-btn:hover {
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
