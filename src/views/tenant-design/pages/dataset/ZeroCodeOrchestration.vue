<template>
  <!-- 零代码编排页面 -->
  <div class="zero-code-orchestration-page">
    <div class="page-content">
      <div class="page-top-row">
        <span></span>
        <div class="top-row-actions">
          <el-button type="primary" @click="goIndicatorDefine">指标定义</el-button>
          <el-button @click="goTagDefine">标签定义</el-button>
        </div>
      </div>
      <div class="page-placeholder">
        永洪数据集创建页面
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ZeroCodeOrchestration',
  methods: {
    generateIndicatorNo() {
      const ts = Date.now().toString().slice(-8)
      return `AUTO${ts}`
    },
    goIndicatorDefine() {
      const indicatorNo = this.generateIndicatorNo()
      // 设置状态标志，标记从数据集零代码编排进入指标设计
      sessionStorage.setItem('indicatorWorkflowFromDataset', 'dataset-zero-code')
      sessionStorage.setItem('indicatorNoFromDataset', indicatorNo)
      this.$router.push({
        path: '/tenant-design/design/indicator-design',
        query: { indicatorNo, from: 'dataset-zero-code' }
      })
    },
    goTagDefine() {
      this.$router.push('/tenant-design/product/tag')
    }
  }
}
</script>

<style scoped>
.zero-code-orchestration-page {
  padding: 20px 24px;
}

.page-content {
  background: #fff;
  border-radius: 8px;
  min-height: 400px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #ebeef5;
}

.page-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid #ebeef5;
}

.top-row-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  color: #303133;
  font-weight: 500;
}
</style>
