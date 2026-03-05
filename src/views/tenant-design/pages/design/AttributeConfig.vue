<template>
  <!-- 属性配置页面 -->
  <div class="attribute-config-page">
    <div class="page-header">
      <el-button link type="primary" class="back-btn" @click="goBack">
        <i class="el-icon-arrow-left"></i>
        返回
      </el-button>
      <h2 class="page-title">属性配置</h2>
      <div class="header-actions">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
        <el-button type="primary" @click="handleGrayRelease">灰度发布</el-button>
      </div>
    </div>

    <div class="config-form" style="flex: 1; padding-bottom: 24px;">
      <el-form ref="formRef" :model="configForm" :rules="formRules" label-width="180px" class="attr-form">
        <!-- 基础属性 -->
        <div class="form-section">
          <div class="section-title">基础属性</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="指标编码" prop="indicatorCode" required>
                <el-input v-model="configForm.indicatorCode" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="指标名称" prop="indicatorName" required>
                <el-input v-model="configForm.indicatorName" placeholder="请输入"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="指标类别" prop="indicatorCategory" required>
                <el-select v-model="configForm.indicatorCategory" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="opt in INDICATOR_CATEGORY_OPTIONS"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="币种" prop="currency" required>
                <el-select v-model="configForm.currency" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="opt in currencyOptions"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="指标频度" prop="indicatorFrequency" required>
                <el-select v-model="configForm.indicatorFrequency" placeholder="请选择" style="width: 100%">
                  <el-option label="日频" value="日频"></el-option>
                  <el-option label="月频" value="月频"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="业务口径" prop="businessScope" required>
                <el-input v-model="configForm.businessScope" placeholder="请输入"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="数据类型" prop="dataType" required>
                <el-select v-model="configForm.dataType" placeholder="请选择" style="width: 100%">
                  <el-option label="金额类" value="金额类"></el-option>
                  <el-option label="数量类" value="数量类"></el-option>
                  <el-option label="比率类" value="比率类"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="机构范围" prop="orgScope" required>
                <el-select v-model="configForm.orgScope" placeholder="请选择" style="width: 100%">
                  <el-option label="本级" value="本级"></el-option>
                  <el-option label="下一级" value="下一级"></el-option>
                  <el-option label="下二级" value="下二级"></el-option>
                  <el-option label="下三级" value="下三级"></el-option>
                  <el-option label="下四级" value="下四级"></el-option>
                  <el-option label="下五级" value="下五级"></el-option>
                  <el-option label="下六级" value="下六级"></el-option>
                  <el-option label="下七级" value="下七级"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="计算度量" prop="calcMeasure" required>
                <el-select v-model="configForm.calcMeasure" placeholder="请选择" style="width: 100%">
                  <el-option label="日增量" value="日增量"></el-option>
                  <el-option label="月增量" value="月增量"></el-option>
                  <el-option label="季增量" value="季增量"></el-option>
                  <el-option label="年增量" value="年增量"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 管理属性 -->
        <div class="form-section">
          <div class="section-title">管理属性</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="权限分组" prop="permissionGroup" required>
                <el-select v-model="configForm.permissionGroup" placeholder="请选择" style="width: 100%">
                  <el-option label="一般数据" value="一般数据"></el-option>
                  <el-option label="重要数据" value="重要数据"></el-option>
                  <el-option label="核心数据" value="核心数据"></el-option>
                  <el-option label="特别数据" value="特别数据"></el-option>
                  <el-option label="高敏数据" value="高敏数据"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="管理部门" prop="manageDept" required>
                <el-input v-model="configForm.manageDept" placeholder="请输入"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="指标创建人" prop="creator" required>
                <el-input v-model="configForm.creator" placeholder="请输入"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="业务联系人" prop="businessContact" required>
                <el-input v-model="configForm.businessContact" placeholder="请输入"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="业务联系电话" prop="businessPhone" required>
                <el-input v-model="configForm.businessPhone" placeholder="请输入"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="是否可申请下发" prop="applyDistribute" required>
                <el-select v-model="configForm.applyDistribute" placeholder="请选择" style="width: 100%">
                  <el-option label="是" value="是"></el-option>
                  <el-option label="否" value="否"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="是否共享他行" prop="sharedOtherBank" required>
                <el-select v-model="configForm.sharedOtherBank" placeholder="请选择" style="width: 100%">
                  <el-option label="是" value="是"></el-option>
                  <el-option label="否" value="否"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item class="long-label-item" prop="publishAsBI" required>
                <template slot="label">
                  <span class="label-text">是否将指标发布为<br />BI产品数据集</span>
                </template>
                <el-select v-model="configForm.publishAsBI" placeholder="请选择" style="width: 100%">
                  <el-option label="是" value="是"></el-option>
                  <el-option label="否" value="否"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="指标管理员" prop="indicatorManager" required>
                <el-input v-model="configForm.indicatorManager" placeholder="输入关键字"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
