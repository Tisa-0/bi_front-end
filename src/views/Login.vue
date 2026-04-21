<template>
  <div class="login-container">
    <div class="bg-decoration">
      <div class="decoration-circle circle-1"></div>
      <div class="decoration-circle circle-2"></div>
      <div class="decoration-circle circle-3"></div>
    </div>

    <div class="login-wrapper">
      <el-card class="login-card" shadow="never">
        <div class="login-header">
          <div class="logo-wrapper">
            <i class="el-icon-lock logo-icon"></i>
          </div>
          <h1 class="login-title">BI智慧工作台</h1>
          <p class="login-subtitle">Rights Management System</p>
        </div>

        <el-form
          :model="loginForm"
          :rules="rules"
          ref="loginForm"
          label-position="top"
          class="login-form"
          @submit.native.prevent="handleLogin"
        >
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="el-icon-user"
              size="large"
              clearable
              @keyup.enter.native="handleLogin"
            ></el-input>
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="el-icon-lock"
              size="large"
              show-password
              @keyup.enter.native="handleLogin"
            ></el-input>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleLogin" :loading="loading" class="login-btn" size="large">
              <span v-if="!loading">登录</span>
              <span v-else>登录中...</span>
            </el-button>
          </el-form-item>
        </el-form>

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
          { min: 6, message: '密码长度至少 6 位', trigger: 'blur' }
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
              // 错误提示已在 api 拦截器统一处理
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
