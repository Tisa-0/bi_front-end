<template>
    <div class="layout-container">
        <el-container>
            <!-- 侧边栏 -->
            <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar" :class="{ 'is-collapsed': isCollapse }">
                <!-- Logo区域 -->
                <div class="sidebar-logo" :class="{ 'is-collapsed': isCollapse }" @click="goHome">
                    <div class="logo-icon-wrapper">
                        <i class="el-icon-lock"></i>
                    </div>
                    <span class="logo-text">{{ isTenantDesignMode ? '产品智能定制' : 'BI智慧工作台' }}</span>
                </div>

                <!-- 导航菜单 -->
                <el-scrollbar class="sidebar-scrollbar">
                    <!-- 主项目菜单 - 动态渲染 -->
                    <el-menu v-if="!isTenantDesignMode && menuTreeData.length > 0" :default-active="activeMenu"
                        class="el-menu-vertical" :collapse="isCollapse" background-color="transparent"
                        text-color="#334155" active-text-color="#3672E0" router>

                        <!-- 动态渲染菜单树 - 支持多层级递归 -->
                        <template v-for="menu in sidebarMenus">
                            <!-- 有子菜单的一级菜单 -->
                            <el-submenu v-if="menu.children && menu.children.length > 0" :key="'submenu-' + menu.id"
                                :index="String(menu.id)">
                                <template slot="title">
                                    <i :class="menu.icon || 'el-icon-menu'"></i>
                                    <span>{{ menu.menuName }}</span>
                                </template>
                                <!-- 递归渲染二级菜单 -->
                                <template v-for="child in menu.children">
                                    <!-- 二级菜单有子菜单（三级菜单） -->
                                    <el-submenu v-if="child.children && child.children.length > 0" :key="'submenu-' + child.id"
                                        :index="String(child.id)">
                                        <template slot="title">
                                            <i :class="child.icon || 'el-icon-menu'"></i>
                                            <span>{{ child.menuName }}</span>
                                        </template>
                                        <!-- 递归渲染三级及以下菜单 -->
                                        <el-menu-item v-for="grandChild in child.children" :key="'item-' + grandChild.id"
                                            :index="grandChild.path">
                                            <i :class="grandChild.icon || 'el-icon-document'"></i>
                                            <span slot="title">{{ grandChild.menuName }}</span>
                                        </el-menu-item>
                                    </el-submenu>
                                    <!-- 二级菜单没有子菜单 -->
                                    <el-menu-item v-else :key="'item-' + child.id" :index="child.path">
                                        <i :class="child.icon || 'el-icon-document'"></i>
                                        <span slot="title">{{ child.menuName }}</span>
                                    </el-menu-item>
                                </template>
                            </el-submenu>
                            <!-- 没有子菜单的一级菜单 -->
                            <el-menu-item v-else :key="'menu-' + menu.id" :index="menu.path">
                                <i :class="menu.icon || 'el-icon-document'"></i>
                                <span slot="title">{{ menu.menuName }}</span>
                            </el-menu-item>
                        </template>
                    </el-menu>

                    <!-- 兼容旧版本：没有动态菜单时显示默认菜单 -->
                    <el-menu v-else-if="!isTenantDesignMode && menuTreeData.length === 0" :default-active="activeMenu"
                        class="el-menu-vertical" :collapse="isCollapse" background-color="transparent"
                        text-color="#334155" active-text-color="#3672E0" router>

                        <el-menu-item index="/dashboard">
                            <i class="el-icon-s-home"></i>
                            <span slot="title">首页</span>
                        </el-menu-item>

                        <!-- 权限管理 -->
                        <el-submenu index="/system">
                            <template slot="title">
                                <i class="el-icon-s-tools"></i>
                                <span>权限管理</span>
                            </template>
                            <el-menu-item index="/system/user">
                                <i class="el-icon-user"></i>
                                <span>用户管理</span>
                            </el-menu-item>
                            <el-menu-item index="/system/role">
                                <i class="el-icon-postcard"></i>
                                <span>角色管理</span>
                            </el-menu-item>
                            <el-menu-item index="/system/tenant">
                                <i class="el-icon-office-building"></i>
                                <span>租户管理</span>
                            </el-menu-item>
                        </el-submenu>

                        <!-- 系统管理 -->
                        <el-submenu index="/module">
                            <template slot="title">
                                <i class="el-icon-s-grid"></i>
                                <span>系统管理</span>
                            </template>
                            <el-menu-item index="/module/menu">
                                <i class="el-icon-menu"></i>
                                <span>菜单管理</span>
                            </el-menu-item>
                            <el-menu-item index="/module/api">
                                <i class="el-icon-connection"></i>
                                <span>接口管理</span>
                            </el-menu-item>
                            <el-menu-item index="/flow/definition/list">
                                <i class="el-icon-document"></i>
                                <span>流程设计</span>
                            </el-menu-item>
                        </el-submenu>
                        <!-- 我的待办 -->
                        <el-submenu index="/my">
                            <template slot="title">
                                <i class="el-icon-s-fold"></i>
                                <span>我的待办</span>
                            </template>
                            <el-menu-item index="/my/pending">
                                <i class="el-icon-s-order"></i>
                                <span>待办任务</span>
                            </el-menu-item>
                            <el-menu-item index="/my/initiated">
                                <i class="el-icon-s-claim"></i>
                                <span>我的流转</span>
                            </el-menu-item>
                            <el-menu-item index="/my/approval">
                                <i class="el-icon-s-finance"></i>
                                <span>我的审批</span>
                            </el-menu-item>
                        </el-submenu>
                    </el-menu>

                    <!-- tenant-design 菜单：使用动态菜单数据 -->
                    <el-menu v-else-if="isTenantDesignMode && menuTreeData.length > 0" :default-active="activeMenu"
                        class="el-menu-vertical" :collapse="isCollapse" background-color="transparent"
                        text-color="#334155" active-text-color="#3672E0" router>

                        <!-- 动态渲染菜单树 - 支持多层级递归 -->
                        <template v-for="menu in sidebarMenus">
                            <!-- 有子菜单的（一级菜单） -->
                            <el-submenu v-if="menu.children && menu.children.length > 0" :key="'submenu-' + menu.id"
                                :index="String(menu.id)">
                                <template slot="title">
                                    <i :class="menu.icon || 'el-icon-menu'"></i>
                                    <span>{{ menu.menuName }}</span>
                                </template>
                                <!-- 递归渲染二级菜单 -->
                                <template v-for="child in menu.children">
                                    <!-- 二级菜单有子菜单（三级菜单） -->
                                    <el-submenu v-if="child.children && child.children.length > 0" :key="'submenu-' + child.id"
                                        :index="String(child.id)">
                                        <template slot="title">
                                            <i :class="child.icon || 'el-icon-menu'"></i>
                                            <span>{{ child.menuName }}</span>
                                        </template>
                                        <!-- 递归渲染三级及以下菜单 -->
                                        <el-menu-item v-for="grandChild in child.children" :key="'item-' + grandChild.id"
                                            :index="grandChild.path">
                                            <i :class="grandChild.icon || 'el-icon-document'"></i>
                                            <span slot="title">{{ grandChild.menuName }}</span>
                                        </el-menu-item>
                                    </el-submenu>
                                    <!-- 二级菜单没有子菜单 -->
                                    <el-menu-item v-else :key="'item-' + child.id" :index="child.path">
                                        <i :class="child.icon || 'el-icon-document'"></i>
                                        <span slot="title">{{ child.menuName }}</span>
                                    </el-menu-item>
                                </template>
                            </el-submenu>
                            <!-- 没有子菜单的一级菜单 -->
                            <el-menu-item v-else :key="'menu-' + menu.id" :index="menu.path">
                                <i :class="menu.icon || 'el-icon-document'"></i>
                                <span slot="title">{{ menu.menuName }}</span>
                            </el-menu-item>
                        </template>
                    </el-menu>

                    <!-- tenant-design 无菜单时显示占位 -->
                    <el-menu v-else-if="isTenantDesignMode && menuTreeData.length === 0" :default-active="activeMenu"
                        class="el-menu-vertical" :collapse="isCollapse" background-color="transparent"
                        text-color="#334155" active-text-color="#3672E0" router>
                        <el-menu-item index="/tenant-design/home">
                            <i class="el-icon-s-home"></i>
                            <span slot="title">首页</span>
                        </el-menu-item>
                        <el-menu-item disabled>
                            <i class="el-icon-warning"></i>
                            <span slot="title">暂无菜单权限</span>
                        </el-menu-item>
                    </el-menu>
                </el-scrollbar>
            </el-aside>

            <!-- 主容器 -->
            <el-container>
                <!-- 头部 -->
                <el-header class="header">
                    <div class="header-left">
                        <el-button class="collapse-btn" :icon="isCollapse ? 'el-icon-s-unfold' : 'el-icon-s-fold'"
                            @click="toggleCollapse" size="medium"></el-button>

                        <!-- 租户设计模块快捷入口：静态导航项样式（无下拉、无按钮感） -->
                        <div v-if="!isTenantDesignMode" class="product-nav-item" @click="goToTenantDesign">
                            <i class="el-icon-s-home product-nav-icon"></i>
                            <span class="product-nav-text">产品智能定制</span>
                        </div>

                        <transition name="fade" mode="out-in">
                            <!-- 租户切换器：仅租户设计模块显示 -->
                            <el-select v-if="isTenantDesignMode" v-model="currentTenantCode" placeholder="请选择租户"
                                class="module-select" :loading="tenantLoading" filterable @change="handleTenantChange"
                                :key="tenantList.length">
                                <el-option v-for="tenant in tenantList" :key="tenant.tenantCode" :label="tenant.tenantName"
                                    :value="tenant.tenantCode"></el-option>
                            </el-select>
                        </transition>
                        <transition name="fade" mode="out-in">
                            <span v-if="isTenantDesignMode && tenantList.length === 0 && !tenantLoading"
                                class="module-label" key="tenant-label">
                                <i class="el-icon-office-building"></i>
                                <span>暂无可用租户</span>
                            </span>
                        </transition>

                        <!-- 横向菜单：租户下拉框紧贴右边 -->
                        <template v-if="horizontalMenus.length > 0">
                            <div v-for="hMenu in horizontalMenus" :key="hMenu.id" class="horizontal-nav-item"
                                @click="navigateToMenu(hMenu)">
                                <span>{{ hMenu.menuName }}</span>
                            </div>
                        </template>
                    </div>

                    <div class="header-right">
                        <!-- 返回工作台：静态导航项样式（仅租户设计模块显示） -->
                        <div v-if="isTenantDesignMode" class="back-workbench-item" @click="goToDashboard">
                            <i class="el-icon-s-home back-workbench-icon"></i>
                            <span class="back-workbench-text">返回工作台</span>
                        </div>
                        <el-dropdown @command="handleCommand">
                            <div class="user-info">
                                <div class="user-avatar">
                                    <i class="el-icon-user-solid"></i>
                                </div>
                                <span class="username">{{ userInfo.username }}</span>
                                <i class="el-icon-arrow-down el-icon--right"></i>
                            </div>
                            <el-dropdown-menu slot="dropdown">
                                <el-dropdown-item command="logout">
                                    <i class="el-icon-switch-button"></i>
                                    <span>退出登录</span>
                                </el-dropdown-item>
                            </el-dropdown-menu>
                        </el-dropdown>
                    </div>
                </el-header>

                <!-- 主内容区 -->
                <el-main class="main-content">
                    <transition name="fade-in" mode="out-in">
                        <router-view />
                    </transition>
                </el-main>
            </el-container>
        </el-container>
    </div>
