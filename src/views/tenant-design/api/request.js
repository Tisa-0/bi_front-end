import axios from 'axios'
import { Message } from 'element-ui'
import store from '@/store'
import router from '@/router'

const service = axios.create({
  baseURL: process.env.VUE_APP_TENANT_API_BASE_URL || '/tenant-api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

let handling401 = false

function handleUnauthorized(message) {
  if (handling401) return
  handling401 = true

  Message({
    message: message || '未登录或 token 已过期，请重新登录',
    type: 'warning',
    duration: 2500
  })

  store.dispatch('logout').finally(() => {
    setTimeout(() => {
      handling401 = false
    }, 500)
  })
}

service.interceptors.request.use(
  config => {
    const token = store.getters.token || localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = 'Bearer ' + token
    }
    return config
  },
  error => Promise.reject(error)
)

service.interceptors.response.use(
  response => {
    const res = response.data
    if (res && typeof res.code !== 'undefined' && res.code !== 200) {
      if (res.code === 401) {
        handleUnauthorized(res.message || res.msg)
      } else {
        Message({
          message: res.msg || res.message || '请求失败',
          type: 'error',
          duration: 3000
        })
      }
      return Promise.reject(new Error(res.msg || res.message || '请求失败'))
    }
    return res
  },
  error => {
    const status = error?.response?.status
    const apiMessage = error?.response?.data?.message || error?.response?.data?.msg

    if (status === 401) {
      handleUnauthorized(apiMessage)
    } else {
      Message({
        message: apiMessage || error.message || '服务器错误',
        type: 'error',
        duration: 3000
      })
    }

    return Promise.reject(error)
  }
)

export default service


