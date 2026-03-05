/**
 * tenant-design 专属请求实例
 * 独立配置后端地址，与主项目接口请求隔离
 */
import axios from 'axios'
import { Message } from 'element-ui'

// 创建tenant-design专属axios实例
const service = axios.create({
  baseURL: process.env.VUE_APP_TENANT_API_BASE_URL || '/tenant-api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 复用主项目的token获取逻辑
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = 'Bearer ' + token
    }
    return config
  },
  error => {
    console.error('请求错误：', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    // 根据实际后端返回结构进行调整
    if (res.code !== 200 && res.code !== undefined) {
      Message({
        message: res.msg || res.message || '请求失败',
        type: 'error',
        duration: 3 * 1000
      })
      return Promise.reject(new Error(res.msg || '请求失败'))
    } else {
      return res
    }
  },
  error => {
    console.error('响应错误：', error)
    let message = '服务器错误'
    if (error.response) {
      switch (error.response.status) {
        case 401:
          message = '登录已过期，请重新登录'
          break
        case 403:
          message = '没有权限访问该资源'
          break
        case 404:
          message = '请求的资源不存在'
          break
        case 500:
          message = '服务器内部错误'
          break
        default:
          message = error.response.data?.msg || error.message
      }
    }
    Message({
      message: message,
      type: 'error',
      duration: 3 * 1000
    })
    return Promise.reject(error)
  }
)

export default service