</template>

<script>
import { getMenuTree } from '@/api/modules'
import { getTenantList } from '@/api/tenant'

export default {
    name: 'Layout',
    data() {
        return {
            isCollapse: false,
            currentModule: '',
            tenantLoading: false,
            tenantList: []
        }
    },
    computed: {
        // 从 store 获取模块列表
        modules() {
            const storeModules = this.$store.getters.modules || []
            return storeModules.map(m => ({
                code: m.moduleCode,
                label: m.moduleName,
                multiTenant: m.multiTenant
            }))
        },
        userInfo() {
            return this.$store.getters.userInfo
        },
        menuTreeData() {
            const data = this.$store.getters.menuList || []
            const debugItems = data.map(m => ({ id: m.id, menuName: m.menuName, horizontalMenu: m.horizontalMenu, status: m.status }))
            console.log('[DEBUG menuTreeData]', { count: data.length, items: debugItems })
            return data
        },
        activeMenu() {
            return this.$route.path
        },
        hasSystemMenu() {
            return this.$store.getters.userInfo.roles &&
                (this.$store.getters.userInfo.roles.includes('SUPER_ADMIN'))
        },
        hasModuleMenu() {
            return true
        },
        // 判断当前是否在租户设计模块
        isTenantDesignMode() {
            return this.$route.path.startsWith('/tenant-design')
        },
        // 仅在工作台模式下，筛选出横向菜单（递归查找所有层级）
        horizontalMenus() {
            const result = this.collectHorizontalMenus(this.menuTreeData)
            console.log('[DEBUG horizontalMenus]', { count: result.length, items: JSON.stringify(result) })
            return result
        },
        // 侧边栏菜单：过滤掉横向菜单，只显示普通菜单（递归过滤子菜单）
        sidebarMenus() {
            const result = this.filterSidebarMenus(this.menuTreeData)
            console.log('[DEBUG sidebarMenus]', { count: result.length })
            return result
        },
        // 当前选中的租户ID
        currentTenantCode: {
            get() {
                return this.$store.getters.currentTenantCode
            },
            set(val) {
                this.$store.commit('SET_CURRENT_TENANT_CODE', val)
            }
        }
    },
    watch: {
        // 监听路由变化，动态切换切换器类型
        $route: {
            immediate: true,
            handler(route) {
                // 进入租户设计模块时，加载租户清单
                if (route.path.startsWith('/tenant-design')) {
                    this.loadTenantList()
                }
            }
        },
        // 监听租户ID变化，重新加载菜单（支持切换租户后刷新）
        currentTenantCode: {
            handler(newVal, oldVal) {
                if (newVal && newVal !== oldVal && this.currentModule) {
                    this.loadMenus()
                }
            },
            immediate: true
        }
    },
    mounted() {
        console.log('Layout mounted, currentModule from store:', this.$store.getters.currentModule)
        console.log('Layout mounted, userInfo:', this.$store.getters.userInfo)

        // 从 localStorage 恢复折叠状态
        const savedCollapse = localStorage.getItem('sidebar_collapse')
        if (savedCollapse !== null) {
            this.isCollapse = savedCollapse === 'true'
        } else {
            // 响应式适配：窗口宽度小于1366px时默认折叠
            this.checkScreenWidth()
        }

        // 监听模块切换事件
        this.$bus.$on('module-changed', (moduleCode) => {
            console.log('Layout - received module-changed event:', moduleCode)
            this.currentModule = moduleCode
            this.loadMenus()
        })

        // 初始化模块
        this.initModuleAndLoadMenus()

        // 监听窗口大小变化
        window.addEventListener('resize', this.handleResize)
    },
    beforeDestroy() {
        window.removeEventListener('resize', this.handleResize)
        this.$bus.$off('module-changed')
    },
    methods: {
        // 递归收集所有 horizontalMenu=1 且 status=1 的菜单项（支持多层级）
        collectHorizontalMenus(menus) {
            if (!menus || menus.length === 0) return []
            const result = []
            for (const menu of menus) {
                if (menu.horizontalMenu === 1 && menu.status === 1) {
                    result.push(menu)
                }
                if (menu.children && menu.children.length > 0) {
                    result.push(...this.collectHorizontalMenus(menu.children))
                }
            }
            return result
        },
        // 递归过滤侧边栏菜单：移除 horizontalMenu=1 的菜单，同时递归清理子菜单
        filterSidebarMenus(menus) {
            if (!menus || menus.length === 0) return []
            return menus
                .filter(m => m.horizontalMenu !== 1)
                .map(m => {
                    if (m.children && m.children.length > 0) {
                        return { ...m, children: this.filterSidebarMenus(m.children) }
                    }
                    return m
                })
        },
        // 初始化模块并加载菜单
        async initModuleAndLoadMenus() {
            // 从store获取当前模块
            let currentModule = this.$store.getters.currentModule
            console.log('initModuleAndLoadMenus - currentModule from store:', currentModule)

            // 如果没有当前模块，从用户信息中获取模块列表
            if (!currentModule) {
                const userInfo = this.$store.getters.userInfo || {}
                const modules = userInfo.modules || []

                if (modules.length > 0) {
                    currentModule = modules[0]
                } else {
                    // 使用默认模块 bi_workstation
                    currentModule = 'bi_workstation'
                }

                // 保存到store
                this.$store.commit('SET_CURRENT_MODULE', currentModule)
            }

            // 更新本地状态
            this.currentModule = currentModule

            // 加载菜单
            console.log('initModuleAndLoadMenus - calling loadMenus with module:', currentModule)
            await this.loadMenus()
            console.log('initModuleAndLoadMenus - loadMenus completed')
        },

        // 点击Logo返回首页或切换模块
        goHome() {
            if (this.isTenantDesignMode) {
                // 如果在租户设计模块，点击Logo返回主项目首页
                this.$router.push('/dashboard')
            }
        },
        async loadMenus() {
            try {
                const userInfo = this.$store.getters.userInfo || {}
                const userId = userInfo.userId
                const moduleCode = this.currentModule
                // 模块 bi_wx_product 需要传递租户ID
                const tenantCode = moduleCode === 'bi_wx_product' ? this.currentTenantCode : null

                console.log('loadMenus - params:', { userId, moduleCode, tenantCode })

                if (!moduleCode) {
                    console.warn('loadMenus - currentModule is empty, skip loading menus')
                    return
                }

                // 模块 bi_wx_product 且没有选择租户时，不加载菜单
                if (moduleCode === 'bi_wx_product' && !tenantCode) {
                    console.warn('loadMenus - module bi_wx_product without tenantCode, skip loading menus')
                    this.$store.commit('SET_MENU_LIST', [])
                    return
                }

                console.log('loadMenus - calling getMenuTree API...')
                const res = await getMenuTree({
                    moduleCode: moduleCode,
                    userId: userId,
                    tenantCode: tenantCode
                })
                console.log('loadMenus - API response:', res)
                this.$store.commit('SET_MENU_LIST', res.data || [])
            } catch (error) {
                console.error('loadMenus - 加载菜单失败:', error)
            }
        },
        handleModuleChange(val) {
            this.$store.commit('SET_CURRENT_MODULE', val)
            this.loadMenus()
            // 模块切换显示轻量级提示
            this.$message({
                message: '已切换到 ' + this.modules.find(m => m.code === val)?.label,
                type: 'success',
                duration: 2000
            })
        },
        // 加载租户清单
        async loadTenantList() {
            this.tenantLoading = true
            try {
                const res = await getTenantList()
                // 兼容不同的返回结构
                this.tenantList = res.data || res || []
                this.$store.commit('SET_TENANT_LIST', this.tenantList)

                // 如果没有选中租户，默认选中第一个
                if (!this.currentTenantCode && this.tenantList.length > 0) {
                    this.currentTenantCode = this.tenantList[0].tenantCode
                    this.handleTenantChange(this.currentTenantCode)
                }
            } catch (error) {
                console.error('加载租户列表失败:', error)
                this.$message.error('租户列表加载失败：' + error.message)
                this.tenantList = []
            } finally {
                this.tenantLoading = false
            }
        },
        // 租户切换
        handleTenantChange(tenantCode) {
            const currentTenant = this.tenantList.find(item => item.tenantCode === tenantCode)
            // 提示反馈
            if (currentTenant) {
                this.$message({
                    message: `已切换至【${currentTenant.tenantName}】租户`,
                    type: 'success',
                    duration: 2000
                })
            }
            // 触发事件通知 tenant-design 模块刷新数据
            this.$bus && this.$bus.$emit('tenant-change', tenantCode)
            // 租户切换后重新加载菜单
            this.loadMenus()
        },
        handleMenuSelect(index) {
            // 菜单点击添加轻微动效
        },
        toggleCollapse() {
            this.isCollapse = !this.isCollapse
            // 保存折叠状态到 localStorage
            localStorage.setItem('sidebar_collapse', this.isCollapse)
        },
        checkScreenWidth() {
            // 窗口宽度小于1366px时默认折叠
            if (window.innerWidth < 1366) {
                this.isCollapse = true
            }
        },
        handleResize() {
            // 响应式适配：窗口宽度变化时自动折叠/展开
            if (window.innerWidth < 1366 && !this.isCollapse) {
                this.isCollapse = true
                localStorage.setItem('sidebar_collapse', 'true')
            }
        },
        handleCommand(command) {
            if (command === 'logout') {
                this.handleLogout()
            }
        },
        // 跳转到租户设计模块
        goToTenantDesign() {
            // 切换到产品智能定制模块 bi_wx_product
            this.$store.commit('SET_CURRENT_MODULE', 'bi_wx_product')
            this.$router.push({ path: '/tenant-design/home' })
        },
        // 横向菜单点击跳转
        navigateToMenu(menu) {
            if (menu.path) {
                this.$router.push(menu.path)
            }
        },
        // 返回工作台
        goToDashboard() {
            // 返回工作台时，切换回模块 bi_workstation
            this.$store.commit('SET_CURRENT_MODULE', 'bi_workstation')
            this.$router.push({ path: '/dashboard' })
        },
        handleLogout() {
            this.$confirm('确定要退出登录吗？', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                customClass: 'modern-confirm'
            }).then(() => {
                this.$store.dispatch('logout')
            }).catch(() => { })
        }
    }
}
</script>

