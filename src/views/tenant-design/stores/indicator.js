/**
 * tenant-design 独立 store 模块
 * 用于 tenant-design 内部状态管理（如指标设计相关状态）
 */
import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

// 指标类别选项
export const INDICATOR_CATEGORY_OPTIONS = [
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

export default {
  namespaced: true,
  state: {
    // 指标设计相关状态
    selectedCategory: 'all',
    inIndicatorWorkflowFromProduct: false,
    // 从指标设计页带入的币种选项控制
    currencyTotal: false,
    usdTotal: false,
    // 当前指标类别（从指标管理（产品管理）编辑/新建带入）
    currentIndicatorCategory: null,
    // 指标管理页返回状态
    indicatorManageReturnState: null,
    // 指标列表数据（用于保存时更新）
    indicatorList: []
  },
  mutations: {
    SET_SELECTED_CATEGORY(state, category) {
      state.selectedCategory = category
    },
    SET_INDICATOR_WORKFLOW(state, status) {
      state.inIndicatorWorkflowFromProduct = status
    },
    SET_CURRENCY_TOTAL(state, value) {
      state.currencyTotal = value
    },
    SET_USD_TOTAL(state, value) {
      state.usdTotal = value
    },
    SET_CURRENT_INDICATOR_CATEGORY(state, category) {
      state.currentIndicatorCategory = category
    },
    SET_INDICATOR_MANAGE_RETURN_STATE(state, returnState) {
      state.indicatorManageReturnState = returnState
    },
    // 添加或更新指标
    UPSERT_INDICATOR(state, indicator) {
      const index = state.indicatorList.findIndex(
        item => item.indicatorCode === indicator.indicatorCode
      )
      if (index >= 0) {
        Vue.set(state.indicatorList, index, { ...state.indicatorList[index], ...indicator })
      } else {
        state.indicatorList.push(indicator)
      }
    },
    // 清空指标列表
    CLEAR_INDICATOR_LIST(state) {
      state.indicatorList = []
    }
  },
  actions: {
    setSelectedCategory({ commit }, category) {
      commit('SET_SELECTED_CATEGORY', category)
    },
    setInIndicatorWorkflow({ commit }, status) {
      commit('SET_INDICATOR_WORKFLOW', status)
    },
    setCurrencyTotal({ commit }, value) {
      commit('SET_CURRENCY_TOTAL', value)
    },
    setUsdTotal({ commit }, value) {
      commit('SET_USD_TOTAL', value)
    },
    setCurrentIndicatorCategory({ commit }, category) {
      commit('SET_CURRENT_INDICATOR_CATEGORY', category)
    },
    setIndicatorManageReturnState({ commit }, returnState) {
      commit('SET_INDICATOR_MANAGE_RETURN_STATE', returnState)
    },
    // 从属性配置页保存指标
    upsertIndicatorFromConfig({ commit, state }, indicator) {
      commit('UPSERT_INDICATOR', indicator)
    }
  },
  getters: {
    // 获取当前选中的指标（如果存在）
    getIndicatorByCode: (state) => (code) => {
      return state.indicatorList.find(item => item.indicatorCode === code)
    }
  }
}
