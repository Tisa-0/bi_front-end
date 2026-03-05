<template>
  <div class="tenant-home">
    <!-- 左侧用户面板 -->
    <aside class="home-sidebar">
      <div class="user-card">
        <el-avatar :size="48" class="user-avatar">
          <i class="el-icon-user-solid"></i>
        </el-avatar>
        <div class="user-info">
          <span class="user-name">系统管理员</span>
          <span class="user-id">ID: 1</span>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-item">
          <span class="stat-value">{{ stats.indicator }}</span>
          <span class="stat-label">指标</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ stats.report }}</span>
          <span class="stat-label">报表</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ stats.dataset }}</span>
          <span class="stat-label">数据集</span>
        </div>
      </div>

      <div class="quick-section">
        <div class="quick-title">快速创建</div>
        <div class="quick-grid">
          <div class="quick-card" @click="goTo('/tenant-design/product/indicator')">
            <i class="el-icon-data-analysis quick-icon" style="color: #409eff"></i>
            <span>指标</span>
          </div>
          <div class="quick-card" @click="goTo('/tenant-design/product/report')">
            <i class="el-icon-pie-chart quick-icon" style="color: #67c23a"></i>
            <span>报表</span>
          </div>
          <div class="quick-card" @click="goTo('/tenant-design/product/screen')">
            <i class="el-icon-monitor quick-icon" style="color: #e6a23c"></i>
            <span>大屏</span>
          </div>
          <div class="quick-card" @click="goTo('/tenant-design/dataset/zero-code')">
            <i class="el-icon-cpu quick-icon" style="color: #909399"></i>
            <span>数据集</span>
          </div>
        </div>
      </div>
    </aside>

    <!-- 右侧主内容 -->
    <div class="home-main">
      <!-- 模板中心 -->
      <div class="template-section">
        <div class="section-header">
          <span class="section-title">模板中心</span>
          <span class="section-toggle" @click="templateCollapsed = !templateCollapsed">
            {{ templateCollapsed ? '展开' : '收起' }}
          </span>
        </div>
        <div v-show="!templateCollapsed" class="template-body">
          <div class="template-tabs">
            <span
              v-for="tab in templateTabs"
              :key="tab.key"
              class="template-tab"
              :class="{ active: activeTemplateTab === tab.key }"
              @click="activeTemplateTab = tab.key"
            >{{ tab.label }}</span>
          </div>
          <div class="template-cards">
            <div v-for="tpl in currentTemplates" :key="tpl.name" class="template-card">
              <div class="card-preview" :style="{ background: tpl.color }">
                <i :class="tpl.icon" class="card-icon"></i>
              </div>
              <div class="card-name">{{ tpl.name }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 最近使用 -->
      <div class="recent-section">
        <div class="recent-tabs">
          <span
            v-for="tab in recentTabs"
            :key="tab.key"
            class="recent-tab"
            :class="{ active: activeRecentTab === tab.key }"
            @click="activeRecentTab = tab.key"
          >{{ tab.label }}</span>
        </div>

        <div class="recent-toolbar">
          <el-select v-model="filterType" placeholder="全部类型" size="small" style="width: 120px">
            <el-option label="全部类型" value="" />
            <el-option label="指标" value="指标" />
            <el-option label="报表" value="报表" />
            <el-option label="数据集" value="数据集" />
            <el-option label="大屏" value="大屏" />
          </el-select>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索关键词"
            size="small"
            clearable
            style="width: 200px"
          >
            <i slot="prefix" class="el-input__icon el-icon-search"></i>
          </el-input>
        </div>

        <el-table :data="filteredRecentData" border style="width: 100%">
          <el-table-column prop="name" label="名称" min-width="140">
            <template slot-scope="row">
              <div class="name-cell">
                <i :class="typeIconMap[row.row.type]" :style="{ color: typeColorMap[row.row.type] }" class="type-icon"></i>
                <span>{{ row.row.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="creator" label="创建人" width="100" />
          <el-table-column prop="editor" label="最近编辑人" width="120" />
          <el-table-column prop="editTime" label="最近编辑时间" width="160" sortable />
          <el-table-column label="操作" width="80" fixed="right">
            <template slot-scope="row">
              <el-button type="text" size="small" @click="handleEdit(row.row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TenantHome',
  data() {
    return {
      templateCollapsed: false,
      activeTemplateTab: 'indicator',
      templateTabs: [
        { key: 'indicator', label: '推荐指标' },
        { key: 'report', label: '报表模板' },
        { key: 'screen', label: '大屏模板' }
      ],
      templateDataMap: {
        indicator: [
          { name: '财务会计指标看板', color: 'linear-gradient(135deg,#409eff,#66b1ff)', icon: 'el-icon-data-analysis' },
          { name: '风险管理分析报告', color: 'linear-gradient(135deg,#e6a23c,#f0c78a)', icon: 'el-icon-s-data' }
        ],
        report: [
          { name: '月度经营报表', color: 'linear-gradient(135deg,#67c23a,#95d475)', icon: 'el-icon-pie-chart' },
          { name: '资产负债汇总表', color: 'linear-gradient(135deg,#909399,#b1b3b8)', icon: 'el-icon-histogram' }
        ],
        screen: [
          { name: '实时交易监控大屏', color: 'linear-gradient(135deg,#f56c6c,#f89898)', icon: 'el-icon-monitor' },
          { name: '网点运营数据大屏', color: 'linear-gradient(135deg,#9b59b6,#c39bd3)', icon: 'el-icon-monitor' }
        ]
      },
      activeRecentTab: 'recent',
      recentTabs: [
        { key: 'recent', label: '最近使用' },
        { key: 'favorite', label: '我的收藏' },
        { key: 'shared', label: '我的分享' }
      ],
      filterType: '',
      searchKeyword: '',
      stats: {
        indicator: 12,
        report: 5,
        dataset: 9
      },
      recentDataMap: {
        recent: [
          { name: '存款余额指标', type: '指标', creator: '管理员', editor: '管理员', editTime: '2025-12-01 14:30' },
          { name: '月度经营分析', type: '报表', creator: '管理员', editor: '管理员', editTime: '2025-12-01 10:22' },
          { name: '贷款数据集', type: '数据集', creator: '管理员', editor: '管理员', editTime: '2025-11-28 16:45' },
          { name: '实时交易大屏', type: '大屏', creator: '管理员', editor: '张三', editTime: '2025-11-25 09:10' },
          { name: '不良率指标', type: '指标', creator: '李四', editor: '管理员', editTime: '2025-11-20 11:33' },
          { name: '客户画像数据集', type: '数据集', creator: '管理员', editor: '王五', editTime: '2025-11-18 08:50' }
        ],
        favorite: [
          { name: '月度经营分析', type: '报表', creator: '管理员', editor: '管理员', editTime: '2025-12-01 10:22' },
          { name: '存款余额指标', type: '指标', creator: '管理员', editor: '管理员', editTime: '2025-12-01 14:30' }
        ],
        shared: [
          { name: '贷款数据集', type: '数据集', creator: '管理员', editor: '管理员', editTime: '2025-11-28 16:45' }
        ]
      },
      typeIconMap: {
        '指标': 'el-icon-data-analysis',
        '报表': 'el-icon-pie-chart',
        '数据集': 'el-icon-cpu',
        '大屏': 'el-icon-monitor'
      },
      typeColorMap: {
        '指标': '#409eff',
        '报表': '#67c23a',
        '数据集': '#909399',
        '大屏': '#e6a23c'
      }
    }
  },
  computed: {
    currentTemplates() {
      return this.templateDataMap[this.activeTemplateTab] || []
    },
    filteredRecentData() {
      let list = this.recentDataMap[this.activeRecentTab] || []
      if (this.filterType) {
        list = list.filter(r => r.type === this.filterType)
      }
      if (this.searchKeyword) {
        const kw = this.searchKeyword.toLowerCase()
        list = list.filter(r => r.name.toLowerCase().includes(kw))
      }
      return list
    }
  },
  methods: {
    goTo(path) {
      this.$router.push(path)
    },
    handleEdit(row) {
      const pathMap = {
        '指标': '/tenant-design/indicator-design',
        '报表': '/tenant-design/report',
        '大屏': '/tenant-design/screen',
        '数据集': '/tenant-design/dataset/zero-code'
      }
      const path = pathMap[row.type]
      if (path) {
        this.$router.push({ path, query: { name: row.name } })
      }
    }
  }
}
</script>

<style scoped>
.tenant-home {
  display: flex;
  gap: 20px;
  height: 100%;
  min-height: 0;
}

/* 左侧面板 */
.home-sidebar {
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.user-card {
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  padding: 24px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.user-avatar {
  background: linear-gradient(135deg, #1677FF 0%, #4096FF 100%);
  color: #fff;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
}

.user-id {
  font-size: 12px;
  color: #94a3b8;
}

.stats-row {
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  display: flex;
  padding: 16px 0;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-item + .stat-item {
  border-left: 1px solid #e5e7eb;
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  color: #334155;
}

.stat-label {
  font-size: 12px;
  color: #94a3b8;
}

.quick-section {
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  padding: 20px;
}

.quick-title {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 16px;
}

.quick-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.quick-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  cursor: pointer;
  font-size: 14px;
  color: #334155;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.quick-card:hover {
  border-color: #1677FF;
  box-shadow: 0 2px 8px rgba(22, 119, 255, 0.12);
}

.quick-icon {
  font-size: 22px;
}

/* 右侧主内容 */
.home-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.template-section {
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  padding: 20px 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
}

.section-toggle {
  font-size: 13px;
  color: #1677FF;
  cursor: pointer;
}

.template-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.template-tab {
  padding: 5px 14px;
  font-size: 13px;
  border-radius: 4px;
  cursor: pointer;
  color: #64748b;
  background: #f5f7fa;
  transition: color 0.2s, background 0.2s;
}

.template-tab.active {
  color: #fff;
  background: linear-gradient(135deg, #1677FF 0%, #4096FF 100%);
}

.template-cards {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.template-card {
  width: 200px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.template-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.card-preview {
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-icon {
  font-size: 36px;
  color: #fff;
}

.card-name {
  padding: 10px 12px;
  font-size: 13px;
  color: #334155;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 最近使用 */
.recent-section {
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  padding: 20px 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.recent-tabs {
  display: flex;
  gap: 24px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 16px;
}

.recent-tab {
  padding-bottom: 10px;
  font-size: 14px;
  cursor: pointer;
  color: #64748b;
  border-bottom: 2px solid transparent;
  transition: color 0.2s;
}

.recent-tab.active {
  color: #1677FF;
  font-weight: 500;
  border-bottom-color: #1677FF;
}

.recent-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.type-icon {
  font-size: 16px;
}
</style>