<style scoped>
/* ============ 明亮主题 CSS 变量 ============ */
.layout-container {
    height: 100vh;
}

.el-container {
    height: 100%;
}

/* 侧边栏样式 - 科技感 */
.sidebar {
    background: #F8FAFC !important;
    overflow-x: hidden;
    transition: width 0.25s ease-in-out;
    box-shadow: none;
    position: relative;
    border-right: 1px solid #E5E6EB;
}

.sidebar.is-collapsed {
    width: 64px !important;
}

/* Logo样式 - 现代简洁白 */
.sidebar-logo {
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16px;
    color: #1D2129 !important;
    background: rgba(255, 255, 255, 0.95) !important;
    cursor: pointer;
    transition: all 0.25s ease-in-out;
    gap: 12px;
    border-bottom: 1px solid #E5E7EB;
}

.sidebar-logo.is-collapsed {
    padding: 0;
    justify-content: center;
}

.sidebar-logo .logo-text {
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
    opacity: 1;
    transition: opacity 0.25s ease-in-out, width 0.25s ease-in-out;
    overflow: hidden;
    color: #1D2129 !important;
}

.sidebar-logo.is-collapsed .logo-text {
    opacity: 0;
    width: 0;
}

.logo-icon-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 36px;
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, #1677FF 0%, #4096FF 100%);
    border-radius: 10px;
    flex-shrink: 0;
}

