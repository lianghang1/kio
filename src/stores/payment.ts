import type { Channel, CreateMallOrderInput, OrderIssue, PayOrder, PayState } from '@/services/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { apiErrorData, apiErrorMessage, orderApi } from '@/services/api'

export type PaymentPhase = 'idle' | 'creating' | 'waiting' | 'confirming' | 'paid' | 'failed' | 'expired'

export interface StartResult {
  ok: boolean
  order?: PayOrder
  issues?: OrderIssue[]
  message?: string
}

/**
 * 业务缴费与商城共用同一套支付状态机：
 * creating → waiting →(轮询) paid / failed
 * waiting →(倒计时结束) confirming →(后台确认) paid / expired / failed
 */
export const usePaymentStore = defineStore('payment', () => {
  const order = ref<PayOrder | null>(null)
  const phase = ref<PaymentPhase>('idle')
  const channel = ref<Channel>('wechat')
  const returnTo = ref('/')
  const message = ref('')
  const confirmedAttempts = ref(0)

  const isBusiness = computed(() => order.value?.type === 'business')
  const orderNo = computed(() => order.value?.orderNo ?? '')
  const amount = computed(() => order.value?.amount ?? 0)
  const settled = computed(() => phase.value === 'paid' || phase.value === 'failed' || phase.value === 'expired')

  function reset() {
    order.value = null
    phase.value = 'idle'
    message.value = ''
    confirmedAttempts.value = 0
  }

  function hydrate(next: PayOrder) {
    order.value = next
    message.value = ''
    phase.value = next.state === 'paid'
      ? 'paid'
      : next.state === 'failed'
        ? 'failed'
        : 'waiting'
  }

  async function startBusiness(businessId: string): Promise<StartResult> {
    phase.value = 'creating'
    message.value = ''
    try {
      const created = await orderApi.createBusiness(businessId, channel.value)
      order.value = created
      phase.value = 'waiting'
      return { ok: true, order: created }
    }
    catch (error) {
      phase.value = 'idle'
      message.value = apiErrorMessage(error)
      return { ok: false, message: message.value }
    }
  }

  async function startMall(input: Omit<CreateMallOrderInput, 'channel'>): Promise<StartResult> {
    phase.value = 'creating'
    message.value = ''
    try {
      const created = await orderApi.createMall({ ...input, channel: channel.value })
      order.value = created
      phase.value = 'waiting'
      return { ok: true, order: created }
    }
    catch (error) {
      phase.value = 'idle'
      const detail = apiErrorData<{ issues: OrderIssue[] }>(error)
      if (detail?.issues?.length) {
        message.value = '部分商品信息已更新，请确认后重新支付'
        return { ok: false, issues: detail.issues, message: message.value }
      }
      message.value = apiErrorMessage(error)
      return { ok: false, message: message.value }
    }
  }

  async function refreshStatus(final = false): Promise<PayState | null> {
    if (!order.value)
      return null
    try {
      const res = await orderApi.status(order.value.orderNo, final)
      if (res.state === 'paid') {
        phase.value = 'paid'
        order.value.state = 'paid'
        order.value.paidAt = res.paidAt
        order.value.tradeNo = res.tradeNo
      }
      else if (res.state === 'failed') {
        phase.value = 'failed'
        order.value.state = 'failed'
        order.value.failReason = res.reason
        message.value = res.reason || '支付未完成，请重新尝试'
      }
      else if (res.state === 'expired') {
        phase.value = 'expired'
        order.value.state = 'expired'
      }
      return res.state
    }
    catch (error) {
      message.value = apiErrorMessage(error)
      return null
    }
  }

  /** 支付超时：必须先向后台确认终态，不能由前端倒计时直接判失败 */
  async function confirmFinal(): Promise<PayState | null> {
    phase.value = 'confirming'
    confirmedAttempts.value = 0
    for (let i = 0; i < 3; i++) {
      confirmedAttempts.value = i + 1
      const state = await refreshStatus(true)
      if (state === 'paid' || state === 'failed' || state === 'expired')
        return state
      if (i < 2)
        await new Promise(resolve => setTimeout(resolve, 1200))
    }
    phase.value = 'expired'
    message.value = '暂未查询到支付结果，请到服务台核实后再离开'
    return 'expired'
  }

  async function cancel() {
    if (order.value && order.value.state === 'pending')
      await orderApi.cancel(order.value.orderNo).catch(() => undefined)
    reset()
  }

  function retry() {
    message.value = ''
    phase.value = 'waiting'
  }

  return {
    order,
    phase,
    channel,
    returnTo,
    message,
    isBusiness,
    orderNo,
    amount,
    settled,
    reset,
    hydrate,
    startBusiness,
    startMall,
    refreshStatus,
    confirmFinal,
    cancel,
    retry,
  }
})
