<template>
  <!-- 标签元数据定义页面 -->
  <div class="tag-metadata-page">
    <div class="page-header">
      <el-button link type="primary" class="back-btn" @click="goBack">
        <i class="el-icon-arrow-left"></i>
        返回
      </el-button>
      <h2 class="page-title">标签元数据定义</h2>
      <div class="header-actions">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </div>
    </div>

    <div class="config-form" style="flex: 1; padding-bottom: 24px;">
      <el-form ref="formRef" :model="configForm" :rules="formRules" label-width="180px" class="attr-form">
        <div class="form-section">
          <div class="section-title">标签基本信息</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="标签编码" prop="tagCode">
                <el-input v-model="configForm.tagCode" disabled placeholder="标签编码" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="标签名称" prop="tagName" required>
                <el-input v-model="configForm.tagName" placeholder="请输入标签名称" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="标签分类" prop="tagCategory">
                <el-select v-model="configForm.tagCategory" placeholder="请选择" style="width: 100%">
                  <el-option label="客户标签" value="客户标签" />
                  <el-option label="行为标签" value="行为标签" />
                  <el-option label="属性标签" value="属性标签" />
                  <el-option label="价值标签" value="价值标签" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="制定机构" prop="formulatingOrg">
                <el-select v-model="configForm.formulatingOrg" placeholder="请选择" style="width: 100%">
                  <el-option v-for="opt in orgOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="负责人员" prop="responsiblePerson" required>
                <el-input v-model="configForm.responsiblePerson" placeholder="请输入负责人员" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TagMetadataConfig',
  data() {
    return {
      formRef: null,
      orgOptions: [
        { label: '测试机构A', value: '测试机构A' },
        { label: '测试机构B', value: '测试机构B' },
        { label: '测试机构C', value: '测试机构C' }
      ],
      formRules: {
        tagName: [{ required: true, message: ' ', trigger: 'blur' }],
        responsiblePerson: [{ required: true, message: ' ', trigger: 'blur' }]
      },
      configForm: {
        tagCode: 'TAG_00000001',
        tagName: '',
        tagCategory: '客户标签',
        formulatingOrg: '测试机构A',
        responsiblePerson: ''
      }
    }
  },
  mounted() {
    this.formRef = this.$refs.formRef
    const id = this.$route.query.id
    const mode = this.$route.query.mode
    if (id && mode === 'edit') {
      this.configForm.tagCode = id
      this.configForm.tagName = this.$route.query.name || ''
    } else if (mode === 'add') {
      this.configForm.tagCode = `TAG_${String(Date.now()).slice(-8)}`
    }
  },
  methods: {
    goBack() {
      this.$router.push('/tenant-design/product/tag')
    },
    handleCancel() {
      this.$router.push('/tenant-design/product/tag')
    },
    handleSave() {
      this.$refs.formRef.validate((valid) => {
        if (!valid) {
          return
        }
        // 保存标签数据到 sessionStorage
        const tagData = { ...this.configForm }
        const savedTags = JSON.parse(sessionStorage.getItem('savedTags') || '[]')
        const existIndex = savedTags.findIndex(item => item.tagCode === tagData.tagCode)
        if (existIndex >= 0) {
          savedTags[existIndex] = tagData
        } else {
          savedTags.push(tagData)
        }
        sessionStorage.setItem('savedTags', JSON.stringify(savedTags))

        this.$message.success('保存成功')
        this.$router.push('/tenant-design/product/tag')
      })
    }
  }
}
</script>

<style scoped>
.tag-metadata-page {
  padding: 20px 24px;
  background: #fff;
  min-height: calc(100vh - 104px);
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 4px;
}

.page-title {
  flex: 1;
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.form-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 16px;
  padding-left: 8px;
  border-left: 4px solid #409eff;
}

.attr-form>>>.el-form-item {
  margin-bottom: 18px;
}
</style>
