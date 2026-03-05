<template>
  <div class="indicator-design-page">
    <aside class="data-column-panel">
      <div class="panel-header">
        <span class="panel-title">数据列</span>
        <el-button type="primary" size="small" @click="handleRefreshDataset">刷新数据集</el-button>
      </div>

      <div class="section">
        <div class="section-label">选择数据集</div>
        <el-popover
          v-model="datasetPopoverVisible"
          placement="bottom-start"
          :width="300"
          trigger="click">
          <div slot="reference">
            <el-input
              :value="selectedDatasetLabel"
              placeholder="请选择或搜索数据集"
              readonly
              clearable
              class="dataset-select"
              @clear="handleDatasetClear">
              <i slot="suffix" class="el-input__icon el-icon-arrow-down"></i>
            </el-input>
          </div>
          <div class="dataset-popover-content">
            <el-input
              v-model="datasetSearchKeyword"
              placeholder="输入搜索"
              clearable
              size="small"
              class="dataset-search-inner">
              <i slot="prefix" class="el-input__icon el-icon-search"></i>
            </el-input>
            <el-tree
              ref="datasetTreeRef"
              :data="filteredDatasetTree"
              :props="treeProps"
              node-key="id"
              :expand-on-click-node="true"
              class="dataset-tree-inner"
              @node-click="handleDatasetNodeClick">
              <span class="tree-node" slot-scope="{ node, data }">
                <i class="tree-node-icon">
                  <i v-if="node.expanded && data.children && data.children.length" class="el-icon-folder-opened"></i>
                  <i v-else-if="data.children && data.children.length" class="el-icon-folder"></i>
                  <i v-else class="el-icon-document"></i>
                </i>
                <span class="tree-node-label">{{ node.label }}</span>
              </span>
            </el-tree>
          </div>
        </el-popover>
        <div v-if="selectedDatasetNode" class="selected-dataset-bar">
          <i class="el-icon-document selected-dataset-icon" style="font-size: 14px;"></i>
          <span class="selected-dataset-name">{{ selectedDatasetNode.label }}</span>
          <el-tag
            size="mini"
            :type="selectedDatasetNode.orchestrationType === 'sql' ? 'warning' : 'success'"
            class="selected-dataset-tag">
            {{ selectedDatasetNode.orchestrationType === 'sql' ? 'SQL编排' : '零代码' }}
          </el-tag>
          <el-button type="text" size="small" class="selected-dataset-edit" @click="handleEditDataset">
            <i class="el-icon-edit" style="font-size: 14px;"></i>
            编辑
          </el-button>
        </div>
      </div>

      <div class="section">
        <div class="section-label">选择字段</div>
        <el-input
          v-model="fieldSearchKeyword"
          placeholder="输入搜索文字"
          class="search-input"
          clearable>
        </el-input>
        <div class="field-list">
          <div v-if="filteredDimensionFields.length" class="field-group">
            <div class="field-group-title">维度</div>
            <div
              v-for="field in filteredDimensionFields"
              :key="field.name"
              class="field-item"
              draggable="true"
              @dragstart="onFieldDragStart($event, field)">
              <span class="field-type dimension">Abc</span>
              <span class="field-name">{{ field.name }}</span>
            </div>
          </div>
          <div v-if="filteredMeasureFields.length" class="field-group">
            <div class="field-group-title">度量</div>
            <div
              v-for="field in filteredMeasureFields"
              :key="field.name"
              class="field-item"
              draggable="true"
              @dragstart="onFieldDragStart($event, field)">
              <span class="field-type measure">#</span>
              <span class="field-name">{{ field.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <div class="main-content-area">
      <div class="form-section">
        <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" class="indicator-form">
          <el-form-item label="指标编号">
            <el-input v-model="formData.indicatorNo" disabled placeholder="99A00577"></el-input>
          </el-form-item>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="机构范围">
                <el-input v-model="formData.orgScope" disabled placeholder="默认关联机构"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="数值属性" prop="valueAttr" required>
                <el-select v-model="formData.valueAttr" placeholder="请选择" style="width: 100%">
                  <el-option label="时点值" value="时点值"></el-option>
                  <el-option label="时期值-从年初累计" value="时期值-从年初累计"></el-option>
                  <el-option label="时期值-从月初累计" value="时期值-从月初累计"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="本外币合计">
                <el-popover placement="bottom-start" :width="260" trigger="click">
                  <div slot="reference"
                    class="field-dropzone field-dropzone-clickable field-dropzone-with-clear"
                    :class="{ 'dropzone-active': isCurrencyTotalDropActive }"
                    @dragover.prevent="isCurrencyTotalDropActive = true"
                    @dragleave="isCurrencyTotalDropActive = false"
                    @drop.prevent="onCurrencyTotalFieldDrop">
                    <el-input
                      v-model="formData.currencyTotal"
                      placeholder="非必选,拖拽度量或点击选择"
                      readonly
                      class="input-in-clear-wrap" />
                    <i
                      v-if="formData.currencyTotal"
                      class="el-icon-close clear-btn-outside"
                      @click.stop="clearCurrencyTotal">
                    </i>
                  </div>
                  <div class="field-selector-list">
                    <div v-if="measureFieldsOnly.length" class="field-selector-group">
                      <div class="field-selector-group-title">度量</div>
                      <div
                        v-for="field in measureFieldsOnly"
                        :key="field.name"
                        class="field-selector-item"
                        @click="formData.currencyTotal = field.name">
                        <span class="field-type measure">#</span>
                        <span class="field-name">{{ field.name }}</span>
                      </div>
                    </div>
                    <div v-else class="field-selector-empty">暂无度量字段</div>
                  </div>
                </el-popover>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="综合美元">
                <el-popover placement="bottom-start" :width="260" trigger="click">
                  <div slot="reference"
                    class="field-dropzone field-dropzone-clickable field-dropzone-with-clear"
                    :class="{ 'dropzone-active': isUsdTotalDropActive }"
                    @dragover.prevent="isUsdTotalDropActive = true"
                    @dragleave="isUsdTotalDropActive = false"
                    @drop.prevent="onUsdTotalFieldDrop">
                    <el-input
                      v-model="formData.usdTotal"
                      placeholder="非必选,拖拽度量或点击选择"
                      readonly
                      class="input-in-clear-wrap" />
                    <i
                      v-if="formData.usdTotal"
                      class="el-icon-close clear-btn-outside"
                      @click.stop="clearUsdTotal">
                    </i>
                  </div>
                  <div class="field-selector-list">
                    <div v-if="measureFieldsOnly.length" class="field-selector-group">
                      <div class="field-selector-group-title">度量</div>
                      <div
                        v-for="field in measureFieldsOnly"
                        :key="field.name"
                        class="field-selector-item"
                        @click="formData.usdTotal = field.name">
                        <span class="field-type measure">#</span>
                        <span class="field-name">{{ field.name }}</span>
                      </div>
                    </div>
                    <div v-else class="field-selector-empty">暂无度量字段</div>
                  </div>
                </el-popover>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="源币种" prop="sourceCurrencyField" class="source-currency-item" required>
            <div class="source-currency-row">
              <div class="source-currency-field-wrap">
                <el-popover placement="bottom-start" :width="260" trigger="click">
                  <div slot="reference"
                    class="source-currency-field-dropzone field-dropzone field-dropzone-clickable"
                    :class="{ 'dropzone-active': isSourceCurrencyDropActive }"
                    @dragover.prevent="isSourceCurrencyDropActive = true"
                    @dragleave="isSourceCurrencyDropActive = false"
                    @drop.prevent="onSourceCurrencyFieldDrop">
                    <el-input
                      v-model="formData.sourceCurrencyField"
                      placeholder="选择维度字段,拖拽或点击"
                      readonly>
                    </el-input>
                  </div>
                  <div class="field-selector-list">
                    <div v-if="dimensionFieldsOnly.length" class="field-selector-group">
                      <div class="field-selector-group-title">维度</div>
                      <div
                        v-for="field in dimensionFieldsOnly"
                        :key="field.name"
                        class="field-selector-item"
                        @click="formData.sourceCurrencyField = field.name">
                        <span class="field-type dimension">Abc</span>
                        <span class="field-name">{{ field.name }}</span>
                      </div>
                    </div>
                    <div v-else class="field-selector-empty">暂无维度字段</div>
                  </div>
                </el-popover>
              </div>
              <el-select
                v-model="formData.sourceCurrencyList"
                multiple
                collapse-tags
                collapse-tags-tooltip
                placeholder="请选择币种类型"
                class="source-currency-select"
                @change="onSourceCurrencyChange">
                <el-option label="全选" value="__all__"></el-option>
                <el-option
                  v-for="curr in currencyOptions"
                  :key="curr.value"
                  :label="curr.label"
                  :value="curr.value">
                </el-option>
              </el-select>
            </div>
          </el-form-item>
          <el-form-item label="全辖县域" prop="scopeTypeField" class="scope-type-item" required>
            <div class="source-currency-row">
              <div class="source-currency-field-wrap">
                <el-popover placement="bottom-start" :width="260" trigger="click">
                  <div slot="reference"
                    class="source-currency-field-dropzone field-dropzone field-dropzone-clickable"
                    :class="{ 'dropzone-active': isScopeTypeDropActive }"
                    @dragover.prevent="isScopeTypeDropActive = true"
                    @dragleave="isScopeTypeDropActive = false"
                    @drop.prevent="onScopeTypeFieldDrop">
                    <el-input
                      v-model="formData.scopeTypeField"
                      placeholder="选择维度字段,拖拽或点击"
                      readonly>
                    </el-input>
                  </div>
                  <div class="field-selector-list">
                    <div v-if="dimensionFieldsOnly.length" class="field-selector-group">
                      <div class="field-selector-group-title">维度</div>
                      <div
                        v-for="field in dimensionFieldsOnly"
                        :key="field.name"
                        class="field-selector-item"
                        @click="formData.scopeTypeField = field.name">
                        <span class="field-type dimension">Abc</span>
                        <span class="field-name">{{ field.name }}</span>
                      </div>
                    </div>
                    <div v-else class="field-selector-empty">暂无维度字段</div>
                  </div>
                </el-popover>
              </div>
              <el-select
                v-model="formData.scopeType"
                placeholder="请选择全辖/县域"
                class="source-currency-select"
                style="width: 100%"
                @change="handleScopeTypeChange">
                <el-option label="全辖" value="全辖"></el-option>
                <el-option label="县域" value="县域"></el-option>
                <el-option label="全辖县域" value="全辖县域"></el-option>
              </el-select>
            </div>
          </el-form-item>
          <el-form-item label="汇总机构" prop="summaryOrg" class="summary-org-item" required>
            <div class="source-currency-field-wrap" style="max-width: 480px">
              <el-popover placement="bottom-start" :width="260" trigger="click">
                <div slot="reference"
                  class="source-currency-field-dropzone field-dropzone field-dropzone-clickable"
                  :class="{ 'dropzone-active': isSummaryOrgDropActive }"
                  @dragover.prevent="isSummaryOrgDropActive = true"
                  @dragleave="isSummaryOrgDropActive = false"
                  @drop.prevent="onSummaryOrgFieldDrop">
                  <el-input
                    v-model="formData.summaryOrg"
                    placeholder="选择维度字段,拖拽或点击"
                    readonly>
                  </el-input>
                </div>
                <div class="field-selector-list">
                  <div v-if="dimensionFieldsOnly.length" class="field-selector-group">
                    <div class="field-selector-group-title">维度</div>
                    <div
                      v-for="field in dimensionFieldsOnly"
                      :key="field.name"
                      class="field-selector-item"
                      @click="formData.summaryOrg = field.name">
                      <span class="field-type dimension">Abc</span>
                      <span class="field-name">{{ field.name }}</span>
                    </div>
                  </div>
                  <div v-else class="field-selector-empty">暂无维度字段</div>
                </div>
              </el-popover>
            </div>
          </el-form-item>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="汇总字段" prop="summaryField" required>
                <el-popover placement="bottom-start" :width="260" trigger="click">
                  <div slot="reference"
                    class="source-currency-field-dropzone field-dropzone field-dropzone-clickable"
                    :class="{ 'dropzone-active': isSummaryFieldDropActive }"
                    @dragover.prevent="isSummaryFieldDropActive = true"
                    @dragleave="isSummaryFieldDropActive = false"
                    @drop.prevent="onSummaryFieldDrop">
                    <el-input
                      v-model="formData.summaryField"
                      placeholder="拖拽或点击"
                      readonly>
                    </el-input>
                  </div>
                  <div class="field-selector-list">
                    <div v-if="fieldList.length" class="field-selector-group">
                      <div v-if="dimensionFieldsOnly.length" class="field-selector-group-title">维度</div>
                      <div
                        v-for="field in dimensionFieldsOnly"
                        :key="field.name"
                        class="field-selector-item"
                        @click="onSummaryFieldSelect(field)">
                        <span class="field-type dimension">Abc</span>
                        <span class="field-name">{{ field.name }}</span>
                      </div>
                      <div v-if="measureFieldsOnly.length" class="field-selector-group-title">度量</div>
                      <div
                        v-for="field in measureFieldsOnly"
                        :key="field.name"
                        class="field-selector-item"
                        @click="onSummaryFieldSelect(field)">
                        <span class="field-type measure">#</span>
                        <span class="field-name">{{ field.name }}</span>
                      </div>
                    </div>
                    <div v-else class="field-selector-empty">暂无字段</div>
                  </div>
                </el-popover>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="汇总方式" prop="summaryMethod" required>
                <el-select
                  v-model="formData.summaryMethod"
                  placeholder="请选择"
                  style="width: 100%">
                  <el-option
                    label="求和"
                    value="求和"
                    :disabled="isSummaryMethodDisabled('求和')">
                  </el-option>
                  <el-option
                    label="计数"
                    value="计数"
                    :disabled="isSummaryMethodDisabled('计数')">
                  </el-option>
                  <el-option
                    label="去重计数"
                    value="去重计数"
                    :disabled="isSummaryMethodDisabled('去重计数')">
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item>
            <el-button @click="handleCancel">取消</el-button>
            <el-button @click="handleTrial">试算</el-button>
            <el-button type="warning" @click="handleSkip">跳过</el-button>
            <el-button type="primary" @click="handleNext">下一步</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 试算结果区域 -->
      <div v-if="showTrialResult" class="trial-result-panel">
        <div class="trial-result-header">
          <span class="trial-result-title">试算结果</span>
          <i class="el-icon-close close-icon" @click="closeTrialResult"></i>
        </div>
        <div class="trial-result-content">
          <el-table :data="tableData" border style="width: 100%">
            <el-table-column prop="orgNo" label="机构编号"></el-table-column>
            <el-table-column prop="currencyCode" label="币种代码"></el-table-column>
            <el-table-column prop="scopeTypeFlag" label="全辖县域标识"></el-table-column>
            <el-table-column prop="pointValue" label="时点值"></el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'IndicatorDesign',
  data() {
    return {
      treeProps: { label: 'label', children: 'children' },
      datasetPopoverVisible: false,
      datasetSearchKeyword: '',
      datasetTreeRef: null,
      datasetTreeData: [
        { id: '1', label: '01_公共通用数据集目录', children: [
          { id: '1-1', label: '存款类', children: [
            { id: '1-1-1', label: '存款账户1', orchestrationType: 'zero-code' },
            { id: '1-1-2', label: '存款账户2', orchestrationType: 'sql' },
          ]},
          { id: '1-2', label: '贷款类', orchestrationType: 'zero-code' },
        ]},
        { id: '2', label: '02_本地特色数据集', orchestrationType: 'zero-code' },
        { id: '3', label: '03_衍生数据集', orchestrationType: 'sql' },
        { id: '4', label: '04_门户案例', orchestrationType: 'zero-code' },
        { id: '5', label: '典型功能演示', orchestrationType: 'zero-code' },
        { id: '6', label: 'yhtest', orchestrationType: 'sql' },
        { id: '7', label: '多机构与跨期计算', orchestrationType: 'sql' },
        { id: '8', label: '基础数据集', orchestrationType: 'zero-code' },
        { id: '9', label: '测试数据集', orchestrationType: 'zero-code' },
        { id: '10', label: '我的工作台(320069188)', orchestrationType: 'zero-code' },
        { id: '11', label: '我的工作台(330036422)', orchestrationType: 'sql' },
      ],
      fieldSearchKeyword: '',
      selectedDatasetId: '',
      formData: {
        indicatorNo: '99A00577',
        orgScope: '默认关联机构',
        currencyTotal: '',
        usdTotal: '',
        sourceCurrencyList: [],
        sourceCurrencyField: '',
        summaryOrg: '',
        summaryField: '',
        summaryMethod: '求和',
        scopeType: '全辖',
        scopeTypeField: '',
        valueAttr: '时点值'
      },
      formRef: null,
      showTrialResult: false,
      isSourceCurrencyDropActive: false,
      isScopeTypeDropActive: false,
      isSummaryOrgDropActive: false,
      isSummaryFieldDropActive: false,
      isCurrencyTotalDropActive: false,
      isUsdTotalDropActive: false,
      currencyOptions: [
        { label: '人民币', value: 'CNY' },
        { label: '美元', value: 'USD' },
        { label: '澳门元', value: 'MOP' },
        { label: '泰国铢', value: 'THB' },
        { label: '港币', value: 'HKD' },
        { label: '日元', value: 'JPY' },
        { label: '欧元', value: 'EUR' },
        { label: '英镑', value: 'GBP' },
        { label: '韩元', value: 'KRW' },
        { label: '新加坡元', value: 'SGD' },
      ],
      datasetFieldsMap: {
        '1': [
          { name: '主金属类别', type: 'dimension' },
          { name: '买卖标识', type: 'dimension' },
          { name: '交易手数', type: 'measure' },
          { name: '交易日期', type: 'dimension' },
          { name: '交易时间', type: 'dimension' },
        ],
        '1-1': [
          { name: '主金属类别', type: 'dimension' },
          { name: '买卖标识', type: 'dimension' },
          { name: '交易手数', type: 'measure' },
          { name: '交易日期', type: 'dimension' },
          { name: '交易时间', type: 'dimension' },
        ],
        '1-1-1': [
          { name: '主金属类别', type: 'dimension' },
          { name: '买卖标识', type: 'dimension' },
          { name: '交易手数', type: 'measure' },
          { name: '交易日期', type: 'dimension' },
          { name: '交易时间', type: 'dimension' },
        ],
        '1-1-2': [
          { name: '机构编码', type: 'dimension' },
          { name: '机构名称', type: 'dimension' },
          { name: '资产余额', type: 'measure' },
          { name: '负债余额', type: 'measure' },
        ],
        '1-2': [
          { name: '客户编号', type: 'dimension' },
          { name: '客户名称', type: 'dimension' },
          { name: '贷款金额', type: 'measure' },
        ],
        '2': [
          { name: '地区代码', type: 'dimension' },
          { name: '地区名称', type: 'dimension' },
          { name: '营收数据', type: 'measure' },
        ],
        '3': [
          { name: '衍生指标A', type: 'measure' },
          { name: '衍生指标B', type: 'measure' },
          { name: '计算周期', type: 'dimension' },
        ],
        '4': [
          { name: '案例编号', type: 'dimension' },
          { name: '案例名称', type: 'dimension' },
        ],
        '5': [
          { name: '演示字段1', type: 'dimension' },
          { name: '演示字段2', type: 'measure' },
        ],
        '6': [
          { name: '测试字段A', type: 'dimension' },
          { name: '测试字段B', type: 'measure' },
        ],
        '7': [
          { name: '机构编号', type: 'dimension' },
          { name: '期初余额', type: 'measure' },
          { name: '期末余额', type: 'measure' },
        ],
        '8': [
          { name: '基础字段1', type: 'dimension' },
          { name: '基础字段2', type: 'measure' },
        ],
        '9': [
          { name: '发布编号', type: 'dimension' },
          { name: '发布时间', type: 'dimension' },
        ],
        '10': [
          { name: '工作台字段A', type: 'dimension' },
          { name: '工作台字段B', type: 'measure' },
        ],
        '11': [
          { name: '工作台字段X', type: 'dimension' },
          { name: '工作台字段Y', type: 'measure' },
        ],
      },
      datasetFormDataMap: {
        '1': { indicatorNo: '99A00577', orgScope: '默认关联机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '1-1': { indicatorNo: '99A00577', orgScope: '默认关联机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '1-1-1': { indicatorNo: '99A00577', orgScope: '默认关联机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '1-1-2': { indicatorNo: '99A00601', orgScope: '全辖机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '集团', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时期值-从年初累计' },
        '1-2': { indicatorNo: '99A00602', orgScope: '分行范围', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '分行', summaryMethod: '求和', scopeType: '县域', scopeTypeField: '', valueAttr: '时点值' },
        '2': { indicatorNo: '99B00101', orgScope: '本地机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '3': { indicatorNo: '99C00101', orgScope: '衍生机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '计数', scopeType: '全辖', scopeTypeField: '', valueAttr: '时期值-从年初累计' },
        '4': { indicatorNo: '99D00101', orgScope: '门户案例', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '5': { indicatorNo: '99E00101', orgScope: '演示机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '6': { indicatorNo: '99F00101', orgScope: '测试机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '7': { indicatorNo: '99G00101', orgScope: '多机构范围', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时期值-从年初累计' },
        '8': { indicatorNo: '99H00101', orgScope: '基础机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '9': { indicatorNo: '99I00101', orgScope: '万象机构', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '10': { indicatorNo: '99J00101', orgScope: '工作台320069188', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
        '11': { indicatorNo: '99K00101', orgScope: '工作台330036422', currencyTotal: '', usdTotal: '', sourceCurrencyList: [], sourceCurrencyField: '', summaryOrg: '', summaryField: '', summaryMethod: '求和', scopeType: '全辖', scopeTypeField: '', valueAttr: '时点值' },
      },
      defaultTableData: [
        { orgNo: 'ORG001', currencyCode: 'CNY', scopeTypeFlag: '全辖', pointValue: 125680.50 },
        { orgNo: 'ORG001', currencyCode: 'USD', scopeTypeFlag: '全辖', pointValue: 89234.20 },
        { orgNo: 'ORG002', currencyCode: 'CNY', scopeTypeFlag: '县域', pointValue: 56320.80 },
        { orgNo: 'ORG002', currencyCode: 'EUR', scopeTypeFlag: '全辖', pointValue: 45210.00 },
        { orgNo: 'ORG003', currencyCode: 'CNY', scopeTypeFlag: '县域', pointValue: 78900.30 },
        { orgNo: 'ORG003', currencyCode: 'JPY', scopeTypeFlag: '全辖', pointValue: 1560000 },
        { orgNo: 'ORG004', currencyCode: 'CNY', scopeTypeFlag: '全辖', pointValue: 234500.75 },
        { orgNo: 'ORG005', currencyCode: 'USD', scopeTypeFlag: '县域', pointValue: 12345.60 },
      ],
      datasetTableDataMap: {
        '1': [],
        '1-1': [],
        '1-1-1': [],
        '1-1-2': [],
        '1-2': [],
        '2': [],
        '3': [],
        '4': [],
        '5': [],
        '6': [],
        '7': [],
        '8': [],
        '9': [],
        '10': [],
        '11': [],
      },
      CATEGORY_TO_DATASET_ID: {
        '测试分类A': '1-1-1', '测试分类B': '1-1-2', '测试分类C': '1-2', '测试分类D': '2', '测试分类E': '3',
        '测试分类F': '4', '测试分类G': '5', '测试分类H': '6', '测试分类I': '7', '测试分类J': '8',
        '测试分类K': '9', '测试分类L': '10', '测试分类M': '11', '测试分类N': '1-1-1', '测试分类O': '1-1-2',
        '测试分类P': '1-2', '测试分类Q': '2', '测试分类R': '3',
      }
    }
  },
  computed: {
    filteredDatasetTree() {
      const kw = (this.datasetSearchKeyword || '').toLowerCase()
      if (!kw) return this.datasetTreeData
      const filter = (nodes) => {
        return nodes.reduce((acc, n) => {
          const match = (n.label || '').toLowerCase().includes(kw)
          const children = (n.children && n.children.length) ? filter(n.children) : []
          if (match || children.length) {
            acc.push({ ...n, children: children.length ? children : undefined })
          }
          return acc
        }, [])
      }
      return filter(this.datasetTreeData)
    },
    selectedDatasetLabel() {
      const findLabel = (nodes, id, path = '') => {
        for (const n of nodes) {
          const cur = path ? `${path} / ${n.label}` : n.label
          if (n.id === id) return cur
          if (n.children && n.children.length) {
            const found = findLabel(n.children, id, cur)
            if (found) return found
          }
        }
        return ''
      }
      return findLabel(this.datasetTreeData, this.selectedDatasetId) || ''
    },
    selectedDatasetNode() {
      const id = this.selectedDatasetId
      if (!id) return null
      const find = (nodes) => {
        for (const n of nodes) {
          if (n.id === id) return n
          if (n.children && n.children.length) {
            const found = find(n.children)
            if (found) return found
          }
        }
        return null
      }
      return find(this.datasetTreeData)
    },
    fieldList() {
      return this.datasetFieldsMap[this.selectedDatasetId] || this.datasetFieldsMap['1-1-1']
    },
    filteredFields() {
      const kw = (this.fieldSearchKeyword || '').toLowerCase()
      const list = this.fieldList
      if (!kw) return list
      return list.filter((f) => f.name.toLowerCase().includes(kw))
    },
    filteredDimensionFields() {
      return this.filteredFields.filter((f) => f.type === 'dimension')
    },
    filteredMeasureFields() {
      return this.filteredFields.filter((f) => f.type === 'measure')
    },
    measureFieldsOnly() {
      return this.fieldList.filter((f) => f.type === 'measure')
    },
    dimensionFieldsOnly() {
      return this.fieldList.filter((f) => f.type === 'dimension')
    },
    summaryFieldType() {
      const name = this.formData.summaryField
      if (!name) return ''
      const f = this.fieldList.find((x) => x.name === name)
      return f ? f.type : ''
    },
    tableData() {
      return this.datasetTableDataMap[this.selectedDatasetId] || this.defaultTableData
    }
  },
  watch: {
    'formData.summaryField': function() {
      if (this.formData.summaryField && this.isSummaryMethodDisabled(this.formData.summaryMethod)) {
        this.setSummaryMethodDefault(this.summaryFieldType)
      }
    },
    'formData.summaryMethod': function() {
      if (this.formData.summaryField && this.isSummaryMethodDisabled(this.formData.summaryMethod)) {
        this.setSummaryMethodDefault(this.summaryFieldType)
      }
    }
  },
  mounted() {
    // 初始化表格数据
    this.datasetTableDataMap = {
      '1': [...this.defaultTableData],
      '1-1': [...this.defaultTableData],
      '1-1-1': [...this.defaultTableData],
      '1-1-2': [
        { orgNo: 'ORG101', currencyCode: 'CNY', scopeTypeFlag: '全辖', pointValue: 356000.00 },
        { orgNo: 'ORG102', currencyCode: 'USD', scopeTypeFlag: '县域', pointValue: 28700.50 },
      ],
      '1-2': [
        { orgNo: 'ORG201', currencyCode: 'CNY', scopeTypeFlag: '全辖', pointValue: 98500.20 },
      ],
      '2': [
        { orgNo: 'ORG301', currencyCode: 'CNY', scopeTypeFlag: '全辖', pointValue: 167800.00 },
        { orgNo: 'ORG301', currencyCode: 'HKD', scopeTypeFlag: '县域', pointValue: 45600.00 },
      ],
      '3': this.defaultTableData.slice(0, 4),
      '4': this.defaultTableData.slice(0, 3),
      '5': this.defaultTableData.slice(0, 5),
      '6': this.defaultTableData.slice(0, 4),
      '7': [...this.defaultTableData],
      '8': this.defaultTableData.slice(0, 6),
      '9': this.defaultTableData.slice(0, 5),
      '10': [...this.defaultTableData],
      '11': [...this.defaultTableData],
    }

    // 从路由获取参数
    const indicatorNoFromQuery = this.$route.query.indicatorNo
    if (indicatorNoFromQuery) {
      this.formData.indicatorNo = String(indicatorNoFromQuery)
    }
  },
  methods: {
    handleRefreshDataset() {
      this.$message.success('数据集已刷新')
    },
    handleDatasetNodeClick(data) {
      const isFile = !(data.children && data.children.length)
      if (isFile) {
        this.selectedDatasetId = data.id
        const newFormData = this.datasetFormDataMap[data.id] || this.datasetFormDataMap['1-1-1']
        this.formData = { ...newFormData }
        this.fieldSearchKeyword = ''
        this.datasetPopoverVisible = false
      }
    },
    handleDatasetClear() {
      this.selectedDatasetId = ''
      this.formData = { ...this.datasetFormDataMap['1-1-1'] }
      this.datasetPopoverVisible = false
    },
    handleEditDataset() {
      const node = this.selectedDatasetNode
      if (!node) return
      const path = node.orchestrationType === 'sql' ? '/tenant-design/dataset/sql' : '/tenant-design/dataset/zero-code'
      this.$router.push({ path, query: { datasetId: node.id } })
    },
    clearCurrencyTotal() {
      this.formData.currencyTotal = ''
    },
    clearUsdTotal() {
      this.formData.usdTotal = ''
    },
    onSourceCurrencyChange(val) {
      const prevHadAll = this.formData.sourceCurrencyList.includes('__all__')
      if (val.includes('__all__')) {
        const allValues = this.currencyOptions.map((c) => c.value)
        if (val.length <= 1) {
          this.formData.sourceCurrencyList = ['__all__', ...allValues]
        } else if (val.length < allValues.length + 1) {
          this.formData.sourceCurrencyList = val.filter((v) => v !== '__all__')
        }
      } else if (prevHadAll) {
        this.formData.sourceCurrencyList = []
      } else {
        this.formData.sourceCurrencyList = val
      }
      if (this.$refs.formRef) {
        this.$refs.formRef.validateField('sourceCurrencyField')
      }
    },
    handleScopeTypeChange() {
      if (this.$refs.formRef) {
        this.$refs.formRef.validateField('scopeTypeField')
      }
    },
    isSummaryMethodDisabled(method) {
      const type = this.summaryFieldType
      if (!type) return false
      if (type === 'dimension') return method === '求和'
      if (type === 'measure') return method === '计数' || method === '去重计数'
      return false
    },
    setSummaryMethodDefault(fieldType) {
      if (fieldType === 'dimension') {
        this.formData.summaryMethod = '计数'
      } else if (fieldType === 'measure') {
        this.formData.summaryMethod = '求和'
      }
    },
    onSummaryFieldSelect(field) {
      this.formData.summaryField = field.name
      this.setSummaryMethodDefault(field.type)
    },
    onFieldDragStart(e, field) {
      e.dataTransfer.setData('text/plain', field.name)
      e.dataTransfer.setData('field-type', field.type)
      e.dataTransfer.effectAllowed = 'copy'
    },
    onSourceCurrencyFieldDrop(e) {
      this.isSourceCurrencyDropActive = false
      const fieldType = e.dataTransfer.getData('field-type')
      if (fieldType !== 'dimension') return
      const fieldName = e.dataTransfer.getData('text/plain')
      if (fieldName) this.formData.sourceCurrencyField = fieldName
    },
    onCurrencyTotalFieldDrop(e) {
      this.isCurrencyTotalDropActive = false
      const fieldType = e.dataTransfer.getData('field-type')
      if (fieldType !== 'measure') return
      const fieldName = e.dataTransfer.getData('text/plain')
      if (fieldName) this.formData.currencyTotal = fieldName
    },
    onUsdTotalFieldDrop(e) {
      this.isUsdTotalDropActive = false
      const fieldType = e.dataTransfer.getData('field-type')
      if (fieldType !== 'measure') return
      const fieldName = e.dataTransfer.getData('text/plain')
      if (fieldName) this.formData.usdTotal = fieldName
    },
    onScopeTypeFieldDrop(e) {
      this.isScopeTypeDropActive = false
      const fieldType = e.dataTransfer.getData('field-type')
      if (fieldType !== 'dimension') return
      const fieldName = e.dataTransfer.getData('text/plain')
      if (fieldName) this.formData.scopeTypeField = fieldName
    },
    onSummaryOrgFieldDrop(e) {
      this.isSummaryOrgDropActive = false
      const fieldType = e.dataTransfer.getData('field-type')
      if (fieldType !== 'dimension') return
      const fieldName = e.dataTransfer.getData('text/plain')
      if (fieldName) this.formData.summaryOrg = fieldName
    },
    onSummaryFieldDrop(e) {
      this.isSummaryFieldDropActive = false
      const fieldType = e.dataTransfer.getData('field-type')
      const fieldName = e.dataTransfer.getData('text/plain')
      if (!fieldName) return
      this.formData.summaryField = fieldName
      this.setSummaryMethodDefault(fieldType)
    },
    handleCancel() {
      this.$router.push('/tenant-design/product/indicator')
    },
    handleTrial() {
      this.showTrialResult = true
    },
    closeTrialResult() {
      this.showTrialResult = false
    },
    handleSkip() {
      if (!this.selectedDatasetId) {
        this.$alert('跳过前数据集不能为空,请先绑定数据集!', '跳过提醒', {
          type: 'warning',
          confirmButtonText: '返回',
        })
        return
      }
      this.$router.push({
        path: '/tenant-design/design/indicator-design/attribute-config',
        query: { datasetId: this.selectedDatasetId },
      })
    },
    handleNext() {
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          this.$router.push({
            path: '/tenant-design/design/indicator-design/attribute-config',
            query: { id: this.formData.indicatorNo, name: this.formData.indicatorNo },
          })
        }
      })
    }
  },
  formRules: {
    valueAttr: [{ required: true, message: ' ', trigger: 'change' }],
    sourceCurrencyField: [
      {
        validator: (rule, value, callback) => {
          const d = this.formData
          if (!d.sourceCurrencyField || !d.sourceCurrencyField.trim() || !d.sourceCurrencyList || !d.sourceCurrencyList.length) {
            callback(new Error(' '))
          } else {
            callback()
          }
        },
        trigger: 'change',
      },
    ],
    scopeTypeField: [
      {
        validator: (rule, value, callback) => {
          const d = this.formData
          if (!d.scopeTypeField || !d.scopeTypeField.trim() || !d.scopeType || !d.scopeType.trim()) {
            callback(new Error(' '))
          } else {
            callback()
          }
        },
        trigger: 'change',
      },
    ],
    summaryOrg: [{ required: true, message: ' ', trigger: 'change' }],
    summaryField: [{ required: true, message: ' ', trigger: 'change' }],
    summaryMethod: [{ required: true, message: ' ', trigger: 'change' }],
  }
}
</script>

<style scoped>
.indicator-design-page {
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: #f5f7fa;
}

.data-column-panel {
  width: 300px;
  flex-shrink: 0;
  background: #fff;
  padding: 16px;
  border-right: 1px solid #e4e7ed;
  overflow-x: hidden;
  overflow-y: auto;
  min-height: 0;
  box-shadow: 2px 0 8px rgba(0,0,0,0.05);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.panel-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.section {
  margin-bottom: 24px;
}

.section-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.dataset-select {
  width: 100%;
}

.dataset-popover-content {
  max-height: 320px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dataset-search-inner {
  margin-bottom: 12px;
  flex-shrink: 0;
}

.dataset-tree-inner {
  flex: 1;
  overflow-y: auto;
  border: none;
}

.dataset-tree-inner >>> .el-tree-node__content {
  height: 32px;
}

.dataset-tree-inner .tree-node {
  display: flex;
  align-items: center;
  flex: 1;
}

.dataset-tree-inner .tree-node-icon {
  margin-right: 8px;
  color: #909399;
  font-size: 16px;
}

.dataset-tree-inner .tree-node-label {
  flex: 1;
}

.selected-dataset-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 8px 10px;
  background: #f0f8ff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.selected-dataset-icon {
  color: #1677ff;
  flex-shrink: 0;
}

.selected-dataset-name {
  font-size: 13px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.selected-dataset-tag {
  flex-shrink: 0;
}

.selected-dataset-edit {
  flex-shrink: 0;
  margin-left: auto;
  font-size: 13px;
}

.search-input {
  margin-bottom: 12px;
}

.field-list {
  max-height: 280px;
  overflow-y: auto;
}

.field-group {
  margin-bottom: 12px;
}

.field-group:last-child {
  margin-bottom: 0;
}

.field-group-title {
  font-size: 12px;
  color: #909399;
  padding: 6px 12px 4px;
  font-weight: 500;
}

.field-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: #333;
  border-bottom: 1px solid #f5f5f5;
  cursor: grab;
}

.field-item:active {
  cursor: grabbing;
}

.field-type {
  flex-shrink: 0;
  width: 24px;
  text-align: center;
  font-size: 12px;
  font-weight: 500;
}

.field-type.dimension {
  color: #409eff;
}

.field-type.measure {
  color: #e6a23c;
}

.field-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.main-content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 16px 24px;
  background: #f5f7fa;
  overflow-y: auto;
}

.form-section {
  background: #fff;
  padding: 20px 24px;
  border-radius: 8px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
  border: 1px solid #e4e7ed;
}

.indicator-form >>> .el-form-item {
  margin-bottom: 16px;
}

.indicator-form >>> .el-form-item .el-input,
.indicator-form >>> .el-form-item .el-select {
  width: 100%;
  max-width: 480px;
}

.source-currency-row {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  width: 100%;
  max-width: 700px;
}

.source-currency-field-wrap {
  flex: 1;
  min-width: 200px;
}

.source-currency-select {
  flex: 0 0 200px;
}

.source-currency-field-dropzone {
  width: 100%;
}

.source-currency-dropzone {
  flex: 1;
  min-width: 0;
}

.source-currency-field-dropzone.dropzone-active,
.source-currency-dropzone.dropzone-active,
.field-dropzone.dropzone-active {
  background: #f0f8ff;
  border-radius: 4px;
}

.dropzone-with-select {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  width: 100%;
}

.dropzone-with-select .field-dropzone,
.dropzone-with-select .source-currency-dropzone {
  flex: 1;
  min-width: 0;
}

.field-dropzone {
  width: 100%;
}

.field-dropzone-clickable {
  cursor: pointer;
}

.field-dropzone-with-clear {
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-dropzone-with-clear .input-in-clear-wrap {
  flex: 1;
  min-width: 0;
}

.clear-btn-outside {
  flex-shrink: 0;
  cursor: pointer;
  font-size: 16px;
  color: #c0c4cc;
}

.clear-btn-outside:hover {
  color: #409eff;
}

.field-selector-empty {
  padding: 24px;
  text-align: center;
  color: #909399;
  font-size: 13px;
}

.select-field-btn {
  flex-shrink: 0;
}

.field-selector-list {
  max-height: 280px;
  overflow-y: auto;
}

.field-selector-group {
  margin-bottom: 8px;
}

.field-selector-group:last-child {
  margin-bottom: 0;
}

.field-selector-group-title {
  font-size: 12px;
  color: #909399;
  padding: 6px 12px 4px;
  font-weight: 500;
}

.field-selector-item {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: #333;
  cursor: pointer;
  border-radius: 4px;
}

.field-selector-item:hover {
  background: #f5f7fa;
}

.field-selector-item .field-type {
  flex-shrink: 0;
  width: 24px;
  text-align: center;
  font-size: 12px;
  font-weight: 500;
}

.field-selector-item .field-type.dimension {
  color: #409eff;
}

.field-selector-item .field-type.measure {
  color: #e6a23c;
}

.field-selector-item .field-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 试算结果面板样式 */
.trial-result-panel {
  margin-top: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
  border: 1px solid #e4e7ed;
  overflow: hidden;
}

.trial-result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
  background: #f5f7fa;
}

.trial-result-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.close-icon {
  cursor: pointer;
  font-size: 18px;
  color: #909399;
  transition: color 0.2s;
}

.close-icon:hover {
  color: #606266;
}

.trial-result-content {
  padding: 16px;
  max-height: 400px;
  overflow-y: auto;
}
</style>
