<template>
  <div class="design-page">
    <div class="design-header">
      <h2>公共数据集申请</h2>
    </div>
    <div class="design-content">
      <el-card class="design-card">
        <div class="placeholder-content">
          <i class="el-icon-document-copy"></i>
          <p>公共数据集申请页面</p>
          <p class="desc">在此页面可以申请公共数据集</p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PublicDatasetApply'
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
