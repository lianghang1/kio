import { createRouter, createWebHashHistory } from 'vue-router'
import { handleHotUpdate, routes } from 'vue-router/auto-routes'
import { usePaymentStore } from '@/stores/payment'
import { useSessionStore } from '@/stores/session'

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const session = useSessionStore()

  if (to.meta.requiresIdentity && !session.verified) {
    return {
      path: '/verify',
      query: {
        target: to.meta.identityTarget ?? 'business',
        redirect: to.fullPath,
      },
    }
  }

  if (to.meta.requiresOrder) {
    const payment = usePaymentStore()
    if (!payment.order)
      return { path: '/' }
  }

  return true
})

if (import.meta.hot)
  handleHotUpdate(router)

export default router