.logo-icon-wrapper i {
    font-size: 18px;
    color: #FFFFFF;
}

/* 折叠按钮 - 科技感 */
.sidebar-collapse-btn {
    position: absolute;
    top: 68px;
    right: 8px;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    cursor: pointer;
    color: #1677FF;
    background: rgba(22, 119, 255, 0.1);
    transition: all 0.2s ease;
    z-index: 10;
}

.sidebar-collapse-btn:hover {
    background: rgba(22, 93, 255, 0.2);
    color: #00C6FF;
}

.sidebar-collapse-btn i {
    font-size: 12px;
    transition: transform 0.2s ease;
}

.sidebar-collapse-btn.is-collapsed i {
    transform: rotate(180deg);
}

/* 滚动条 */
.sidebar-scrollbar {
    height: calc(100vh - 100px);
    margin-top: 8px;
}

.sidebar-scrollbar>>>.el-scrollbar__wrap {
    overflow-x: hidden;
}

/* 菜单样式 - 科技感 */
.el-menu-vertical {
    border-right: none;
    background: transparent !important;
}

.el-menu-vertical:not(.el-menu--collapse) {
    width: 220px;
}

/* 菜单项样式 - 灰色主题 */
::v-deep .el-menu-item,
::v-deep .el-submenu__title {
    height: 48px !important;
    line-height: 48px !important;
    margin: 4px 8px !important;
    padding: 0 16px !important;
    border-radius: 6px !important;
    transition: all 0.2s ease;
    color: #4E5969 !important;
}

