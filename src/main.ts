import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { useCartStore } from '@/stores/cart'
import { usePaymentStore } from '@/stores/payment'
import { useSessionStore } from '@/stores/session'
import { applyTenant, resolveTenant } from '@/tenant'
import App from './App.vue'
import router from './router'
import '@/mock' // 模块副作用：在 http 实例创建前替换 axios adapter
import 'virtual:uno.css'
import '@/styles/base.scss'

applyTenant(resolveTenant())

const pinia = createPinia()

createApp(App)
  .use(pinia)
  .use(router)
  .mount('#app')

/**
 * 开发期调试入口：在浏览器控制台预置身份 / 清单，便于逐页核对与联调
 * 生产构建时该分支被摇掉，不会暴露任何 store
 */
if (import.meta.env.DEV) {
  window.__terminal = {
    session: useSessionStore(pinia),
    cart: useCartStore(pinia),
    payment: usePaymentStore(pinia),
  }
}
