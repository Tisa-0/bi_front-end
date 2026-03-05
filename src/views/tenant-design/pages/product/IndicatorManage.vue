<template>
    <div class="indicator-page">
        <el-alert title="严禁使用本系统处理违规指标相关工作，工作完成后请删除！" type="warning" :closable="false" show-icon class="warning-bar" />

        <div class="filter-section">
            <el-form :model="searchForm" inline class="filter-form">
                <el-form-item label="指标名称">
                    <el-input v-model="searchForm.name" placeholder="请输入指标名称" clearable
                        class="filter-input width-200" />
                </el-form-item>
                <el-form-item label="指标编码">
                    <el-input v-model="searchForm.code" placeholder="请输入指标编码" clearable
                        class="filter-input width-200" />
                </el-form-item>
                <el-form-item label="指标类型">
                    <el-select v-model="searchForm.type" placeholder="请选择指标类型" clearable
                        class="filter-select width-200">
                        <el-option label="标准指标" value="标准指标" />
                        <el-option label="特色指标" value="特色指标" />
                    </el-select>
                </el-form-item>
                <el-form-item label="指标状态">
                    <el-select v-model="searchForm.status" placeholder="请选择指标状态" clearable
                        class="filter-select width-200">
                        <el-option label="草稿" value="草稿" />
                        <el-option label="灰度发布" value="灰度发布" />
                        <el-option label="租户内审核" value="租户内审核" />
                        <el-option label="租户内拒绝" value="租户内拒绝" />
                        <el-option label="经管平台审核" value="经管平台审核" />
                        <el-option label="经管平台拒绝" value="经管平台拒绝" />
                        <el-option label="已发布" value="已发布" />
                        <el-option label="已下线" value="已下线" />
                        <el-option label="已停算" value="已停算" />
                    </el-select>
                </el-form-item>
                <el-form-item label="所属机构">
                    <el-popover v-model="orgPopoverVisible" placement="bottom-start" :width="280" trigger="click">
                        <div slot="reference" class="org-select-wrapper">
                            <el-input :value="searchForm.orgLabel" placeholder="请选择所属机构" readonly clearable
                                class="filter-input width-200 org-select-input" @clear="handleOrgClear">
                                <i slot="suffix" class="el-input__icon el-icon-arrow-down"></i>
                            </el-input>
                        </div>
                        <div class="org-tree-popover">
                            <el-tree ref="orgTreeRef" :data="orgTreeData" :props="orgTreeProps" node-key="id"
                                :expand-on-click-node="true" class="org-tree-inner" @node-click="handleOrgNodeClick">
                                <span class="org-tree-node" slot-scope="{ node, data }">
                                    <i class="org-tree-node-icon">
                                        <i v-if="node.expanded && data.children && data.children.length"
                                            class="el-icon-folder-opened"></i>
                                        <i v-else-if="data.children && data.children.length" class="el-icon-folder"></i>
                                        <i v-else class="el-icon-document"></i>
                                    </i>
                                    <span class="org-tree-node-label">{{ node.label }}</span>
                                </span>
                            </el-tree>
                        </div>
                    </el-popover>
                </el-form-item>
                <el-form-item label="机构范围">
                    <el-select v-model="searchForm.orgScope" placeholder="本级" clearable
                        class="filter-select-org width-200">
                        <el-option label="本级" value="本级" />
                        <el-option label="下一级" value="下一级" />
                        <el-option label="下辖" value="下辖" />
                    </el-select>
                </el-form-item>
            </el-form>
            <div class="filter-actions">
                <el-button @click="handleReset">重置</el-button>
                <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
                <el-button type="primary" icon="el-icon-plus" @click="handleNew">新建</el-button>
                <el-button icon="el-icon-download" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="table-section">
            <el-table ref="tableRef" :data="tableData" border style="width: 100%"
                @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column prop="name" label="指标名称" min-width="220" show-overflow-tooltip />
                <el-table-column prop="code" label="指标编码" min-width="140">
                    <template slot-scope="row">
                        <el-link type="primary">{{ row.row.code }}</el-link>
                    </template>
                </el-table-column>
                <el-table-column prop="org" label="指标所属机构" min-width="160" />
                <el-table-column prop="department" label="管理部门" min-width="140" />
                <el-table-column prop="type" label="指标类型" width="110" />
                <el-table-column prop="status" label="指标状态" width="130">
                    <template slot-scope="row">
                        <el-tag :type="getStatusTagType(row.row.status)" size="mini">{{ row.row.status }}</el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" min-width="420" fixed="right" class-name="ops-column">
                    <template slot-scope="row">
                        <el-button type="text" size="small" @click="handleEdit(row.row)">编辑</el-button>
                        <el-button v-if="['草稿', '租户内审核'].includes(row.row.status)" type="text" size="small"
                            @click="handleGrayRelease(row.row)">灰度发布</el-button>
                        <el-button v-if="['草稿', '灰度发布', '租户内审核'].includes(row.row.status)" type="text" size="small"
                            @click="handleRelease(row.row)">正式发布</el-button>
                        <el-button v-if="row.row.status === '租户内审核'" type="text" size="small" style="color: #E6A23C"
                            @click="handleReject(row.row)">驳回</el-button>
                        <el-button v-if="['已发布', '灰度发布'].includes(row.row.status)" type="text" size="small"
                            style="color: #E6A23C" @click="handleStop(row.row)">停算</el-button>
                        <el-button v-if="['已发布', '灰度发布', '停算'].includes(row.row.status)" type="text" size="small"
                            style="color: #E6A23C" @click="handleOffline(row.row)">下线</el-button>
                        <el-button type="text" size="small" style="color: #F56C6C"
                            @click="handleDelete(row.row)">彻底删除</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="pagination-wrapper">
                <el-pagination :current-page="pagination.page" :page-sizes="[10, 20, 50, 100]"
                    :page-size="pagination.pageSize" :total="filteredTotal"
                    layout="total, sizes, prev, pager, next, jumper" @size-change="handleSizeChange"
                    @current-change="handleCurrentChange" />
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'IndicatorManage',
    data() {
        return {
            searchForm: {
                name: '',
                code: '',
                type: '',
                status: '',
                orgId: '',
                orgLabel: '',
                orgScope: '本级',
            },
            // 点击「查询」后才用于表格过滤的条件（与 searchForm 分离）
            appliedSearchForm: {
                name: '',
                code: '',
                type: '',
                status: '',
                orgId: '',
                orgLabel: '',
                orgScope: '本级',
            },
            orgPopoverVisible: false,
            orgTreeRef: null,
            orgTreeProps: { label: 'label', children: 'children' },
            // 所属机构树：有 children 为文件夹（仅展开/收起），无 children 为叶子（可选中）
            orgTreeData: [
                {
                    id: 'group1',
                    label: '集团总部',
                    children: [
                        { id: 'org-001', label: '总行营业部' },
                        { id: 'org-002', label: '信息技术部' },
                        { id: 'org-003', label: '风险管理部' },
                    ],
                },
                {
                    id: 'group2',
                    label: '一级分行',
                    children: [
                        { id: 'org-101', label: '北京分行' },
                        { id: 'org-102', label: '上海分行' },
                        {
                            id: 'group2-1',
                            label: '广东片区',
                            children: [
                                { id: 'org-201', label: '广州分行' },
                                { id: 'org-202', label: '深圳分行' },
                            ],
                        },
                    ],
                },
                { id: 'org-0', label: '示例机构合计' },
            ],
            tableRef: null,
            selectedRows: [],
            pagination: {
                page: 1,
                pageSize: 20,
                total: 0,
            },
            // 分类统计数据
            categoryCounts: [
                ['客户指标', 8],
                ['交易指标', 12],
                ['产品指标', 6],
                ['风险指标', 10],
                ['财务指标', 8],
            ],
            orgs: ['示例机构合计', '总行营业部', '北京分行', '上海分行', '广州分行', '深圳分行', '信息技术部', '风险管理部'],
            departments: ['示例部门A', '示例部门B', '示例部门C', '财务部', '科技部', '风控部', '运营部', '合规部'],
            types: ['标准指标', '特色指标'],
            statuses: ['草稿', '灰度发布', '已发布', '租户内审核', '租户内拒绝', '经管平台审核', '经管平台拒绝', '已下线', '已停算'],
            orgScopes: ['本级', '下一级', '下辖'],
        }
    },
    computed: {
        // 生成模拟数据
        mockIndicatorList() {
            const list = []
            let id = 1
            this.categoryCounts.forEach(([category, count]) => {
                for (let i = 0; i < count; i++) {
                    const typeIdx = (id + i) % this.types.length
                    const statusIdx = (id + i * 3) % this.statuses.length
                    const orgIdx = (id + i * 5) % this.orgs.length
                    const deptIdx = (id + i * 7) % this.departments.length
                    const scopeIdx = (id + i) % this.orgScopes.length
                    list.push({
                        id: id,
                        name: `${category}指标${i + 1}`,
                        code: `IND${String(id).padStart(4, '0')}`,
                        org: this.orgs[orgIdx],
                        department: this.departments[deptIdx],
                        type: this.types[typeIdx],
                        status: this.statuses[statusIdx],
                        orgScope: this.orgScopes[scopeIdx],
                        category,
                    })
                    id += 1
                }
            })
            return list
        },
        // 所有数据（模拟数据 + 可能的覆盖数据）
        allIndicatorData() {
            return this.mockIndicatorList
        },
        // 过滤后的列表
        filteredList() {
            let list = [...this.allIndicatorData]
            const form = this.appliedSearchForm
            if (form.name && form.name.trim()) {
                const kw = form.name.trim().toLowerCase()
                list = list.filter((item) => item.name.toLowerCase().includes(kw))
            }
            if (form.code && form.code.trim()) {
                const kw = form.code.trim().toLowerCase()
                list = list.filter((item) => item.code.toLowerCase().includes(kw))
            }
            if (form.type) list = list.filter((item) => item.type === form.type)
            if (form.status) list = list.filter((item) => item.status === form.status)
            if (form.orgLabel) list = list.filter((item) => item.org === form.orgLabel)
            if (form.orgScope) list = list.filter((item) => item.orgScope === form.orgScope)
            return list
        },
        // 当前页数据
        tableData() {
            const start = (this.pagination.page - 1) * this.pagination.pageSize
            return this.filteredList.slice(start, start + this.pagination.pageSize)
        },
        // 过滤结果总数
        filteredTotal() {
            return this.filteredList.length
        },
    },
    watch: {
        filteredTotal: {
            handler(total) {
                this.pagination.total = total
                if (this.pagination.page > 1 && (this.pagination.page - 1) * this.pagination.pageSize >= total) {
                    this.pagination.page = 1
                }
            },
            immediate: true,
        },
    },
    methods: {
        handleOrgNodeClick(data) {
            if (data.children && data.children.length) {
                return
            }
            this.searchForm.orgId = data.id
            this.searchForm.orgLabel = data.label
            this.orgPopoverVisible = false
        },
        handleOrgClear() {
            this.searchForm.orgId = ''
            this.searchForm.orgLabel = ''
        },
        getStatusTagType(status) {
            const map = {
                草稿: 'info',
                灰度发布: 'warning',
                已发布: 'success',
                租户内审核: 'warning',
                租户内拒绝: 'danger',
                经管平台审核: 'warning',
                经管平台拒绝: 'danger',
                已下线: 'danger',
                已停算: 'danger',
            }
            const validTypes = ['primary', 'success', 'info', 'warning', 'danger']
            const type = map[status]
            return validTypes.includes(type) ? type : 'info'
        },
        handleSelectionChange(val) {
            this.selectedRows = val
        },
        handleReset() {
            const empty = { name: '', code: '', type: '', status: '', orgId: '', orgLabel: '', orgScope: '本级' }
            this.searchForm = { ...empty }
            this.appliedSearchForm = { ...empty }
            this.pagination.page = 1
            this.$message.success('已重置')
        },
        handleSearch() {
            this.appliedSearchForm = { ...this.searchForm }
            this.pagination.page = 1
        },
        handleSizeChange(val) {
            this.pagination.pageSize = val
            this.pagination.page = 1
        },
        handleCurrentChange(val) {
            this.pagination.page = val
        },
        handleNew() {
            this.$router.push('/tenant-design/design/indicator-design')
        },
        handleExport() {
            this.$message.success('导出功能待实现')
        },
        handleEdit(row) {
            this.$router.push('/tenant-design/design/indicator-design')
        },
        handleGrayRelease(row) {
            this.$message.success(`灰度发布: ${row.name}`)
        },
        handleRelease(row) {
            this.$message.success(`正式发布: ${row.name}`)
        },
        handleReject(row) {
            this.$message.warning(`驳回: ${row.name}`)
        },
        handleCopy(row) {
            this.$message.success(`复制: ${row.name}`)
        },
        handleStop(row) {
            this.$message.warning(`停算: ${row.name}`)
        },
        handleOffline(row) {
            this.$message.warning(`下线: ${row.name}`)
        },
        handleDelete(row) {
            this.$message.error(`彻底删除: ${row.name}`)
        },
    },
}
</script>