::v-deep .el-menu-item:hover,
::v-deep .el-submenu__title:hover {
    background: #f5f7fa !important;
    color: #165DFF !important;
}

::v-deep .el-menu-item.is-active,
::v-deep .el-submenu.is-active>.el-submenu__title {
    background: #f5f7fa !important;
    color: #165DFF !important;
    font-weight: 600;
    position: relative;
}

/* 左侧蓝色高亮条 */
::v-deep .el-menu-item.is-active::before,
::v-deep .el-submenu.is-active>.el-submenu__title::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    width: 3px;
    height: 100%;
    background: linear-gradient(180deg, #165DFF 0%, #4096FF 100%);
    border-radius: 0 2px 2px 0;
}

::v-deep .el-menu-item .el-icon,
::v-deep .el-submenu__title .el-icon {
    font-size: 16px !important;
    margin-right: 12px !important;
    color: #86909C !important;
    transition: color 0.2s ease;
}

::v-deep .el-menu-item.is-active .el-icon,
::v-deep .el-submenu.is-active>.el-submenu__title .el-icon {
    color: #165DFF !important;
}

/* 一级菜单加粗 */
::v-deep .el-menu>.el-menu-item,
::v-deep .el-menu>.el-submenu>.el-submenu__title {
    font-weight: 600;
    font-size: 15px;
}

