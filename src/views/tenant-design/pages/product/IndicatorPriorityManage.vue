<template>
  <div class="design-page">
    <div class="design-header">
      <h2>指标优先级管理</h2>
    </div>
    <div class="design-content">
      <el-card class="design-card">
        <div class="placeholder-content">
          <i class="el-icon-s-opportunity"></i>
          <p>指标优先级管理页面</p>
          <p class="desc">在此页面可以管理指标优先级</p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
export default {
  name: 'IndicatorPriorityManage'
}
</script>

<style scoped>
.design-page {
  height: 100%;
}

.design-header {
  margin-bottom: 20px;
}

.design-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #334155;
}

.design-card {
  min-height: 400px;
}

.placeholder-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #94a3b8;
}

.placeholder-content i {
  font-size: 64px;
  margin-bottom: 16px;
}

.placeholder-content p {
  margin: 0;
  font-size: 16px;
}

.placeholder-content .desc {
  margin-top: 8px;
  font-size: 14px;
}
</style>
