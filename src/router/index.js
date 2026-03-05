import Vue from 'vue'
import Router from 'vue-router'
import store from '../store'

// 导入 tenant-design 独立路由
import tenantDesignRoutes from '@/views/tenant-design/router'

Vue.use(Router)

// 主项目路由配置
const mainRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/',
    name: 'Layout',
    redirect: '/dashboard',
    component: () => import('@/views/Layout.vue'),
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue')
      },
      {
        path: '/system/user',
        name: 'UserManagement',
        component: () => import('@/views/common-manage/system/User.vue')
      },
      {
        path: '/system/role',
        name: 'RoleManagement',
        component: () => import('@/views/common-manage/system/Role.vue')
      },
      {
        path: '/module/menu',
        name: 'MenuManagement',
        component: () => import('@/views/common-manage/module/Menu.vue')
      },
      {
        path: '/module/api',
        name: 'ApiManagement',
        component: () => import('@/views/common-manage/module/Api.vue')
      }
    ]
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/404.vue')
  },
  {
    path: '*',
    redirect: '/404'
  }
]

// 合并所有路由（tenant-design路由与主路由同级）
// 注意：路由顺序很重要，路径带参数的路由要在通配符路由之前
const routes = [
  // 兼容旧路由 - 重定向到新的流程管理路由（放在最前面）
  {
    path: '/process-designer/:id?',
    redirect: to => `/module/flow/designer${to.params.id ? '/' + to.params.id : ''}`
  },
  ...mainRoutes,
  ...tenantDesignRoutes
]

const router = new Router({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = store.getters.token
  if (to.path === '/login') {
    next()
  } else {
    if (token) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
