<template>
  <div class="dashboard">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-content">
        <div class="welcome-icon">
          <i class="el-icon-s-home"></i>
        </div>
        <div class="welcome-text">
          <h1 class="welcome-title">欢迎回来，{{ userInfo.username }}！</h1>
          <p class="welcome-desc">今天是 {{ currentDate }}，祝您工作愉快！</p>
        </div>
      </div>
      <div class="welcome-decoration">
        <div class="decoration-line"></div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card" v-for="(item, index) in statsData" :key="index">
        <div class="stat-icon" :style="{ background: item.bgColor }">
          <i :class="item.icon" :style="{ color: item.iconColor }"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ item.value }}</div>
          <div class="stat-label">{{ item.label }}</div>
        </div>
      </div>
    </div>

    <!-- 用户信息卡片 -->
    <el-card class="user-card">
      <div slot="header" class="card-header-custom">
        <div class="card-header-left">
          <i class="el-icon-user"></i>
          <span>账户信息</span>
        </div>
      </div>
      <div class="user-info-content">
        <div class="info-item">
          <div class="info-label">用户名</div>
          <div class="info-value">{{ userInfo.username }}</div>
        </div>
        <div class="info-item">
          <div class="info-label">角色</div>
          <div class="info-value">
            <el-tag 
              v-for="(role, index) in userInfo.roles" 
              :key="index" 
              :type="getRoleType(role)"
              size="small"
              class="role-tag"
            >
              {{ getRoleName(role) }}
            </el-tag>
            <span v-if="!userInfo.roles || userInfo.roles.length === 0" class="no-role">暂无角色</span>
          </div>
        </div>
        <div class="info-item">
          <div class="info-label">可访问模块</div>
          <div class="info-value">
            <el-tag 
              v-for="(module, index) in userInfo.modules" 
              :key="index" 
              type="primary"
              size="small"
              class="module-tag"
            >
              {{ getModuleName(module) }}
            </el-tag>
            <span v-if="!userInfo.modules || userInfo.modules.length === 0" class="no-role">暂无模块</span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 快捷操作 -->
    <el-card class="quick-actions-card">
      <div slot="header" class="card-header-custom">
        <div class="card-header-left">
          <i class="el-icon-s-operation"></i>
          <span>快捷操作</span>
        </div>
      </div>
      <div class="quick-actions">
        <div 
          class="action-item" 
          v-for="(action, index) in quickActions" 
          :key="index"
          @click="handleAction(action.path)"
        >
          <div class="action-icon" :style="{ background: action.bgColor }">
            <i :class="action.icon" :style="{ color: action.iconColor }"></i>
          </div>
          <div class="action-label">{{ action.label }}</div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'Dashboard',
  data() {
    return {
      currentDate: '',
      statsData: [
        {
          icon: 'el-icon-user',
          label: '用户总数',
          value: '1,234',
          bgColor: 'rgba(54, 114, 224, 0.1)',
          iconColor: '#3672E0'
        },
        {
          icon: 'el-icon-s-custom',
          label: '角色数量',
          value: '12',
          bgColor: 'rgba(82, 185, 135, 0.1)',
          iconColor: '#52B987'
        },
        {
          icon: 'el-icon-menu',
          label: '菜单权限',
          value: '45',
          bgColor: 'rgba(245, 158, 11, 0.1)',
          iconColor: '#F59E0B'
        },
        {
          icon: 'el-icon-connection',
          label: '接口数量',
          value: '128',
          bgColor: 'rgba(239, 68, 68, 0.1)',
          iconColor: '#EF4444'
        }
      ],
      quickActions: [
        {
          icon: 'el-icon-user',
          label: '用户管理',
          path: '/system/user',
          bgColor: 'rgba(54, 114, 224, 0.1)',
          iconColor: '#3672E0'
        },
        {
          icon: 'el-icon-s-custom',
          label: '角色管理',
          path: '/system/role',
          bgColor: 'rgba(82, 185, 135, 0.1)',
          iconColor: '#52B987'
        },
        {
          icon: 'el-icon-menu',
          label: '菜单管理',
          path: '/module/menu',
          bgColor: 'rgba(245, 158, 11, 0.1)',
          iconColor: '#F59E0B'
        },
        {
          icon: 'el-icon-connection',
          label: '接口管理',
          path: '/module/api',
          bgColor: 'rgba(239, 68, 68, 0.1)',
          iconColor: '#EF4444'
        },
        {
          icon: 'el-icon-s-home',
          label: '产品智能定制',
          path: '/tenant-design/home',
          bgColor: 'rgba(22, 119, 255, 0.1)',
          iconColor: '#1677FF'
        }
      ]
    }
  },
  computed: {
    userInfo() {
      return this.$store.getters.userInfo
    }
  },
  mounted() {
    this.setCurrentDate()
  },
  methods: {
    setCurrentDate() {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      const day = now.getDate()
      const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
      const weekDay = weekDays[now.getDay()]
      this.currentDate = `${year}年${month}月${day}日 ${weekDay}`
    },
    getRoleType(role) {
      const typeMap = {
        'SUPER_ADMIN': 'danger',
        'ADMIN': 'warning',
        'USER': 'primary',
        'GUEST': 'info'
      }
      return typeMap[role] || 'info'
    },
    getRoleName(role) {
      const nameMap = {
        'SUPER_ADMIN': '超级管理员',
        'ADMIN': '管理员',
        'USER': '普通用户',
        'GUEST': '访客'
      }
      return nameMap[role] || role
    },
    getModuleName(code) {
      const moduleMap = {
        'bi_workstation': 'BI工作台',
        'B': '灵活查询中心',
        'bi_wx_product': '产品智能定制'
      }
      return moduleMap[code] || code
    },
    handleAction(path) {
      this.$router.push(path)
    }
  }
}
</script>

