import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { usePaymentStore } from '@/stores/payment'
import { useSessionStore } from '@/stores/session'
import { useTerminalStore } from '@/stores/terminal'

/**
 * 统一的“回到首页”出口：
 * 清理身份输入、临时业务查询、选购清单与支付态，避免敏感信息残留
 */
export function useExitHome() {
  const router = useRouter()
  const session = useSessionStore()
  const cart = useCartStore()
  const payment = usePaymentStore()
  const terminal = useTerminalStore()

  function exitHome(options: { keepCart?: boolean } = {}) {
    session.reset()
    payment.reset()
    terminal.reset()
    if (!options.keepCart)
      cart.clear()
    router.push('/')
  }

  return { exitHome }
}