// 指标类别选项
const INDICATOR_CATEGORY_OPTIONS = [
  { label: '客户指标', value: '客户指标' },
  { label: '存款指标', value: '存款指标' },
  { label: '贷款指标', value: '贷款指标' },
  { label: '结算指标', value: '结算指标' },
  { label: '中间业务指标', value: '中间业务指标' },
  { label: '财务指标', value: '财务指标' },
  { label: '资产负债指标', value: '资产负债指标' },
  { label: '风险管理指标', value: '风险管理指标' },
  { label: '综合指标', value: '综合指标' }
]

// 基础币种选项
const BASE_CURRENCY_OPTIONS = [
  { label: '人民币', value: '人民币' },
  { label: '美元', value: '美元' }
]

export default {
  name: 'AttributeConfig',
  data() {
    return {
      INDICATOR_CATEGORY_OPTIONS,
      formRef: null,
      formRules: {
        indicatorCode: [{ required: true, message: ' ', trigger: 'change' }],
        indicatorName: [{ required: true, message: ' ', trigger: 'blur' }],
        indicatorCategory: [{ required: true, message: ' ', trigger: 'change' }],
        currency: [{ required: true, message: ' ', trigger: 'change' }],
        indicatorFrequency: [{ required: true, message: ' ', trigger: 'change' }],
        businessScope: [{ required: true, message: ' ', trigger: 'blur' }],
        dataType: [{ required: true, message: ' ', trigger: 'change' }],
        orgScope: [{ required: true, message: ' ', trigger: 'change' }],
        calcMeasure: [{ required: true, message: ' ', trigger: 'change' }],
        permissionGroup: [{ required: true, message: ' ', trigger: 'change' }],
        manageDept: [{ required: true, message: ' ', trigger: 'blur' }],
        creator: [{ required: true, message: ' ', trigger: 'blur' }],
        businessContact: [{ required: true, message: ' ', trigger: 'blur' }],
        businessPhone: [{ required: true, message: ' ', trigger: 'blur' }],
        applyDistribute: [{ required: true, message: ' ', trigger: 'change' }],
        sharedOtherBank: [{ required: true, message: ' ', trigger: 'change' }],
        publishAsBI: [{ required: true, message: ' ', trigger: 'change' }],
        indicatorManager: [{ required: true, message: ' ', trigger: 'blur' }]
      },
      // 表单数据
      configForm: {
        indicatorCode: '99A00671',
        indicatorName: '',
        businessScope: '',
        orgScope: '',
        currency: '',
        dataType: '',
        indicatorCategory: '',
        indicatorFrequency: '',
        timeBaseline: '',
        calcMeasure: '日增量',
        permissionGroup: '',
        businessContact: '',
        sharedOtherBank: '是',
        indicatorManager: '',
        manageDept: '',
        businessPhone: '',
        publishAsBI: '',
        creator: '',
        applyDistribute: ''
      },
      // 从指标设计页带入的状态
      currencyTotal: false,
      usdTotal: false,
      // 从指标管理（产品管理）编辑/新建带入的类别
      currentIndicatorCategory: null
    }
  },
  computed: {
    // 币种选项：基础选项 + 从指标设计页带入的本外币合计/综合美元
    currencyOptions() {
      const dynamicOptions = []
      if (this.currencyTotal) {
        dynamicOptions.push({ label: '本外币合计', value: '本外币合计' })
      }
      if (this.usdTotal) {
        dynamicOptions.push({ label: '综合美元', value: '综合美元' })
      }
      return [...dynamicOptions, ...BASE_CURRENCY_OPTIONS]
    }
  },
  mounted() {
    this.formRef = this.$refs.formRef
    // 从路由获取指标编码
    const id = this.$route.query.id
    if (id) {
      this.configForm.indicatorCode = id
      this.configForm.indicatorName = this.$route.query.name || this.configForm.indicatorName
    }

    // 从指标设计页带入的币种选项控制
    const designPageState = sessionStorage.getItem('indicatorDesignState')
    if (designPageState) {
      try {
        const state = JSON.parse(designPageState)
        this.currencyTotal = state.currencyTotal || false
        this.usdTotal = state.usdTotal || false
      } catch (e) {
        console.error('解析指标设计页状态失败', e)
      }
    }

    // 从指标管理（产品管理）编辑/新建带入的类别
    const indicatorManageState = sessionStorage.getItem('indicatorManageState')
    if (indicatorManageState) {
      try {
        const state = JSON.parse(indicatorManageState)
        this.currentIndicatorCategory = state.indicatorCategory || null
        if (this.currentIndicatorCategory) {
          this.configForm.indicatorCategory = this.currentIndicatorCategory
        }
      } catch (e) {
        console.error('解析指标管理页状态失败', e)
      }
    }

    // 如果没有从指标管理页带入类别，则尝试从指标设计页的左侧树选中类别获取
    if (!this.currentIndicatorCategory) {
      const selectedCategory = sessionStorage.getItem('selectedIndicatorCategory')
      if (selectedCategory && selectedCategory !== 'all') {
        this.configForm.indicatorCategory = selectedCategory
      }
    }
  },
  methods: {
    goBack() {
      this.$router.push('/tenant-design/design/indicator-design')
    },
    handleCancel() {
      this.$router.push('/tenant-design/design/indicator-design')
    },
    handleSave() {
      this.$refs.formRef.validate((valid) => {
        if (!valid) {
          return // 校验失败时表单项已标红，不提示
        }
        const form = this.configForm

        // 保存指标数据到 sessionStorage
        const indicatorData = {
          indicatorCode: form.indicatorCode.trim(),
          indicatorName: form.indicatorName ? form.indicatorName.trim() : form.indicatorCode.trim(),
          indicatorCategory: form.indicatorCategory,
          manageDept: form.manageDept,
          orgScope: form.orgScope,
          creator: form.creator,
          businessContact: form.businessContact,
          businessPhone: form.businessPhone,
          indicatorManager: form.indicatorManager,
          businessScope: form.businessScope,
          currency: form.currency,
          dataType: form.dataType,
          indicatorFrequency: form.indicatorFrequency,
          calcMeasure: form.calcMeasure,
          permissionGroup: form.permissionGroup,
          sharedOtherBank: form.sharedOtherBank,
          publishAsBI: form.publishAsBI,
          applyDistribute: form.applyDistribute
        }

        // 存储保存的指标数据
        const savedIndicators = JSON.parse(sessionStorage.getItem('savedIndicators') || '[]')
        const existIndex = savedIndicators.findIndex(item => item.indicatorCode === indicatorData.indicatorCode)
        if (existIndex >= 0) {
          savedIndicators[existIndex] = indicatorData
        } else {
          savedIndicators.push(indicatorData)
        }
        sessionStorage.setItem('savedIndicators', JSON.stringify(savedIndicators))

        // 设置返回状态：指标管理页挂载时按保存的指标编码过滤，直接展示刚保存的那条
        const returnState = {
          selectedCategory: form.indicatorCategory,
          searchForm: {
            name: '',
            code: form.indicatorCode.trim(),
            type: '',
            status: '',
            orgId: '',
            orgLabel: '',
            orgScope: '本级'
          },
          appliedSearchForm: {
            name: '',
            code: form.indicatorCode.trim(),
            type: '',
            status: '',
            orgId: '',
            orgLabel: '',
            orgScope: '本级'
          },
          pagination: { page: 1, pageSize: 20 }
        }
        sessionStorage.setItem('indicatorManageReturnState', JSON.stringify(returnState))

        this.$message.success('保存成功')
        this.$router.push('/tenant-design/product/indicator')
      })
    },
    handleGrayRelease() {
      this.$message.success('灰度发布成功')
    }
  }
}
</script>

<style scoped>
.attribute-config-page {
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

.attr-form >>> .el-form-item {
  margin-bottom: 18px;
}

/* 长标签换行优化 */
.long-label-item >>> .el-form-item__label {
  line-height: 1.5;
  padding-right: 12px;
  white-space: normal;
  word-break: break-all;
}

.long-label-item .label-text {
  display: inline-block;
}
</style>