/* 子菜单常规字重 */
::v-deep .el-menu--inline .el-menu-item {
    font-weight: 400 !important;
    font-size: 14px !important;
}

/* 子菜单缩进 */
::v-deep .el-menu .el-menu--inline .el-menu-item {
    padding-left: 48px !important;
}

::v-deep .el-menu .el-menu--inline .el-menu--inline .el-menu-item {
    padding-left: 72px !important;
}

::v-deep .el-menu .el-menu--inline .el-menu--inline .el-menu--inline .el-menu-item {
    padding-left: 96px !important;
}

/* 箭头样式 */
::v-deep .el-submenu__arrow {
    right: 12px !important;
    font-size: 12px !important;
    color: #86909C !important;
    transition: transform 0.2s ease !important;
}

::v-deep .el-submenu.is-opened>.el-submenu__title .el-submenu__arrow {
    transform: rotate(90deg) !important;
    color: #165DFF !important;
}

::v-deep .el-submenu.is-opened>.el-submenu__title {
    color: #4E5969 !important;
    font-weight: 600;
}

/* 头部样式 - 现代简洁白 */
.header {
    background: rgba(255, 255, 255, 0.95) !important;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    padding: 0 20px;
    height: 56px;
    transition: all 0.3s ease;
    border-bottom: 1px solid #E5E7EB;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 12px;
}

