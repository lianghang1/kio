import { useIntervalFn } from '@vueuse/core'
import { ref } from 'vue'

/**
 * 终端时钟：每秒刷新一次
 * 用于顶栏时间、支付倒计时等需要“当前时刻”的场景。
 */
export function useClock(interval = 1000) {
  const now = ref(new Date())
  useIntervalFn(() => {
    now.value = new Date()
  }, interval)
  return now
}