<style scoped>
.dashboard {
  padding: 0;
}

/* 欢迎区域 */
.welcome-section {
  background: linear-gradient(135deg, #3672E0 0%, #5B8DEF 100%);
  border-radius: 12px;
  padding: 28px 32px;
  margin-bottom: 24px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(54, 114, 224, 0.25);
}

.welcome-content {
  display: flex;
  align-items: center;
  gap: 20px;
  position: relative;
  z-index: 1;
}

.welcome-icon {
  width: 64px;
  height: 64px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.welcome-icon i {
  font-size: 32px;
  color: #fff;
}

.welcome-text {
  color: #fff;
}

.welcome-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 8px;
  letter-spacing: 0.5px;
}

.welcome-desc {
  font-size: 14px;
  margin: 0;
  opacity: 0.9;
}

.welcome-decoration {
  position: absolute;
  right: -50px;
  bottom: -50px;
}

.decoration-line {
  width: 200px;
  height: 200px;
  border: 30px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon i {
  font-size: 28px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #334155;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #64748B;
  margin-top: 4px;
}

/* 用户信息卡片 */
.user-card {
  border-radius: 12px;
  margin-bottom: 24px;
}

.card-header-custom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #334155;
}

.card-header-left i {
  color: #3672E0;
}

.user-info-content {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.info-item {
  padding: 16px;
  background: #F8F9FA;
  border-radius: 8px;
}

.info-label {
  font-size: 13px;
  color: #64748B;
  margin-bottom: 8px;
}

.info-value {
  font-size: 15px;
  color: #334155;
  font-weight: 500;
}

.role-tag,
.module-tag {
  margin-right: 8px;
  margin-bottom: 4px;
}

.no-role {
  color: #94A3B8;
  font-weight: 400;
}

/* 快捷操作 */
.quick-actions-card {
  border-radius: 12px;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background: #F8F9FA;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-item:hover {
  background: #EEF2FF;
  transform: translateY(-2px);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.action-icon i {
  font-size: 24px;
}

.action-label {
  font-size: 14px;
  color: #475569;
  font-weight: 500;
}

/* 响应式 */
@media (max-width: 1400px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .user-info-content {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .quick-actions {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .user-info-content {
    grid-template-columns: 1fr;
  }
  
  .quick-actions {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .welcome-section {
    padding: 20px;
  }
  
  .welcome-title {
    font-size: 18px;
  }
}
</style>