.collapse-btn {
    background: #F5F7FA !important;
    border: 1px solid #E5E7EB !important;
    color: #4E5969 !important;
    padding: 8px;
    width: 36px;
    height: 36px;
    font-size: 16px;
    border-radius: 8px;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
}

.collapse-btn:hover {
    background: #F0F7FF !important;
    border-color: #1677FF !important;
    color: #1677FF !important;
}

.module-select {
    width: 180px;
}

::v-deep .module-select .el-input__inner {
    border-radius: 8px;
    border: 1px solid #E5E7EB;
    background: #F5F7FA;
    color: #4E5969;
    height: 36px;
    padding: 0 12px;
}

::v-deep .module-select .el-input__inner::placeholder {
    color: #4E5969;
}

::v-deep .module-select .el-input .el-input__suffix i {
    color: #86909C !important;
    transition: all 0.2s ease;
}

::v-deep .module-select:hover .el-input__inner {
    border-color: #1677FF;
}

::v-deep .module-select:hover .el-input .el-input__suffix i {
    color: #1677FF !important;
}

.module-label {
    font-weight: 500;
    color: #4E5969;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: #F5F7FA;
    border-radius: 8px;
    border: 1px solid #E5E7EB;
    height: 36px;
}

.module-label i {
    color: #4E5969;
    transition: all 0.2s ease;
}

.module-label:hover {
    background: #F0F7FF;
    border-color: #1677FF;
    color: #1677FF;
}

.module-label:hover i {
    color: #1677FF;
}

/* 右侧用户信息 */
.header-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

