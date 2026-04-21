import Vue from 'vue'
import Vuex from 'vuex'
import router from '../router'
import { getModuleList } from '@/api/modules'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
    modules: [],
    currentModule: localStorage.getItem('currentModule') || '',
    menuList: [],
    // 绉熸埛鐩稿叧鐘舵€?
    tenantList: [],
    currentTenantCode: localStorage.getItem('currentTenantCode') || ''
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
      state.modules = (modules || []).map(m => ({
        code: m.moduleCode,
        label: m.moduleName,
        ...m
      }))
    },
    SET_CURRENT_MODULE(state, moduleCode) {
      state.currentModule = moduleCode
      localStorage.setItem('currentModule', moduleCode)
      // 瑙﹀彂浜嬩欢閫氱煡鑿滃崟鍔犺浇
      Vue.prototype.$bus.$emit('module-changed', moduleCode)
    },
    SET_MENU_LIST(state, menuList) {
      state.menuList = menuList
    },
    // 绉熸埛鐩稿叧mutations
    SET_TENANT_LIST(state, tenantList) {
      state.tenantList = tenantList
    },
    SET_CURRENT_TENANT_CODE(state, tenantCode) {
      state.currentTenantCode = tenantCode
      localStorage.setItem('currentTenantCode', tenantCode)
    },
    CLEAR_USER(state) {
      state.token = ''
      state.userInfo = {}
      state.modules = []
      state.currentModule = ''
      state.menuList = []
      state.tenantList = []
      state.currentTenantCode = ''
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      localStorage.removeItem('currentModule')
      localStorage.removeItem('currentTenantCode')
    }
  },
  actions: {
    login({ commit }, userInfo) {
      return new Promise((resolve, reject) => {
        commit('SET_TOKEN', userInfo.token)
        commit('SET_USER_INFO', userInfo)
        commit('SET_MODULES', userInfo.modules || [])
        // 姣忔鐧诲綍鍚庯紝榛樿浣跨敤妯″潡 bi_workstation
        commit('SET_CURRENT_MODULE', 'bi_workstation')
        resolve()
      })
    },
    logout({ commit }) {
      return new Promise((resolve) => {
        commit('CLEAR_USER')
        if (router.currentRoute.path !== '/login') {
          router.replace('/login').catch(() => {})
        }
        resolve()
      })
    },
    // 鏇存柊妯″潡鍒楄〃
    updateModules({ commit }) {
      return new Promise((resolve, reject) => {
        getModuleList().then(res => {
          if (res.code === 200) {
            commit('SET_MODULES', res.data || [])
            resolve(res.data)
          } else {
            reject(new Error(res.message || '鑾峰彇妯″潡鍒楄〃澶辫触'))
          }
        }).catch(err => {
          reject(err)
        })
      })
    }
  },
  getters: {
    token: state => state.token,
    userInfo: state => state.userInfo,
    modules: state => state.modules,
    currentModule: state => state.currentModule,
    menuList: state => state.menuList,
    // 绉熸埛鐩稿叧getters
    tenantList: state => state.tenantList,
    currentTenantCode: state => state.currentTenantCode,
    // 鍒ゆ柇褰撳墠妯″潡鏄惁鏄绉熸埛妯″潡
    isCurrentModuleMultiTenant: state => {
      const currentModule = state.modules.find(m => m.moduleCode === state.currentModule)
      return currentModule && currentModule.multiTenant === 1
    },
    // 鏍规嵁妯″潡缂栫爜鍒ゆ柇鏄惁鏄绉熸埛妯″潡
    isModuleMultiTenant: state => moduleCode => {
      const module = state.modules.find(m => m.moduleCode === moduleCode)
      return module && module.multiTenant === 1
    },
    // 鑾峰彇妯″潡淇℃伅
    getModuleByCode: state => moduleCode => {
      return state.modules.find(m => m.moduleCode === moduleCode)
    }
  }
})

