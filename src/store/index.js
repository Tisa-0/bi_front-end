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
    // 租户相关状态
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
        // 每次登录后，默认使用模块 bi_workstation
        commit('SET_CURRENT_MODULE', 'bi_workstation')
        resolve()
      })
    },
    logout({ commit }) {
      return new Promise((resolve) => {
        commit('CLEAR_USER')
        router.push('/login')
        resolve()
      })
    },
    // 更新模块列表
    updateModules({ commit }) {
      return new Promise((resolve, reject) => {
        getModuleList().then(res => {
          if (res.code === 200) {
            commit('SET_MODULES', res.data || [])
            resolve(res.data)
          } else {
            reject(new Error(res.message || '获取模块列表失败'))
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
    // 租户相关getters
    tenantList: state => state.tenantList,
    currentTenantCode: state => state.currentTenantCode,
    // 判断当前模块是否是多租户模块
    isCurrentModuleMultiTenant: state => {
      const currentModule = state.modules.find(m => m.moduleCode === state.currentModule)
      return currentModule && currentModule.multiTenant === 1
    },
    // 根据模块编码判断是否是多租户模块
    isModuleMultiTenant: state => moduleCode => {
      const module = state.modules.find(m => m.moduleCode === moduleCode)
      return module && module.multiTenant === 1
    },
    // 获取模块信息
    getModuleByCode: state => moduleCode => {
      return state.modules.find(m => m.moduleCode === moduleCode)
    }
  }
})