/* 横向菜单导航项（无图标，简洁样式） */
.horizontal-nav-item {
    display: flex;
    align-items: center;
    height: 100%;
    padding: 0 12px;
    color: #1D2129;
    cursor: pointer;
    transition: color 0.2s ease;
}

.horizontal-nav-item span {
    font-size: 14px;
    font-weight: 500;
    transition: color 0.2s ease;
}

.horizontal-nav-item:hover span {
    color: #165DFF;
}

/* 租户设计模块快捷入口：静态导航项样式（无下拉、无按钮感） */
.product-nav-item {
    display: flex;
    align-items: center;
    height: 100%;
    padding: 0 16px;
    background: transparent;
    color: #1D2129;
    cursor: pointer;
    transition: all 0.2s ease;
    border-radius: 0;
}

/* 图标样式 */
.product-nav-icon {
    font-size: 16px;
    color: #4E5969;
    margin-right: 8px;
    transition: color 0.2s ease;
}

/* 文字样式 */
.product-nav-text {
    font-size: 14px;
    font-weight: 500;
    transition: color 0.2s ease;
}

/* Hover态：融合导航栏的hover效果 */
.product-nav-item:hover {
    background-color: #F5F7FA;
    color: #165DFF;
}

.product-nav-item:hover .product-nav-icon {
    color: #165DFF;
}

/* 返回工作台：静态导航项样式（轻量型，与导航栏融合） */
.back-workbench-item {
    display: flex;
    align-items: center;
    height: 100%;
    padding: 0 16px;
    background: transparent;
    color: #1D2129;
    cursor: pointer;
    transition: all 0.2s ease;
    border-radius: 0;
}

/* 图标样式 */
.back-workbench-icon {
    font-size: 16px;
    color: #4E5969;
    margin-right: 8px;
    transition: color 0.2s ease;
}

/* 文字样式 */
.back-workbench-text {
    font-size: 14px;
    font-weight: 500;
    transition: color 0.2s ease;
}

/* Hover态 */
.back-workbench-item:hover {
    background-color: #F5F7FA;
    color: #165DFF;
}

.back-workbench-item:hover .back-workbench-icon {
    color: #165DFF;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 4px 12px;
    border-radius: 20px;
    background: #F5F7FA;
    border: 1px solid #E5E7EB;
    transition: all 0.2s ease;
    height: 36px;
}

.user-info:hover {
    background: #F0F7FF;
    border-color: #1677FF;
}

.user-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: linear-gradient(135deg, #1677FF 0%, #4096FF 100%);
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(22, 119, 255, 0.15);
}

.user-avatar i {
    font-size: 14px;
    color: #fff;
}

.username {
    color: #1D2129 !important;
    font-weight: 500;
    font-size: 14px;
}

/* 主内容区 */
.main-content {
    background: #F5F7FA;
    padding: 24px;
    min-height: calc(100vh - 60px);
}

/* 页面切换动画 */
.fade-in-enter-active,
.fade-in-leave-active {
    transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-in-enter,
.fade-in-leave-to {
    opacity: 0;
    transform: translateY(10px);
}

/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter,
.fade-leave-to {
    opacity: 0;
}

/* 下拉菜单样式 */
.el-dropdown-menu {
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    border: none;
    padding: 8px;
}

.el-dropdown-menu__item {
    border-radius: 4px;
    padding: 8px 16px;
    color: #475569;
    display: flex;
    align-items: center;
    gap: 8px;
}

.el-dropdown-menu__item:hover {
    background: #F8F9FA;
    color: #3672E0;
}

.el-dropdown-menu__item i {
    font-size: 14px;
}

/* 响应式适配 */
@media screen and (max-width: 1366px) {
    .sidebar {
        width: 64px !important;
    }

    .sidebar-logo {
        padding: 0;
        justify-content: center;
    }

    .sidebar-logo .logo-text {
        opacity: 0;
        width: 0;
    }

    .sidebar-collapse-btn {
        display: none;
    }

    ::v-deep .el-menu-item,
    ::v-deep .el-submenu__title {
        padding: 0 12px !important;
        justify-content: center;
    }

    ::v-deep .el-menu .el-menu--inline .el-menu-item {
        padding-left: 12px !important;
    }
}
</style>
