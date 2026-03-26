import Vue from 'vue'
import Router from 'vue-router'
import Layout from '@/views/Layout'

Vue.use(Router)

export const constantRoutes = [
  {
    path: '/login',
    component: () => import('@/views/Login'),
    hidden: true
  },
  // 兼容旧路径 /module/flow
  {
    path: '/module/flow',
    redirect: '/flow/definition/list'
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard'),
        meta: { title: '首页', icon: 'dashboard' }
      }
    ]
  },
  // 流程管理路由
  {
    path: '/flow',
    component: Layout,
    redirect: '/flow/definition/list',
    meta: { title: '流程管理', icon: 'tree' },
    children: [
      {
        path: 'definition/list',
        name: 'FlowDefinitionList',
        component: () => import('@/views/flow/definition/FlowDefinitionList'),
        meta: { title: '流程设计', icon: 'edit' }
      },
      {
        path: 'design',
        name: 'FlowDesign',
        component: () => import('@/views/flow/design/FlowDesign'),
        meta: { title: '新建流程', icon: 'plus' }
      },
      {
        path: 'instance/detail',
        name: 'FlowDetail',
        component: () => import('@/views/flow/detail/FlowDetail'),
        meta: { title: '流程详情', icon: 'detail' }
      }
    ]
  },
  // 我的待办
  {
    path: '/my',
    component: Layout,
    redirect: '/my/pending',
    meta: { title: '我的待办', icon: 'todo' },
    children: [
      {
        path: 'pending',
        name: 'MyPending',
        component: () => import('@/views/flow/my/MyPending'),
        meta: { title: '待办任务', icon: 'task' }
      },
      {
        path: 'initiated',
        name: 'MyInitiated',
        component: () => import('@/views/flow/my/MyInitiated'),
        meta: { title: '我的流转', icon: 'list' }
      },
      {
        path: 'approval',
        name: 'MyApproval',
        component: () => import('@/views/flow/my/MyApproval'),
        meta: { title: '我的审批', icon: 'approval' }
      }
    ]
  },
  // 权限管理
  {
    path: '/system',
    component: Layout,
    redirect: '/system/user',
    meta: { title: '权限管理', icon: 'system' },
    children: [
      {
        path: 'user',
        name: 'User',
        component: () => import('@/views/common-manage/system/User'),
        meta: { title: '用户管理', icon: 'user' }
      },
      {
        path: 'role',
        name: 'Role',
        component: () => import('@/views/common-manage/system/Role'),
        meta: { title: '角色管理', icon: 'role' }
      },
      {
        path: 'asset-type',
        name: 'AssetType',
        component: () => import('@/views/common-manage/module/AssetType'),
        meta: { title: '资产类型', icon: 's-grid' }
      },
    ]
  },
  // 系统管理
  {
    path: '/module',
    component: Layout,
    redirect: '/module/manage',
    meta: { title: '系统管理', icon: 'module' },
    children: [
      {
        path: 'manage',
        name: 'ModuleManage',
        component: () => import('@/views/common-manage/module/Module'),
        meta: { title: '模块管理', icon: 's-grid' }
      },
      {
        path: 'menu',
        name: 'Menu',
        component: () => import('@/views/common-manage/module/Menu'),
        meta: { title: '菜单管理', icon: 'menu' }
      },
      {
        path: 'api',
        name: 'Api',
        component: () => import('@/views/common-manage/module/Api'),
        meta: { title: '接口管理', icon: 'api' }
      },
      {
        path: 'tenant',
        name: 'Tenant',
        component: () => import('@/views/common-manage/system/Tenant'),
        meta: { title: '租户管理', icon: 'api' }
      },
      {
        path: 'bank-org',
        name: 'BankOrgTree',
        component: () => import('@/views/common-manage/module/BankOrgTree'),
        meta: { title: '银行机构树', icon: 'menu' }
      },
      {
        path: 'flow/admin',
        name: 'FlowAdmin',
        component: () => import('@/views/flow/admin/FlowAdmin'),
        meta: { title: '流程管理', icon: 'flow' }
      },
    ]
  },
  // 租户设计模块（产品智能定制）
  {
    path: '/tenant-design',
    component: Layout,
    redirect: '/tenant-design/home',
    meta: { title: '产品智能定制', icon: 'design' },
    children: [
      {
        path: 'home',
        name: 'TenantDesignHome',
        component: () => import('@/views/tenant-design/pages/home/Home'),
        meta: { title: '首页', icon: 'home' }
      },
      // 设计分析
      {
        path: 'report',
        name: 'TenantReportDesign',
        component: () => import('@/views/tenant-design/pages/design/ReportDesign.vue'),
        meta: { title: '报表设计', noCache: true }
      },
      {
        path: 'screen',
        name: 'TenantScreenDesign',
        component: () => import('@/views/tenant-design/pages/design/ScreenDesign.vue'),
        meta: { title: '大屏设计', noCache: true }
      },
      {
        path: 'tag',
        name: 'TenantTagDesign',
        component: () => import('@/views/tenant-design/pages/design/TagDesign.vue'),
        meta: { title: '标签设计', noCache: true }
      },
      {
        path: 'design/indicator-design',
        name: 'TenantIndicatorDesign',
        component: () => import('@/views/tenant-design/pages/design/IndicatorDesign.vue'),
        meta: { title: '指标设计', noCache: true }
      },
      {
        path: 'design/indicator-design/attribute-config',
        name: 'TenantAttributeConfig',
        component: () => import('@/views/tenant-design/pages/design/AttributeConfig.vue'),
        meta: { title: '属性配置', noCache: true, hidden: true }
      },
      // 数据集编排
      {
        path: 'dataset/zero-code',
        name: 'TenantZeroCode',
        component: () => import('@/views/tenant-design/pages/dataset/ZeroCodeOrchestration.vue'),
        meta: { title: '零代码编排', noCache: true }
      },
      {
        path: 'dataset/sql',
        name: 'TenantSqlOrchestration',
        component: () => import('@/views/tenant-design/pages/dataset/SqlOrchestration.vue'),
        meta: { title: 'SQL编排', noCache: true }
      },
      // 产品管理 - 指标管理
      {
        path: 'product/indicator',
        name: 'TenantProductIndicator',
        component: () => import('@/views/tenant-design/pages/product/IndicatorManage.vue'),
        meta: { title: '指标定义', noCache: true }
      },
      {
        path: 'product/indicator/priority',
        name: 'TenantProductIndicatorPriority',
        component: () => import('@/views/tenant-design/pages/product/IndicatorPriorityManage.vue'),
        meta: { title: '指标优先级管理', noCache: true }
      },
      {
        path: 'product/indicator/history',
        name: 'TenantProductIndicatorHistory',
        component: () => import('@/views/tenant-design/pages/product/IndicatorHistory.vue'),
        meta: { title: '指标历史进度查看', noCache: true }
      },
      {
        path: 'product/indicator/process',
        name: 'TenantProductIndicatorProcess',
        component: () => import('@/views/tenant-design/pages/product/IndicatorProcessManage.vue'),
        meta: { title: '指标加工管理', noCache: true }
      },
      // 产品管理 - 报表管理
      {
        path: 'product/report',
        name: 'TenantProductReport',
        component: () => import('@/views/tenant-design/pages/product/ProductReportManage.vue'),
        meta: { title: '报表管理', noCache: true }
      },
      {
        path: 'product/report/metadata-config',
        name: 'TenantReportMetadataConfig',
        component: () => import('@/views/tenant-design/pages/product/ReportMetadataConfig.vue'),
        meta: { title: '报表元数据配置', noCache: true, hidden: true }
      },
      // 产品管理 - 大屏管理
      {
        path: 'product/screen',
        name: 'TenantProductScreen',
        component: () => import('@/views/tenant-design/pages/product/ProductScreenManage.vue'),
        meta: { title: '大屏管理', noCache: true }
      },
      {
        path: 'product/screen/metadata-config',
        name: 'TenantScreenMetadataConfig',
        component: () => import('@/views/tenant-design/pages/product/ScreenMetadataConfig.vue'),
        meta: { title: '大屏元数据配置', noCache: true, hidden: true }
      },
      // 产品管理 - 标签管理
      {
        path: 'product/tag',
        name: 'TenantProductTag',
        component: () => import('@/views/tenant-design/pages/product/ProductTagManage.vue'),
        meta: { title: '标签定义', noCache: true }
      },
      {
        path: 'product/tag/priority',
        name: 'TenantProductTagPriority',
        component: () => import('@/views/tenant-design/pages/product/TagPriorityManage.vue'),
        meta: { title: '标签优先级管理', noCache: true }
      },
      {
        path: 'product/tag/history',
        name: 'TenantProductTagHistory',
        component: () => import('@/views/tenant-design/pages/product/TagHistory.vue'),
        meta: { title: '标签历史进度查看', noCache: true }
      },
      {
        path: 'product/tag/process',
        name: 'TenantProductTagProcess',
        component: () => import('@/views/tenant-design/pages/product/TagProcessManage.vue'),
        meta: { title: '标签加工管理', noCache: true }
      },
      {
        path: 'product/tag/metadata-config',
        name: 'TenantTagMetadataConfig',
        component: () => import('@/views/tenant-design/pages/product/TagMetadataConfig.vue'),
        meta: { title: '标签元数据配置', noCache: true, hidden: true }
      },
      // 产品管理 - 数据集管理
      {
        path: 'product/dataset',
        name: 'TenantProductDataset',
        component: () => import('@/views/tenant-design/pages/product/DatasetManage.vue'),
        meta: { title: '数据集管理', noCache: true }
      },
      // 个人中心
      {
        path: 'profile/dataset-apply',
        name: 'TenantProfileDatasetApply',
        component: () => import('@/views/tenant-design/pages/profile/DatasetApply.vue'),
        meta: { title: '数据集申请', noCache: true }
      },
      {
        path: 'profile/user-role-apply',
        name: 'TenantProfileUserRoleApply',
        component: () => import('@/views/tenant-design/pages/profile/UserRoleApply.vue'),
        meta: { title: '用户角色申请', noCache: true }
      },
      {
        path: 'profile/approval-mine',
        name: 'TenantProfileApprovalMine',
        component: () => import('@/views/tenant-design/pages/profile/ApprovalMine.vue'),
        meta: { title: '全部审批-我发起的', noCache: true }
      },
      {
        path: 'profile/approval-through-me',
        name: 'TenantProfileApprovalThroughMe',
        component: () => import('@/views/tenant-design/pages/profile/ApprovalThroughMe.vue'),
        meta: { title: '全部审批-流经我的', noCache: true }
      },
      // 系统管理
      {
        path: 'system/role-permission',
        name: 'TenantSystemRolePermission',
        component: () => import('@/views/tenant-design/pages/system/RolePermissionManage.vue'),
        meta: { title: '角色及权限管理', noCache: true }
      },
      {
        path: 'system/data-catalog',
        name: 'TenantSystemDataCatalog',
        component: () => import('@/views/tenant-design/pages/system/DataCatalogManage.vue'),
        meta: { title: '数据目录管理', noCache: true }
      },
      {
        path: 'system/local-dataset-publish',
        name: 'TenantSystemLocalDatasetPublish',
        component: () => import('@/views/tenant-design/pages/system/LocalDatasetPublish.vue'),
        meta: { title: '本地数据集发布', noCache: true }
      },
      {
        path: 'system/menu',
        name: 'TenantSystemMenu',
        component: () => import('@/views/tenant-design/pages/system/MenuManage.vue'),
        meta: { title: '菜单管理', noCache: true }
      },
      {
        path: 'system/public-dataset-apply',
        name: 'TenantSystemPublicDatasetApply',
        component: () => import('@/views/tenant-design/pages/system/PublicDatasetApply.vue'),
        meta: { title: '公共数据集申请', noCache: true }
      },
      {
        path: 'system/approver-config',
        name: 'TenantSystemApproverConfig',
        component: () => import('@/views/tenant-design/pages/system/ApproverConfig.vue'),
        meta: { title: '有权审批人配置', noCache: true }
      },
      {
        path: 'system/datasource',
        name: 'TenantSystemDatasource',
        component: () => import('@/views/tenant-design/pages/system/DatasourceManage.vue'),
        meta: { title: '数据源管理', noCache: true }
      },
      {
        path: 'system/log',
        name: 'TenantSystemLog',
        component: () => import('@/views/tenant-design/pages/system/LogManage.vue'),
        meta: { title: '日志管理', noCache: true }
      },
      {
        path: 'system/dict',
        name: 'TenantSystemDict',
        component: () => import('@/views/tenant-design/pages/system/DictManage.vue'),
        meta: { title: '字典管理', noCache: true }
      },
      {
        path: 'system/dataset-whitelist',
        name: 'TenantSystemDatasetWhitelist',
        component: () => import('@/views/tenant-design/pages/system/DatasetWhitelist.vue'),
        meta: { title: '数据集白名单管理', noCache: true }
      },
      // 数据资产管理
      {
        path: 'asset',
        name: 'TenantAssetManage',
        component: () => import('@/views/tenant-design/pages/asset/AssetManage.vue'),
        meta: { title: '数据资产管理', noCache: true }
      }
    ]
  }
]

const createRouter = () => new Router({
  mode: 'hash',
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher
}

export default router
