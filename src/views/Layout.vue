<template>
    <div class="layout-container">
        <el-container>
            <!-- 渚ц竟鏍?-->
            <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar" :class="{ 'is-collapsed': isCollapse }">
                <!-- Logo鍖哄煙 -->
                <div class="sidebar-logo" :class="{ 'is-collapsed': isCollapse }" @click="goHome">
                    <div class="logo-icon-wrapper">
                        <i class="el-icon-lock"></i>
                    </div>
                    <span class="logo-text">{{ isTenantDesignMode ? '产品智能定制' : 'BI智慧工作台' }}</span>
                </div>

                <!-- 瀵艰埅鑿滃崟 -->
                <el-scrollbar class="sidebar-scrollbar">
                    <!-- 涓婚」鐩彍鍗?- 鍔ㄦ€佹覆鏌?-->
                    <el-menu v-if="!isTenantDesignMode && sidebarMenus.length > 0" :default-active="activeMenu"
                        class="el-menu-vertical" :collapse="isCollapse" background-color="transparent"
                        text-color="#334155" active-text-color="#3672E0" router>

                        <!-- 鍔ㄦ€佹覆鏌撹彍鍗曟爲 - 鏀寔澶氬眰绾ч€掑綊 -->
                        <template v-for="menu in sidebarMenus">
                            <!-- 鏈夊瓙鑿滃崟鐨勪竴绾ц彍鍗?-->
                            <el-submenu v-if="menu.children && menu.children.length > 0" :key="'submenu-' + menu.id"
                                :index="String(menu.id)">
                                <template slot="title">
                                    <i :class="menu.icon || 'el-icon-menu'"></i>
                                    <span>{{ menu.menuName }}</span>
                                </template>
                                <!-- 閫掑綊娓叉煋浜岀骇鑿滃崟 -->
                                <template v-for="child in menu.children">
                                    <!-- 浜岀骇鑿滃崟鏈夊瓙鑿滃崟锛堜笁绾ц彍鍗曪級 -->
                                    <el-submenu v-if="child.children && child.children.length > 0" :key="'submenu-' + child.id"
                                        :index="String(child.id)">
                                        <template slot="title">
                                            <i :class="child.icon || 'el-icon-menu'"></i>
                                            <span>{{ child.menuName }}</span>
                                        </template>
                                        <!-- 閫掑綊娓叉煋涓夌骇鍙婁互涓嬭彍鍗?-->
                                        <el-menu-item v-for="grandChild in child.children" :key="'item-' + grandChild.id"
                                            :index="grandChild.path">
                                            <i :class="grandChild.icon || 'el-icon-document'"></i>
                                            <span slot="title">{{ grandChild.menuName }}</span>
                                        </el-menu-item>
                                    </el-submenu>
                                    <!-- 浜岀骇鑿滃崟娌℃湁瀛愯彍鍗?-->
                                    <el-menu-item v-else :key="'item-' + child.id" :index="child.path">
                                        <i :class="child.icon || 'el-icon-document'"></i>
                                        <span slot="title">{{ child.menuName }}</span>
                                    </el-menu-item>
                                </template>
                            </el-submenu>
                            <!-- 娌℃湁瀛愯彍鍗曠殑涓€绾ц彍鍗?-->
                            <el-menu-item v-else :key="'menu-' + menu.id" :index="menu.path">
                                <i :class="menu.icon || 'el-icon-document'"></i>
                                <span slot="title">{{ menu.menuName }}</span>
                            </el-menu-item>
                        </template>
                    </el-menu>

                    <!-- 鍏煎鏃х増鏈細娌℃湁鍔ㄦ€佽彍鍗曟椂鏄剧ず榛樿鑿滃崟 -->
                    <el-menu v-else-if="!isTenantDesignMode && sidebarMenus.length === 0" :default-active="activeMenu"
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

                    <!-- tenant-design 鑿滃崟锛氫娇鐢ㄥ姩鎬佽彍鍗曟暟鎹?-->
                    <el-menu v-else-if="isTenantDesignMode && sidebarMenus.length > 0" :default-active="activeMenu"
                        class="el-menu-vertical" :collapse="isCollapse" background-color="transparent"
                        text-color="#334155" active-text-color="#3672E0" router>

                        <!-- 鍔ㄦ€佹覆鏌撹彍鍗曟爲 - 鏀寔澶氬眰绾ч€掑綊 -->
                        <template v-for="menu in sidebarMenus">
                            <!-- 鏈夊瓙鑿滃崟鐨勶紙涓€绾ц彍鍗曪級 -->
                            <el-submenu v-if="menu.children && menu.children.length > 0" :key="'submenu-' + menu.id"
                                :index="String(menu.id)">
                                <template slot="title">
                                    <i :class="menu.icon || 'el-icon-menu'"></i>
                                    <span>{{ menu.menuName }}</span>
                                </template>
                                <!-- 閫掑綊娓叉煋浜岀骇鑿滃崟 -->
                                <template v-for="child in menu.children">
                                    <!-- 浜岀骇鑿滃崟鏈夊瓙鑿滃崟锛堜笁绾ц彍鍗曪級 -->
                                    <el-submenu v-if="child.children && child.children.length > 0" :key="'submenu-' + child.id"
                                        :index="String(child.id)">
                                        <template slot="title">
                                            <i :class="child.icon || 'el-icon-menu'"></i>
                                            <span>{{ child.menuName }}</span>
                                        </template>
                                        <!-- 閫掑綊娓叉煋涓夌骇鍙婁互涓嬭彍鍗?-->
                                        <el-menu-item v-for="grandChild in child.children" :key="'item-' + grandChild.id"
                                            :index="grandChild.path">
                                            <i :class="grandChild.icon || 'el-icon-document'"></i>
                                            <span slot="title">{{ grandChild.menuName }}</span>
                                        </el-menu-item>
                                    </el-submenu>
                                    <!-- 浜岀骇鑿滃崟娌℃湁瀛愯彍鍗?-->
                                    <el-menu-item v-else :key="'item-' + child.id" :index="child.path">
                                        <i :class="child.icon || 'el-icon-document'"></i>
                                        <span slot="title">{{ child.menuName }}</span>
                                    </el-menu-item>
                                </template>
                            </el-submenu>
                            <!-- 娌℃湁瀛愯彍鍗曠殑涓€绾ц彍鍗?-->
                            <el-menu-item v-else :key="'menu-' + menu.id" :index="menu.path">
                                <i :class="menu.icon || 'el-icon-document'"></i>
                                <span slot="title">{{ menu.menuName }}</span>
                            </el-menu-item>
                        </template>
                    </el-menu>

                    <!-- tenant-design 鏃犺彍鍗曟椂鏄剧ず鍗犱綅 -->
                    <el-menu v-else-if="isTenantDesignMode && sidebarMenus.length === 0" :default-active="activeMenu"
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

            <!-- 涓诲鍣?-->
            <el-container>
                <!-- 澶撮儴 -->
                <el-header class="header">
                    <div class="header-left">
                        <el-button class="collapse-btn" :icon="isCollapse ? 'el-icon-s-unfold' : 'el-icon-s-fold'"
                            @click="toggleCollapse" size="medium"></el-button>

                        <!-- 绉熸埛璁捐妯″潡蹇嵎鍏ュ彛锛氶潤鎬佸鑸」鏍峰紡锛堟棤涓嬫媺銆佹棤鎸夐挳鎰燂級 -->
                        <div v-if="!isTenantDesignMode" class="product-nav-item" @click="goToTenantDesign">
                            <i class="el-icon-s-home product-nav-icon"></i>
                            <span class="product-nav-text">产品智能定制</span>
                        </div>

                        <transition name="fade" mode="out-in">
                            <!-- 绉熸埛鍒囨崲鍣細浠呯鎴疯璁℃ā鍧楁樉绀?-->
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

                        <!-- 妯悜鑿滃崟锛氱鎴蜂笅鎷夋绱ц创鍙宠竟 -->
                        <template v-if="horizontalMenus.length > 0">
                            <div v-for="hMenu in horizontalMenus" :key="hMenu.id" class="horizontal-nav-item"
                                @click="navigateToMenu(hMenu)">
                                <span>{{ hMenu.menuName }}</span>
                            </div>
                        </template>
                    </div>

                    <div class="header-right">
                        <!-- 杩斿洖宸ヤ綔鍙帮細闈欐€佸鑸」鏍峰紡锛堜粎绉熸埛璁捐妯″潡鏄剧ず锛?-->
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

                <!-- 涓诲唴瀹瑰尯 -->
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
        // 浠?store 鑾峰彇妯″潡鍒楄〃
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
        // 鍒ゆ柇褰撳墠鏄惁鍦ㄧ鎴疯璁℃ā鍧?
        isTenantDesignMode() {
            return this.$route.path.startsWith('/tenant-design')
        },
        // 浠呭湪宸ヤ綔鍙版ā寮忎笅锛岀瓫閫夊嚭妯悜鑿滃崟锛堥€掑綊鏌ユ壘鎵€鏈夊眰绾э級
        horizontalMenus() {
            const result = this.collectHorizontalMenus(this.menuTreeData)
            console.log('[DEBUG horizontalMenus]', { count: result.length, items: JSON.stringify(result) })
            return result
        },
        // 渚ц竟鏍忚彍鍗曪細杩囨护鎺夋í鍚戣彍鍗曪紝鍙樉绀烘櫘閫氳彍鍗曪紙閫掑綊杩囨护瀛愯彍鍗曪級
        sidebarMenus() {
            const result = this.filterSidebarMenus(this.menuTreeData)
            console.log('[DEBUG sidebarMenus]', { count: result.length })
            return result
        },
        // 褰撳墠閫変腑鐨勭鎴稩D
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
        // 鐩戝惉璺敱鍙樺寲锛屽姩鎬佸垏鎹㈠垏鎹㈠櫒绫诲瀷
        $route: {
            immediate: true,
            handler(route) {
                // 杩涘叆绉熸埛璁捐妯″潡鏃讹紝鍔犺浇绉熸埛娓呭崟
                if (route.path.startsWith('/tenant-design')) {
                    this.loadTenantList()
                }
            }
        },
        // 鐩戝惉绉熸埛ID鍙樺寲锛岄噸鏂板姞杞借彍鍗曪紙鏀寔鍒囨崲绉熸埛鍚庡埛鏂帮級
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

        // 浠?localStorage 鎭㈠鎶樺彔鐘舵€?
        const savedCollapse = localStorage.getItem('sidebar_collapse')
        if (savedCollapse !== null) {
            this.isCollapse = savedCollapse === 'true'
        } else {
            // 鍝嶅簲寮忛€傞厤锛氱獥鍙ｅ搴﹀皬浜?366px鏃堕粯璁ゆ姌鍙?
            this.checkScreenWidth()
        }

        // 鐩戝惉妯″潡鍒囨崲浜嬩欢
        this.$bus.$on('module-changed', (moduleCode) => {
            console.log('Layout - received module-changed event:', moduleCode)
            this.currentModule = moduleCode
            this.loadMenus()
        })

        // 鍒濆鍖栨ā鍧?
        this.initModuleAndLoadMenus()

        // 鐩戝惉绐楀彛澶у皬鍙樺寲
        window.addEventListener('resize', this.handleResize)
    },
    beforeDestroy() {
        window.removeEventListener('resize', this.handleResize)
        this.$bus.$off('module-changed')
    },
    methods: {
        // 閫掑綊鏀堕泦鎵€鏈?horizontalMenu=1 涓?status=1 鐨勮彍鍗曢」锛堟敮鎸佸灞傜骇锛?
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
        // 閫掑綊杩囨护渚ц竟鏍忚彍鍗曪細绉婚櫎 horizontalMenu=1 鐨勮彍鍗曪紝鍚屾椂閫掑綊娓呯悊瀛愯彍鍗?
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
        // 鍒濆鍖栨ā鍧楀苟鍔犺浇鑿滃崟
        async initModuleAndLoadMenus() {
            // 浠巗tore鑾峰彇褰撳墠妯″潡
            let currentModule = this.$store.getters.currentModule
            console.log('initModuleAndLoadMenus - currentModule from store:', currentModule)

            // 濡傛灉娌℃湁褰撳墠妯″潡锛屼粠鐢ㄦ埛淇℃伅涓幏鍙栨ā鍧楀垪琛?
            if (!currentModule) {
                const userInfo = this.$store.getters.userInfo || {}
                const modules = userInfo.modules || []

                if (modules.length > 0) {
                    currentModule = modules[0]
                } else {
                    // 浣跨敤榛樿妯″潡 bi_workstation
                    currentModule = 'bi_workstation'
                }

                // 淇濆瓨鍒皊tore
                this.$store.commit('SET_CURRENT_MODULE', currentModule)
            }

            // 鏇存柊鏈湴鐘舵€?
            this.currentModule = currentModule

            // 鍔犺浇鑿滃崟
            console.log('initModuleAndLoadMenus - calling loadMenus with module:', currentModule)
            await this.loadMenus()
            console.log('initModuleAndLoadMenus - loadMenus completed')
        },

        // 鐐瑰嚮Logo杩斿洖首页鎴栧垏鎹㈡ā鍧?
        goHome() {
            if (this.isTenantDesignMode) {
                // 濡傛灉鍦ㄧ鎴疯璁℃ā鍧楋紝鐐瑰嚮Logo杩斿洖涓婚」鐩椤?
                this.$router.push('/dashboard')
            }
        },
        async loadMenus() {
            try {
                const userInfo = this.$store.getters.userInfo || {}
                const userId = userInfo.userId
                const moduleCode = this.currentModule
                // 妯″潡 bi_wx_product 闇€瑕佷紶閫掔鎴稩D
                const tenantCode = moduleCode === 'bi_wx_product' ? this.currentTenantCode : null

                console.log('loadMenus - params:', { userId, moduleCode, tenantCode })

                if (!moduleCode) {
                    console.warn('loadMenus - currentModule is empty, skip loading menus')
                    return
                }

                // 妯″潡 bi_wx_product 涓旀病鏈夐€夋嫨绉熸埛鏃讹紝涓嶅姞杞借彍鍗?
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
                console.error('loadMenus - 鍔犺浇鑿滃崟澶辫触:', error)
            }
        },
        handleModuleChange(val) {
            this.$store.commit('SET_CURRENT_MODULE', val)
            this.loadMenus()
            // 妯″潡鍒囨崲鏄剧ず杞婚噺绾ф彁绀?
            this.$message({
                message: '宸插垏鎹㈠埌 ' + this.modules.find(m => m.code === val)?.label,
                type: 'success',
                duration: 2000
            })
        },
        // 鍔犺浇绉熸埛娓呭崟
        async loadTenantList() {
            this.tenantLoading = true
            try {
                const res = await getTenantList()
                // 鍏煎涓嶅悓鐨勮繑鍥炵粨鏋?
                this.tenantList = res.data || res || []
                this.$store.commit('SET_TENANT_LIST', this.tenantList)

                // 濡傛灉娌℃湁閫変腑绉熸埛锛岄粯璁ら€変腑绗竴涓?
                if (!this.currentTenantCode && this.tenantList.length > 0) {
                    this.currentTenantCode = this.tenantList[0].tenantCode
                    this.handleTenantChange(this.currentTenantCode)
                }
            } catch (error) {
                console.error('鍔犺浇绉熸埛鍒楄〃澶辫触:', error)
                this.$message.error('租户列表加载失败: ' + (error.message || '未知错误'))
                this.tenantList = []
            } finally {
                this.tenantLoading = false
            }
        },
        // 绉熸埛鍒囨崲
        handleTenantChange(tenantCode) {
            const currentTenant = this.tenantList.find(item => item.tenantCode === tenantCode)
            // 鎻愮ず鍙嶉
            if (currentTenant) {
                this.$message({
                    message: `已切换至【${currentTenant.tenantName}】租户`,
                    type: 'success',
                    duration: 2000
                })
            }
            // 瑙﹀彂浜嬩欢閫氱煡 tenant-design 妯″潡鍒锋柊鏁版嵁
            this.$bus && this.$bus.$emit('tenant-change', tenantCode)
            // 绉熸埛鍒囨崲鍚庨噸鏂板姞杞借彍鍗?
            this.loadMenus()
        },
        handleMenuSelect(index) {
            // 鑿滃崟鐐瑰嚮娣诲姞杞诲井鍔ㄦ晥
        },
        toggleCollapse() {
            this.isCollapse = !this.isCollapse
            // 淇濆瓨鎶樺彔鐘舵€佸埌 localStorage
            localStorage.setItem('sidebar_collapse', this.isCollapse)
        },
        checkScreenWidth() {
            // 绐楀彛瀹藉害灏忎簬1366px鏃堕粯璁ゆ姌鍙?
            if (window.innerWidth < 1366) {
                this.isCollapse = true
            }
        },
        handleResize() {
            // 鍝嶅簲寮忛€傞厤锛氱獥鍙ｅ搴﹀彉鍖栨椂鑷姩鎶樺彔/灞曞紑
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
        // 璺宠浆鍒扮鎴疯璁℃ā鍧?
        goToTenantDesign() {
            // 鍒囨崲鍒颁骇鍝佹櫤鑳藉畾鍒舵ā鍧?bi_wx_product
            this.$store.commit('SET_CURRENT_MODULE', 'bi_wx_product')
            this.$router.push({ path: '/tenant-design/home' })
        },
        // 妯悜鑿滃崟鐐瑰嚮璺宠浆
        navigateToMenu(menu) {
            if (menu.path) {
                this.$router.push(menu.path)
            }
        },
        // 杩斿洖宸ヤ綔鍙?
        goToDashboard() {
            // 杩斿洖宸ヤ綔鍙版椂锛屽垏鎹㈠洖妯″潡 bi_workstation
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
/* ============ 鏄庝寒涓婚 CSS 鍙橀噺 ============ */
.layout-container {
    height: 100vh;
}

.el-container {
    height: 100%;
}

/* 渚ц竟鏍忔牱寮?- 绉戞妧鎰?*/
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

/* Logo鏍峰紡 - 鐜颁唬绠€娲佺櫧 */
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

/* 鎶樺彔鎸夐挳 - 绉戞妧鎰?*/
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

/* 婊氬姩鏉?*/
.sidebar-scrollbar {
    height: calc(100vh - 100px);
    margin-top: 8px;
}

.sidebar-scrollbar>>>.el-scrollbar__wrap {
    overflow-x: hidden;
}

/* 鑿滃崟鏍峰紡 - 绉戞妧鎰?*/
.el-menu-vertical {
    border-right: none;
    background: transparent !important;
}

.el-menu-vertical:not(.el-menu--collapse) {
    width: 220px;
}

/* 鑿滃崟椤规牱寮?- 鐏拌壊涓婚 */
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

/* 宸︿晶钃濊壊楂樹寒鏉?*/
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

/* 涓€绾ц彍鍗曞姞绮?*/
::v-deep .el-menu>.el-menu-item,
::v-deep .el-menu>.el-submenu>.el-submenu__title {
    font-weight: 600;
    font-size: 15px;
}

/* 瀛愯彍鍗曞父瑙勫瓧閲?*/
::v-deep .el-menu--inline .el-menu-item {
    font-weight: 400 !important;
    font-size: 14px !important;
}

/* 瀛愯彍鍗曠缉杩?*/
::v-deep .el-menu .el-menu--inline .el-menu-item {
    padding-left: 48px !important;
}

::v-deep .el-menu .el-menu--inline .el-menu--inline .el-menu-item {
    padding-left: 72px !important;
}

::v-deep .el-menu .el-menu--inline .el-menu--inline .el-menu--inline .el-menu-item {
    padding-left: 96px !important;
}

/* 绠ご鏍峰紡 */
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

/* 澶撮儴鏍峰紡 - 鐜颁唬绠€娲佺櫧 */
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

/* 鍙充晶鐢ㄦ埛淇℃伅 */
.header-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

/* 妯悜鑿滃崟瀵艰埅椤癸紙鏃犲浘鏍囷紝绠€娲佹牱寮忥級 */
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

/* 绉熸埛璁捐妯″潡蹇嵎鍏ュ彛锛氶潤鎬佸鑸」鏍峰紡锛堟棤涓嬫媺銆佹棤鎸夐挳鎰燂級 */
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

/* 鍥炬爣鏍峰紡 */
.product-nav-icon {
    font-size: 16px;
    color: #4E5969;
    margin-right: 8px;
    transition: color 0.2s ease;
}

/* 鏂囧瓧鏍峰紡 */
.product-nav-text {
    font-size: 14px;
    font-weight: 500;
    transition: color 0.2s ease;
}

/* Hover鎬侊細铻嶅悎瀵艰埅鏍忕殑hover鏁堟灉 */
.product-nav-item:hover {
    background-color: #F5F7FA;
    color: #165DFF;
}

.product-nav-item:hover .product-nav-icon {
    color: #165DFF;
}

/* 杩斿洖宸ヤ綔鍙帮細闈欐€佸鑸」鏍峰紡锛堣交閲忓瀷锛屼笌瀵艰埅鏍忚瀺鍚堬級 */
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

/* 鍥炬爣鏍峰紡 */
.back-workbench-icon {
    font-size: 16px;
    color: #4E5969;
    margin-right: 8px;
    transition: color 0.2s ease;
}

/* 鏂囧瓧鏍峰紡 */
.back-workbench-text {
    font-size: 14px;
    font-weight: 500;
    transition: color 0.2s ease;
}

/* Hover鎬?*/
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

/* 涓诲唴瀹瑰尯 */
.main-content {
    background: #F5F7FA;
    padding: 24px;
    min-height: calc(100vh - 60px);
}

/* 椤甸潰鍒囨崲鍔ㄧ敾 */
.fade-in-enter-active,
.fade-in-leave-active {
    transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-in-enter,
.fade-in-leave-to {
    opacity: 0;
    transform: translateY(10px);
}

/* 娣″叆娣″嚭鍔ㄧ敾 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter,
.fade-leave-to {
    opacity: 0;
}

/* 涓嬫媺鑿滃崟鏍峰紡 */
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

/* 鍝嶅簲寮忛€傞厤 */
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



