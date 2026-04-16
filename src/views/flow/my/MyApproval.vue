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
                        <el-option v-for="mod in moduleList" :key="mod.code || mod.moduleCode" :label="mod.label || mod.moduleName" :value="mod.code || mod.moduleCode"></el-option>
                    </el-select>
                    <el-select v-model="filterTypeCode" placeholder="选择资产类型" clearable style="width: 150px; margin-right: 10px;"
                        :loading="assetTypeLoading" @change="handleAssetTypeChange">
                        <el-option v-for="t in assetTypeList" :key="t.typeCode" :label="t.typeName" :value="t.typeCode"></el-option>
                    </el-select>
                    <el-select v-model="filterFlowCode" placeholder="选择流程" clearable style="width: 180px; margin-right: 10px;"
                        @change="handleFlowChange">
                        <el-option v-for="flow in flowList" :key="flow.flowCode || flow.id" :label="flow.flowName" :value="flow.flowCode"></el-option>
                    </el-select>
                    <el-select v-model="filterNodeKey" placeholder="选择审批节点" clearable style="width: 150px; margin-right: 10px;"
                        :loading="flowNodeLoading" :disabled="!filterFlowCode" @change="loadMyApproval">
                        <el-option v-for="node in flowNodeOptions" :key="node.nodeKey" :label="node.nodeName" :value="node.nodeKey"></el-option>
                    </el-select>
                    <el-popover
                        placement="bottom-start"
                        :width="400"
                        trigger="click"
                        v-model="filterOrgPopoverVisible">
                        <div style="max-height: 300px; overflow-y: auto;">
                            <el-tree
                                :data="orgTree"
                                node-key="id"
                                lazy
                                :load="loadOrgTreeNodes"
                                :props="{ label: 'name', children: 'children' }"
                                :expand-on-click-node="false"
                                :default-expanded-keys="[rootOrgCode]"
                                @node-click="handleFilterOrgNodeClick">
                            </el-tree>
                        </div>
                        <el-input
                            slot="reference"
                            v-model="filterOrgName"
                            placeholder="选择机构"
                            clearable
                            style="width: 180px; margin-right: 10px;"
                            @clear="clearOrgFilter">
                        </el-input>
                    </el-popover>
                    <el-select v-model="filterOrgScope" placeholder="机构范围" clearable style="width: 130px; margin-right: 10px;"
                        :disabled="!filterOrgCode" @change="handleOrgScopeChange">
                        <el-option label="本级" value="self"></el-option>
                        <el-option label="下一级" value="next"></el-option>
                        <el-option label="下辖" value="all"></el-option>
                    </el-select>
                    <!-- 多租户模块显示租户选择器 -->
                    <el-select v-model="filterTenantCode" placeholder="选择租户" clearable style="width: 150px;"
                        v-if="isMultiTenantModule" @change="handleTenantChange">
                        <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName" :value="tenant.tenantCode"></el-option>
                    </el-select>
                </div>
            </div>

            <el-tabs v-model="activeTab" @tab-click="handleTabClick" class="modern-tabs">
                <el-tab-pane label="待处理" name="0"></el-tab-pane>
                <el-tab-pane label="已处理" name="1"></el-tab-pane>
                <!-- 【新增】业务执行中/失败状态 -->
                <el-tab-pane label="业务执行中" name="3">
                    <span slot="label">
                        <i class="el-icon-loading" style="margin-right: 4px;"></i>业务执行中
                    </span>
                </el-tab-pane>
                <el-tab-pane label="逻辑处理失败" name="4">
                    <span slot="label">
                        <i class="el-icon-warning" style="margin-right: 4px;"></i>逻辑处理失败
                    </span>
                </el-tab-pane>
            </el-tabs>

            <!-- 业务执行中提示 -->
            <el-alert v-if="activeTab === '3'" type="info" :closable="false" show-icon style="margin-bottom: 15px;">
                <template slot="title">
                    <i class="el-icon-info"></i>
                    审批已通过，正在等待外部业务模块执行完成。请稍候，模块执行完成后流程将自动流转。
                </template>
            </el-alert>

            <!-- 逻辑处理失败提示 -->
            <el-alert v-if="activeTab === '4'" type="warning" :closable="false" show-icon style="margin-bottom: 15px;">
                <template slot="title">
                    <i class="el-icon-warning"></i>
                    外部业务模块执行失败，可点击「重新审批」重试。
                </template>
            </el-alert>

            <!-- 表格 -->
            <el-table :data="approvalList" v-loading="tableLoading" class="modern-table" stripe>
                <el-table-column prop="flowName" label="流程名称" min-width="120"></el-table-column>
                <el-table-column prop="assetTypeName" label="资产类型" width="130"></el-table-column>
                <el-table-column prop="instanceName" label="实例名称" min-width="150"></el-table-column>
                <el-table-column prop="nodeName" label="审批节点" width="120"></el-table-column>
                <el-table-column prop="applicantName" label="申请人" width="100"></el-table-column>
                <el-table-column label="发起机构" min-width="140">
                    <template slot-scope="scope">
                        <span v-if="scope.row.sourceOrgId">{{ scope.row.sourceOrgName || scope.row.sourceOrgId }}</span>
                        <span v-else>-</span>
                    </template>
                </el-table-column>
                <el-table-column prop="tenantName" label="审批节点租户" width="130" v-if="showTenantColumn">
                    <template slot-scope="scope">{{ scope.row.tenantName || '-' }}</template>
                </el-table-column> 
                <el-table-column prop="createTime" label="到达时间" width="170">
                    <template slot-scope="scope">{{ formatDate(scope.row.createTime) }}</template>
                </el-table-column>
                <el-table-column prop="executeTime" label="处理时间" width="170" v-if="activeTab === '1'">
                    <template slot-scope="scope">{{ formatDate(scope.row.executeTime) }}</template>
                </el-table-column>
                <!-- 【新增】显示状态标签 -->
                <el-table-column prop="status" label="状态" width="130" v-if="activeTab === '3' || activeTab === '4'">
                    <template slot-scope="scope">
                        <el-tag :type="scope.row.status === 3 ? 'info' : 'danger'" size="small">
                            {{ getStatusText(scope.row.status) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <!-- 【新增】显示外部模块执行日志 -->
                <el-table-column prop="executeLog" label="执行日志" width="150" v-if="activeTab === '3' || activeTab === '4'">
                    <template slot-scope="scope">
                        <el-tooltip v-if="scope.row.executeLog" effect="dark" placement="top" :open-delay="300">
                            <div slot="content" class="log-tooltip-content">
                                <div v-for="(log, index) in parseExecuteLog(scope.row.executeLog)" :key="index" class="log-item">
                                    <span class="log-time">[{{ log.time }}]</span>
                                    <span class="log-text">{{ log.content }}</span>
                                </div>
                            </div>
                            <el-button type="text" size="mini" class="log-btn">
                                <i class="el-icon-document"></i> 查看日志
                            </el-button>
                        </el-tooltip>
                        <span v-else style="color: #c0c4cc;">无</span>
                    </template>
                </el-table-column>
                <el-table-column prop="action" label="处理结果" width="100" v-if="activeTab === '1'">
                    <template slot-scope="scope">
                        <el-tag :type="scope.row.action === 'approve' ? 'success' : 'danger'" size="small">
                            {{ scope.row.action === 'approve' ? '通过' : '驳回' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="280" fixed="right">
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
                            <!-- 【新增】逻辑处理失败时可重新审批 -->
                            <template v-if="activeTab === '4'">
                                <el-button size="mini" type="text" icon="el-icon-refresh" class="reset-btn"
                                    @click="handleResetTask(scope.row)">重新审批</el-button>
                            </template>
                            <!-- 【新增】业务执行中时可查看详情 -->
                            <template v-if="activeTab === '3'">
                                <el-button size="mini" type="text" icon="el-icon-refresh" @click="loadMyApproval">
                                    刷新状态
                                </el-button>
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
                :description="getEmptyDescription"></el-empty>
        </div>

        <!-- 审批弹窗 -->
        <el-dialog :title="approveForm.action === 'approve' ? '审批通过' : '审批驳回'" :visible.sync="dialogVisible"
            width="500px" class="modern-dialog" :close-on-click-modal="false">
            <el-form :model="approveForm" label-width="80px" class="modern-form">
                <el-form-item label="审批意见">
                    <el-input type="textarea" v-model="approveForm.comment" rows="4"
                        placeholder="请输入审批意见（可选）"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="dialogVisible = false" class="cancel-btn">取消</el-button>
                <el-button type="primary" @click="submitApprove" :loading="submitLoading" class="submit-btn">
                    {{ submitLoading ? '提交中...' : '确认' }}
                </el-button>
            </span>
        </el-dialog>

        <!-- 【新增】重新审批弹窗 -->
        <el-dialog title="重新审批" :visible.sync="resetDialogVisible"
            width="450px" class="modern-dialog" :close-on-click-modal="false">
            <el-form :model="resetForm" label-width="80px" class="modern-form">
                <el-alert title="外部模块执行失败，可以重新发起审批" type="warning" :closable="false" show-icon style="margin-bottom: 15px;">
                </el-alert>
                <el-form-item label="重置原因">
                    <el-input type="textarea" v-model="resetForm.reason" rows="3"
                        placeholder="请输入重置原因（可选）"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="resetDialogVisible = false" class="cancel-btn">取消</el-button>
                <el-button type="primary" @click="submitReset" :loading="resetLoading" class="submit-btn">
                    {{ resetLoading ? '提交中...' : '确认重置' }}
                </el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import { queryFlow, approveFlow as apiApproveFlow, listFlowDefinition, resetTaskStatus, getFlowDefinitionDetail } from '@/api/flow'
import { getModuleList, getAssetTypeList, getSubOrgList, getBankOrgPath } from '@/api/modules'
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
            // 资产类型筛选
            assetTypeList: [],
            filterAssetTypeId: null,
            filterTypeCode: '',
            assetTypeLoading: false,
        // 流程筛选
            flowList: [],
            filterFlowCode: '',
            // 审批节点筛选
            flowNodeOptions: [],
            filterNodeKey: '',
            flowNodeLoading: false,
            // 租户筛选
            tenantList: [],
            filterTenantCode: '',
            // 机构筛选
            rootOrgCode: '99H999',
            orgTree: [],
            filterOrgCode: '',
            filterOrgName: '',
            filterOrgScope: '',
            filterOrgPopoverVisible: false,
            dialogVisible: false,
            submitLoading: false,
            approveForm: {
                taskId: '',
                action: '',
                comment: '',
                instanceId: null,
                rejectNodeKey: '',
                rejectNodeName: ''
            },
            // 【新增】重新审批相关
            resetDialogVisible: false,
            resetLoading: false,
            resetForm: {
                taskId: '',
                reason: ''
            },
            // 【新增】当前选中行的流程信息
            currentFlowDetail: null,
            hasExecuteModules: false
        }
    },
    computed: {
        // 判断当前选择的模块是否是多租户模块
        isMultiTenantModule() {
            const currentModule = this.moduleList.find(m => (m.code || m.moduleCode) === this.filterModuleCode)
            return currentModule && currentModule.multiTenant === 1
        },
        // 只要有租户数据就显示租户列
        showTenantColumn() {
            return this.approvalList.some(item => item.tenantCode != null && item.tenantCode !== 0)
        },
        // 根据Tab返回空状态描述
        getEmptyDescription() {
            const descriptions = {
                '0': '暂无待处理任务',
                '1': '暂无已处理任务',
                '3': '暂无正在业务执行中的任务',
                '4': '暂无逻辑处理失败的任务'
            }
            return descriptions[this.activeTab] || '暂无数据'
        }
    },
    mounted() {
        this.loadModuleList()
        this.loadFlowList()
        this.loadTenantList()
        this.loadOrgTree()
        this.loadMyApproval()
    },
    methods: {
        // 【新增】获取状态文本
        getStatusText(status) {
            const statusMap = {
                0: '待处理',
                1: '已通过',
                2: '已驳回',
                3: '业务执行中',
                4: '逻辑处理失败',
                5: '已跳过'
            }
            return statusMap[status] || '未知'
        },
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
            // 重置流程、节点、租户和资产类型筛选
            this.filterFlowCode = ''
            this.filterTenantCode = null
            this.filterTenantCode = ''
            this.filterOrgCode = ''
            this.filterOrgName = ''
            this.filterOrgScope = ''
            this.filterAssetTypeId = null
            this.filterTypeCode = ''
            this.filterNodeKey = ''
            this.flowNodeOptions = []
            this.assetTypeList = []
            // 如果切换到多租户模块，加载租户列表
            if (this.isMultiTenantModule) {
                this.loadTenantList()
            }
            // 如果选择了模块，加载对应资产类型列表
            if (this.filterModuleCode) {
                this.loadAssetTypes(this.filterModuleCode)
            }
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },

        // 流程选择变化时
        handleFlowChange() {
            // 重置节点筛选
            this.filterNodeKey = ''
            this.flowNodeOptions = []
            if (this.filterFlowCode) {
                this.loadFlowNodeOptions(this.filterFlowCode)
            }
            this.loadMyApproval()
        },

        // 加载流程的审批节点列表
        async loadFlowNodeOptions(flowCode) {
            this.flowNodeLoading = true
            try {
        const res = await getFlowDefinitionDetail(flowCode)
        const flowData = res.data || res
        if (flowData && flowData.nodes && flowData.nodes.length > 0) {
          this.flowNodeOptions = flowData.nodes.filter(node => node.nodeType === 'approve')
        } else {
          this.flowNodeOptions = []
        }
            } catch (e) {
                console.error('加载流程节点失败', e)
                this.flowNodeOptions = []
            } finally {
                this.flowNodeLoading = false
            }
        },

        // 根据模块加载资产类型列表
        async loadAssetTypes(moduleCode) {
            this.assetTypeLoading = true
            try {
                const res = await getAssetTypeList(moduleCode)
                this.assetTypeList = res.data || []
            } catch (e) {
                console.error('加载资产类型失败', e)
                this.assetTypeList = []
            } finally {
                this.assetTypeLoading = false
            }
        },
        // 资产类型选择变化
        handleAssetTypeChange() {
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },
        // 租户选择变化
        handleTenantChange() {
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },
        handleFilterOrgNodeClick(data) {
            this.filterOrgCode = data.id
            this.filterOrgName = data.name
            this.filterOrgPopoverVisible = false
            if (!this.filterOrgScope) {
                this.filterOrgScope = 'self'
            }
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },
        handleOrgScopeChange() {
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },
        clearOrgFilter() {
            this.filterOrgCode = ''
            this.filterOrgName = ''
            this.filterOrgScope = ''
            this.pagination.pageNum = 1
            this.loadMyApproval()
        },
        async loadOrgTree() {
            try {
                let rootName = this.rootOrgCode
                try {
                    const rootRes = await getBankOrgPath(this.rootOrgCode)
                    const rootPath = rootRes.data || []
                    if (rootPath.length > 0) {
                        rootName = rootPath[rootPath.length - 1].name || this.rootOrgCode
                    }
                } catch (e) {}

                this.orgTree = [{
                    id: this.rootOrgCode,
                    code: this.rootOrgCode,
                    name: rootName,
                    level: 1
                }]
            } catch (error) {
                console.error('加载机构树失败', error)
                this.orgTree = []
            }
        },
        async loadOrgTreeNodes(node, resolve) {
            try {
                if (node.level === 0) {
                    resolve(this.orgTree)
                    return
                }
                const res = await getSubOrgList(node.data.id)
                resolve((res.data || []).map(item => ({ ...item, leaf: false })))
            } catch (error) {
                console.error('加载子机构失败', error)
                resolve([])
            }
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
                const modules = res.data || []
                // 转换模块数据格式，兼容后端返回格式和前端期望格式
                this.moduleList = modules.map(m => ({
                    code: m.moduleCode || m.code,
                    label: m.moduleName || m.label,
                    moduleCode: m.moduleCode || m.code,
                    moduleName: m.moduleName || m.label,
                    multiTenant: m.multiTenant
                }))
            } catch (error) {
                console.error('加载模块列表失败', error)
            }
        },
        async loadMyApproval() {
            this.tableLoading = true
            try {
                const res = await queryFlow('myApproval', {
                    userId: this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1,
                    taskStatus: parseInt(this.activeTab),
                    moduleCode: this.filterModuleCode || null,
                    tenantCode: this.filterTenantCode || null,
                    flowCode: this.filterFlowCode || null,
                    typeCode: this.filterTypeCode || null,
                    nodeKey: this.filterNodeKey || null,
                    orgCode: this.filterOrgCode || null,
                    orgScope: this.filterOrgCode ? (this.filterOrgScope || null) : null,
                    pageNum: this.pagination.pageNum,
                    pageSize: this.pagination.pageSize
                })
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
            this.approveForm.taskId = row.taskId
            this.approveForm.action = action
            this.approveForm.comment = ''
            this.approveForm.instanceId = row.instanceId
            this.approveForm.rejectNodeKey = row.nodeKey
            this.approveForm.rejectNodeName = row.nodeName
            this.hasExecuteModules = false
            this.currentFlowDetail = null

            // 【新增】检查该节点是否配置了业务执行模块
            this.checkExecuteModules(row)

            this.dialogVisible = true
        },

        // 【新增】检查审批节点是否配置了业务执行模块
        async checkExecuteModules(row) {
            try {
                const flowCode = row.flowCode
                if (flowCode) {
                    const res = await getFlowDefinitionDetail(flowCode)
                    if (res.data && res.data.flowJson) {
                        const flowData = typeof res.data.flowJson === 'string' 
                            ? JSON.parse(res.data.flowJson) 
                            : res.data.flowJson
                        if (flowData.nodes) {
                            const node = flowData.nodes.find(n => n.nodeKey === row.nodeKey)
                            if (node && node.executeModules && node.executeModules.length > 0) {
                                this.hasExecuteModules = true
                                this.currentFlowDetail = res.data
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('检查业务执行模块失败', error)
            }
        },

        async submitApprove() {
            this.submitLoading = true
            try {
                const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
                await apiApproveFlow({
                    taskId: this.approveForm.taskId,
                    action: this.approveForm.action,
                    comment: this.approveForm.comment,
                    userId: userId,
                    rejectNodeKey: this.approveForm.rejectNodeKey || null,
                    rejectNodeName: this.approveForm.rejectNodeName || null
                })

                this.dialogVisible = false
                this.loadMyApproval()
                
                // 【新增】根据是否配置了业务执行模块显示不同提示
                if (this.approveForm.action === 'approve' && this.hasExecuteModules) {
                    this.$message.success('审批已提交，当前处于「业务执行中」状态，等待外部模块执行完成')
                } else {
                    this.$message.success(this.approveForm.action === 'approve' ? '审批通过' : '审批驳回')
                }
            } catch (error) {
                this.$message.error('操作失败：' + (error.message || '未知错误'))
            } finally {
                this.submitLoading = false
            }
        },

        // 【新增】打开重新审批弹窗
        handleResetTask(row) {
            this.resetForm.taskId = row.taskId
            this.resetForm.reason = ''
            this.resetDialogVisible = true
        },

        // 【新增】提交重新审批
        async submitReset() {
            this.resetLoading = true
            try {
                const userId = this.$store.getters.userInfo?.id || this.$store.getters.userInfo?.userId || 1
                await resetTaskStatus(this.resetForm.taskId, userId, this.resetForm.reason)
                
                this.resetDialogVisible = false
                this.$message.success('任务已重置，可以重新审批')
                
                // 切换回待处理Tab并刷新
                this.activeTab = '0'
                this.loadMyApproval()
            } catch (error) {
                this.$message.error('重置失败：' + (error.message || '未知错误'))
            } finally {
                this.resetLoading = false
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
        },

        // 【新增】解析执行日志为数组
        parseExecuteLog(logJson) {
            if (!logJson) return []
            try {
                const logs = typeof logJson === 'string' ? JSON.parse(logJson) : logJson
                return Array.isArray(logs) ? logs : []
            } catch (e) {
                return []
            }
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

/* 【新增】重新审批按钮样式 */
.table-actions .reset-btn:hover {
    color: #E6A23C;
}

/* 【新增】执行日志 tooltip 样式 */
::v-deep .log-tooltip-content {
  max-width: 400px;
  max-height: 300px;
  overflow-y: auto;
}

::v-deep .log-tooltip-content .log-item {
  margin-bottom: 8px;
  line-height: 1.5;
  word-break: break-all;
}

::v-deep .log-tooltip-content .log-item:last-child {
  margin-bottom: 0;
}

::v-deep .log-tooltip-content .log-time {
  color: #909399;
  font-size: 12px;
  margin-right: 6px;
}

::v-deep .log-tooltip-content .log-text {
  color: #606266;
  font-size: 13px;
}
</style>
