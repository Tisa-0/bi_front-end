<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="decoration-circle circle-1"></div>
      <div class="decoration-circle circle-2"></div>
      <div class="decoration-circle circle-3"></div>
    </div>

    <div class="login-wrapper">
      <el-card class="login-card" shadow="never">
        <!-- 头部Logo区域 -->
        <div class="login-header">
          <div class="logo-wrapper">
            <i class="el-icon-lock logo-icon"></i>
          </div>
          <h1 class="login-title">BI智慧工作台</h1>
          <p class="login-subtitle">Rights Management System</p>
        </div>

        <!-- 登录表单 -->
        <el-form :model="loginForm" :rules="rules" ref="loginForm" label-position="top" class="login-form"
          @submit.native.prevent="handleLogin">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="loginForm.username" placeholder="请输入用户名" prefix-icon="el-icon-user" size="large"
              clearable @keyup.enter.native="handleLogin"></el-input>
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" prefix-icon="el-icon-lock"
              size="large" show-password @keyup.enter.native="handleLogin"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleLogin" :loading="loading" class="login-btn" size="large">
              <span v-if="!loading">登 录</span>
              <span v-else>登录中...</span>
            </el-button>
          </el-form-item>
        </el-form>

        <!-- 底部提示 -->
        <div class="login-tip">
          <div class="tip-title">
            <i class="el-icon-info"></i>
            <span>测试账号</span>
          </div>
          <div class="tip-list">
            <div class="tip-item">
              <span class="tip-role">超级管理员</span>
              <span class="tip-divider">|</span>
              <span class="tip-account">admin / 123456</span>
            </div>
            <div class="tip-item">
              <span class="tip-role">模块A管理员</span>
              <span class="tip-divider">|</span>
              <span class="tip-account">userA / 123456</span>
            </div>
            <div class="tip-item">
              <span class="tip-role">模块B操作员</span>
              <span class="tip-divider">|</span>
              <span class="tip-account">userB / 123456</span>
            </div>
            <div class="tip-item">
              <span class="tip-role">模块C只读</span>
              <span class="tip-divider">|</span>
              <span class="tip-account">userC / 123456</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import { login } from '@/api/modules'
export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        username: '',
        password: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度至少6位', trigger: 'blur' }
        ]
      },
      loading: false
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          login(this.loginForm)
            .then(res => {
              this.$store.dispatch('login', res.data)
              this.$message({
                message: '登录成功，欢迎回来！',
                type: 'success',
                duration: 2000
              })
              this.$router.push('/')
            })
            .catch(() => {
              // 错误处理在api中统一处理
            })
            .finally(() => {
              this.loading = false
            })
        }
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #F8F9FA 0%, #EEF2FF 50%, #E0E7FF 100%);
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.6;
}

.circle-1 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, rgba(54, 114, 224, 0.1) 0%, rgba(91, 141, 239, 0.05) 100%);
  top: -100px;
  right: -100px;
  animation: float 20s ease-in-out infinite;
}

.circle-2 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, rgba(82, 185, 135, 0.1) 0%, rgba(108, 197, 150, 0.05) 100%);
  bottom: -50px;
  left: -50px;
  animation: float 25s ease-in-out infinite reverse;
}

.circle-3 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(251, 191, 36, 0.04) 100%);
  top: 50%;
  left: 20%;
  animation: float 18s ease-in-out infinite;
}

@keyframes float {

  0%,
  100% {
    transform: translate(0, 0) rotate(0deg);
  }

  25% {
    transform: translate(20px, -20px) rotate(5deg);
  }

  50% {
    transform: translate(0, -40px) rotate(0deg);
  }

  75% {
    transform: translate(-20px, -20px) rotate(-5deg);
  }
}

/* 登录卡片容器 */
.login-wrapper {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 440px;
  padding: 20px;
}

/* 登录卡片 */
.login-card {
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(54, 114, 224, 0.12);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.8);
  overflow: hidden;
}

/* 头部 */
.login-header {
  text-align: center;
  padding: 32px 24px 24px;
}

.logo-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  background: linear-gradient(135deg, #3672E0 0%, #5B8DEF 100%);
  border-radius: 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 20px rgba(54, 114, 224, 0.3);
}

.logo-icon {
  font-size: 32px;
  color: #fff;
}

.login-title {
  font-size: 24px;
  font-weight: 600;
  color: #334155;
  margin: 0 0 8px;
  letter-spacing: 1px;
}

.login-subtitle {
  font-size: 13px;
  color: #94A3B8;
  margin: 0;
  letter-spacing: 2px;
  text-transform: uppercase;
}

/* 表单区域 */
.login-form {
  padding: 0 32px;
}

::v-deep .login-form .el-form-item {
  margin-bottom: 24px;
}

::v-deep .login-form .el-form-item__label {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  padding-bottom: 8px;
  line-height: 1;
}

::v-deep .login-form .el-input__inner {
  height: 48px;
  border-radius: 10px;
  border: 1.5px solid #E2E8F0;
  background: #F8F9FA;
  font-size: 15px;
  transition: all 0.2s ease;
}

::v-deep .login-form .el-input__inner:hover {
  border-color: #CBD5E1;
}

::v-deep .login-form .el-input__inner:focus {
  border-color: #3672E0;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(54, 114, 224, 0.1);
}

::v-deep .login-form .el-input__prefix {
  color: #94A3B8;
  font-size: 18px;
}

::v-deep .login-form .el-input__prefix .el-input__icon {
  font-size: 18px;
  line-height: 48px;
}

::v-deep .login-form .el-form-item__error {
  padding-top: 6px;
  font-size: 12px;
}

/* 登录按钮 */
.login-btn {
  width: 100%;
  height: 48px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 4px;
  background: linear-gradient(135deg, #3672E0 0%, #5B8DEF 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(54, 114, 224, 0.3);
  transition: all 0.3s ease;
  margin-top: 8px;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(54, 114, 224, 0.4);
}

.login-btn:active {
  transform: translateY(0);
}

/* 底部提示 */
.login-tip {
  margin-top: 8px;
  padding: 20px 32px 28px;
  background: linear-gradient(180deg, #F8F9FA 0%, #F1F5F9 100%);
  border-top: 1px solid #F1F5F9;
}

.tip-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
  color: #64748B;
  font-size: 13px;
  font-weight: 500;
}

.tip-title i {
  color: #3672E0;
}

.tip-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tip-item {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.tip-role {
  color: #52B987;
  font-weight: 500;
}

.tip-divider {
  margin: 0 10px;
  color: #CBD5E1;
}

.tip-account {
  color: #64748B;
  font-family: 'Monaco', 'Consolas', monospace;
}

/* 响应式 */
@media (max-width: 480px) {
  .login-wrapper {
    padding: 16px;
  }

  .login-card {
    border-radius: 12px;
  }

  .login-header {
    padding: 24px 20px 20px;
  }

  .logo-wrapper {
    width: 60px;
    height: 60px;
    border-radius: 16px;
  }

  .logo-icon {
    font-size: 26px;
  }

  .login-title {
    font-size: 20px;
  }

  .login-form {
    padding: 0 20px;
  }

  .login-tip {
    padding: 16px 20px 24px;
  }
}
</style>
