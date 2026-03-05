import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import './styles/modern-theme.css'
import './styles/tech-theme.scss'

Vue.use(ElementUI)

Vue.config.productionTip = false

// 创建事件总线，用于组件间通信
Vue.prototype.$bus = new Vue()

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')
