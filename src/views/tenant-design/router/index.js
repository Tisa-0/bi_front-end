/**
 * tenant-design 独立路由配置
 * 复用主项目 Layout 组件，遵循主项目路由规范
 */
import Layout from '@/views/Layout'

// 导入所有页面组件
const TenantHome = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/home/Home.vue')
const ReportDesign = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/design/ReportDesign.vue')
const ScreenDesign = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/design/ScreenDesign.vue')
const TagDesign = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/design/TagDesign.vue')
const IndicatorDesign = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/design/IndicatorDesign.vue')
const AttributeConfig = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/design/AttributeConfig.vue')
const ZeroCodeOrchestration = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/dataset/ZeroCodeOrchestration.vue')
const SqlOrchestration = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/dataset/SqlOrchestration.vue')
const ProductIndicator = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/IndicatorManage.vue')
const ProductIndicatorPriority = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/IndicatorPriorityManage.vue')
const ProductIndicatorHistory = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/IndicatorHistory.vue')
const ProductIndicatorProcess = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/IndicatorProcessManage.vue')
const ProductReport = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/ProductReportManage.vue')
const ReportMetadataConfig = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/ReportMetadataConfig.vue')
const ProductScreen = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/ProductScreenManage.vue')
const ScreenMetadataConfig = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/ScreenMetadataConfig.vue')
const ProductTag = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/ProductTagManage.vue')
const ProductTagPriority = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/TagPriorityManage.vue')
const ProductTagHistory = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/TagHistory.vue')
const ProductTagProcess = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/TagProcessManage.vue')
const TagMetadataConfig = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/TagMetadataConfig.vue')
const ProductDataset = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/product/DatasetManage.vue')
const ProfileDatasetApply = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/profile/DatasetApply.vue')
const ProfileUserRoleApply = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/profile/UserRoleApply.vue')
const ProfileApprovalMine = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/profile/ApprovalMine.vue')
const ProfileApprovalThroughMe = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/profile/ApprovalThroughMe.vue')
const SystemRolePermission = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/RolePermissionManage.vue')
const SystemDataCatalog = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/DataCatalogManage.vue')
const SystemLocalDatasetPublish = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/LocalDatasetPublish.vue')
const SystemMenu = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/MenuManage.vue')
const SystemPublicDatasetApply = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/PublicDatasetApply.vue')
const SystemApproverConfig = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/ApproverConfig.vue')
const SystemDatasource = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/DatasourceManage.vue')
const SystemLog = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/LogManage.vue')
const SystemDict = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/DictManage.vue')
const SystemDatasetWhitelist = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/DatasetWhitelist.vue')
const SystemTenant = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/system/TenantManage.vue')
const AssetManage = () => import(/* webpackChunkName: "tenant-design" */ '@/views/tenant-design/pages/asset/AssetManage.vue')