<style scoped>
.indicator-page {
    padding: 20px 24px;
}

.warning-bar {
    margin-bottom: 16px;
    border-radius: 8px;
}

.filter-section {
    background: #fff;
    padding: 20px 24px;
    border-radius: 8px;
    margin-bottom: 16px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    border: 1px solid #e5e7eb;
}

.filter-form {
    margin-bottom: 16px;
}

.filter-form /deep/ .el-form-item {
    margin-right: 24px;
    margin-bottom: 12px;
}

.filter-form /deep/ .el-input__inner,
.filter-form /deep/ .el-select {
    border-radius: 6px;
}

.filter-form /deep/ .filter-input {
    width: 200px;
}

.filter-form /deep/ .filter-select {
    width: 160px;
}

.filter-form /deep/ .filter-select-org {
    width: 110px;
}

.org-tree-popover {
    max-height: 320px;
    overflow-y: auto;
}

.org-tree-inner {
    padding: 4px 0;
}

.org-tree-inner /deep/ .el-tree-node__content {
    height: 32px;
}

.org-tree-node {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.org-tree-node-icon {
    font-size: 14px;
    color: #909399;
}

.org-tree-node-label {
    flex: 1;
}

/* 操作列按钮不换行 */
.table-section /deep/ .ops-column .cell {
    white-space: nowrap;
}

.filter-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
}

.table-section {
    background: #fff;
    padding: 20px 24px;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    border: 1px solid #e5e7eb;
}

.table-section /deep/ .el-table {
    border-radius: 6px;
    overflow: hidden;
}

.pagination-wrapper {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
}
</style>
