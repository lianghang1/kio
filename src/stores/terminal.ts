import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { tenant } from '@/tenant'

/** 终端会话：统一的无操作计时与超时状态，全站单实例 */
export const useTerminalStore = defineStore('terminal', () => {
  const lastActive = ref(Date.now())
  const suspended = ref(false)
  const warning = ref(false)
  const expired = ref(false)
  const remaining = ref(tenant.value.session.idleSeconds)

  const idleSeconds = computed(() => tenant.value.session.idleSeconds)
  const warnSeconds = computed(() => tenant.value.session.warnSeconds)

  function touch() {
    lastActive.value = Date.now()
    warning.value = false
    remaining.value = idleSeconds.value
  }

  /** 支付进行中挂起普通无操作计时 */
  function suspend() {
    suspended.value = true
    warning.value = false
  }

  function resume() {
    suspended.value = false
    touch()
  }

  function tick(now = Date.now()) {
    if (suspended.value)
      return
    const left = idleSeconds.value * 1000 - (now - lastActive.value)
    remaining.value = Math.max(0, Math.ceil(left / 1000))
    if (left <= 0) {
      expired.value = true
      warning.value = false
      return
    }
    warning.value = remaining.value <= warnSeconds.value
  }

  function dismissWarning() {
    warning.value = false
    touch()
  }

  function acknowledgeExpired() {
    expired.value = false
  }

  function reset() {
    warning.value = false
    expired.value = false
    suspended.value = false
    touch()
  }

  return {
    lastActive,
    suspended,
    warning,
    expired,
    remaining,
    idleSeconds,
    warnSeconds,
    touch,
    suspend,
    resume,
    tick,
    dismissWarning,
    acknowledgeExpired,
    reset,
  }
})