// 导出路由配置数组
export default [
    {
        path: '/tenant-design',
        component: Layout,
        redirect: '/tenant-design/home',
        name: 'TenantDesign',
        meta: {
            title: '产品智能定制',
            icon: 'el-icon-s-home',
            permission: 'tenant-design:view'
        },
        children: [
            // 首页
            {
                path: 'home',
                name: 'TenantDesignHome',
                component: TenantHome,
                meta: { title: '租户设计首页', noCache: true }
            },
            // 设计分析
            {
                path: 'report',
                name: 'TenantReportDesign',
                component: ReportDesign,
                meta: { title: '报表设计', noCache: true }
            },
            {
                path: 'screen',
                name: 'TenantScreenDesign',
                component: ScreenDesign,
                meta: { title: '大屏设计', noCache: true }
            },
            {
                path: 'tag',
                name: 'TenantTagDesign',
                component: TagDesign,
                meta: { title: '标签设计', noCache: true }
            },
            {
                path: 'design/indicator-design',
                name: 'TenantIndicatorDesign',
                component: IndicatorDesign,
                meta: { title: '指标设计', noCache: true }
            },
            {
                path: 'design/indicator-design/attribute-config',
                name: 'TenantAttributeConfig',
                component: AttributeConfig,
                meta: { title: '属性配置', noCache: true, hidden: true }
            },
            // 数据集编排
            {
                path: 'dataset/zero-code',
                name: 'TenantZeroCode',
                component: ZeroCodeOrchestration,
                meta: { title: '零代码编排', noCache: true }
            },
            {
                path: 'dataset/sql',
                name: 'TenantSqlOrchestration',
                component: SqlOrchestration,
                meta: { title: 'SQL编排', noCache: true }
            },
            // 产品管理 - 指标管理
            {
                path: 'product/indicator',
                name: 'TenantProductIndicator',
                component: ProductIndicator,
                meta: { title: '指标定义', noCache: true }
            },
            {
                path: 'product/indicator/priority',
                name: 'TenantProductIndicatorPriority',
                component: ProductIndicatorPriority,
                meta: { title: '指标优先级管理', noCache: true }
            },
            {
                path: 'product/indicator/history',
                name: 'TenantProductIndicatorHistory',
                component: ProductIndicatorHistory,
                meta: { title: '指标历史进度查看', noCache: true }
            },
            {
                path: 'product/indicator/process',
                name: 'TenantProductIndicatorProcess',
                component: ProductIndicatorProcess,
                meta: { title: '指标加工管理', noCache: true }
            },
            // 产品管理 - 报表管理
            {
                path: 'product/report',
                name: 'TenantProductReport',
                component: ProductReport,
                meta: { title: '报表管理', noCache: true }
            },
            {
                path: 'product/report/metadata-config',
                name: 'TenantReportMetadataConfig',
                component: ReportMetadataConfig,
                meta: { title: '报表元数据配置', noCache: true, hidden: true }
            },
            // 产品管理 - 大屏管理
            {
                path: 'product/screen',
                name: 'TenantProductScreen',
                component: ProductScreen,
                meta: { title: '大屏管理', noCache: true }
            },
            {
                path: 'product/screen/metadata-config',
                name: 'TenantScreenMetadataConfig',
                component: ScreenMetadataConfig,
                meta: { title: '大屏元数据配置', noCache: true, hidden: true }
            },
            // 产品管理 - 标签管理
            {
                path: 'product/tag',
                name: 'TenantProductTag',
                component: ProductTag,
                meta: { title: '标签定义', noCache: true }
            },
            {
                path: 'product/tag/priority',
                name: 'TenantProductTagPriority',
                component: ProductTagPriority,
                meta: { title: '标签优先级管理', noCache: true }
            },
            {
                path: 'product/tag/history',
                name: 'TenantProductTagHistory',
                component: ProductTagHistory,
                meta: { title: '标签历史进度查看', noCache: true }
            },
            {
                path: 'product/tag/process',
                name: 'TenantProductTagProcess',
                component: ProductTagProcess,
                meta: { title: '标签加工管理', noCache: true }
            },
            {
                path: 'product/tag/metadata-config',
                name: 'TenantTagMetadataConfig',
                component: TagMetadataConfig,
                meta: { title: '标签元数据配置', noCache: true, hidden: true }
            },
            // 产品管理 - 数据集管理
            {
                path: 'product/dataset',
                name: 'TenantProductDataset',
                component: ProductDataset,
                meta: { title: '数据集管理', noCache: true }
            },
            // 个人中心
            {
                path: 'profile/dataset-apply',
                name: 'TenantProfileDatasetApply',
                component: ProfileDatasetApply,
                meta: { title: '数据集申请', noCache: true }
            },
            {
                path: 'profile/user-role-apply',
                name: 'TenantProfileUserRoleApply',
                component: ProfileUserRoleApply,
                meta: { title: '用户角色申请', noCache: true }
            },
            {
                path: 'profile/approval-mine',
                name: 'TenantProfileApprovalMine',
                component: ProfileApprovalMine,
                meta: { title: '全部审批-我发起的', noCache: true }
            },
            {
                path: 'profile/approval-through-me',
                name: 'TenantProfileApprovalThroughMe',
                component: ProfileApprovalThroughMe,
                meta: { title: '全部审批-流经我的', noCache: true }
            },
            // 系统管理
            {
                path: 'system/role-permission',
                name: 'TenantSystemRolePermission',
                component: SystemRolePermission,
                meta: { title: '角色及权限管理', noCache: true }
            },
            {
                path: 'system/data-catalog',
                name: 'TenantSystemDataCatalog',
                component: SystemDataCatalog,
                meta: { title: '数据目录管理', noCache: true }
            },
            {
                path: 'system/local-dataset-publish',
                name: 'TenantSystemLocalDatasetPublish',
                component: SystemLocalDatasetPublish,
                meta: { title: '本地数据集发布', noCache: true }
            },
            {
                path: 'system/menu',
                name: 'TenantSystemMenu',
                component: SystemMenu,
                meta: { title: '菜单管理', noCache: true }
            },
            {
                path: 'system/public-dataset-apply',
                name: 'TenantSystemPublicDatasetApply',
                component: SystemPublicDatasetApply,
                meta: { title: '公共数据集申请', noCache: true }
            },
            {
                path: 'system/approver-config',
                name: 'TenantSystemApproverConfig',
                component: SystemApproverConfig,
                meta: { title: '有权审批人配置', noCache: true }
            },
            {
                path: 'system/datasource',
                name: 'TenantSystemDatasource',
                component: SystemDatasource,
                meta: { title: '数据源管理', noCache: true }
            },
            {
                path: 'system/log',
                name: 'TenantSystemLog',
                component: SystemLog,
                meta: { title: '日志管理', noCache: true }
            },
            {
                path: 'system/dict',
                name: 'TenantSystemDict',
                component: SystemDict,
                meta: { title: '字典管理', noCache: true }
            },
            {
                path: 'system/dataset-whitelist',
                name: 'TenantSystemDatasetWhitelist',
                component: SystemDatasetWhitelist,
                meta: { title: '数据集白名单管理', noCache: true }
            },
            // 租户管理
            {
                path: 'system/tenant',
                name: 'TenantSystemTenant',
                component: SystemTenant,
                meta: { title: '租户管理', noCache: true }
            },
            // 数据资产管理
            {
                path: 'asset',
                name: 'TenantAssetManage',
                component: AssetManage,
                meta: { title: '数据资产管理', noCache: true }
            }
        ]
    }
]
