import Vue from 'vue'
import Vuex from 'vuex'
import router from '../router'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
    modules: [],
    currentModule: localStorage.getItem('currentModule') || '',
    menuList: [],
    // 租户相关状态
    tenantList: [],
    currentTenantId: localStorage.getItem('currentTenantId') || ''
  },
  mutations: {
    SET_TOKEN(state, token) {
      state.token = token
      localStorage.setItem('token', token)
    },
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
    },
    SET_MODULES(state, modules) {
      state.modules = modules
    },
    SET_CURRENT_MODULE(state, moduleCode) {
      state.currentModule = moduleCode
      localStorage.setItem('currentModule', moduleCode)
      // 触发事件通知菜单加载
      Vue.prototype.$bus.$emit('module-changed', moduleCode)
    },
    SET_MENU_LIST(state, menuList) {
      state.menuList = menuList
    },
    // 租户相关mutations
    SET_TENANT_LIST(state, tenantList) {
      state.tenantList = tenantList
    },
    SET_CURRENT_TENANT(state, tenantId) {
      state.currentTenantId = tenantId
      localStorage.setItem('currentTenantId', tenantId)
    },
    CLEAR_USER(state) {
      state.token = ''
      state.userInfo = {}
      state.modules = []
      state.currentModule = ''
      state.menuList = []
      state.tenantList = []
      state.currentTenantId = ''
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      localStorage.removeItem('currentModule')
      localStorage.removeItem('currentTenantId')
    }
  },
  actions: {
    login({ commit }, userInfo) {
      return new Promise((resolve, reject) => {
        commit('SET_TOKEN', userInfo.token)
        commit('SET_USER_INFO', userInfo)
        commit('SET_MODULES', userInfo.modules || [])
        // 每次登录后，默认使用模块A
        commit('SET_CURRENT_MODULE', 'A')
        resolve()
      })
    },
    logout({ commit }) {
      return new Promise((resolve) => {
        commit('CLEAR_USER')
        router.push('/login')
        resolve()
      })
    }
  },
  getters: {
    token: state => state.token,
    userInfo: state => state.userInfo,
    modules: state => state.modules,
    currentModule: state => state.currentModule,
    menuList: state => state.menuList,
    // 租户相关getters
    tenantList: state => state.tenantList,
    currentTenantId: state => state.currentTenantId
  }
})
