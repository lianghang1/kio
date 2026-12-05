import type { BusinessDetail, BusinessSummary, DocType, Identity, Invoice, VerifyChannel } from '@/services/types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

/**
 * 会话级身份与查询结果。
 * 身份信息只存在内存，退出功能 / 超时即销毁，不落任何持久化。
 */
export const useSessionStore = defineStore('session', () => {
  const identity = ref<Identity | null>(null)
  const businesses = ref<BusinessSummary[]>([])
  const activeBusiness = ref<BusinessDetail | null>(null)
  const invoices = ref<Invoice[]>([])
  const invoiceSyncing = ref(false)
  const invoiceLoaded = ref(false)

  const verified = computed(() => !!identity.value)
  const maskedDocNo = computed(() => {
    const no = identity.value?.docNo ?? ''
    if (no.length < 8)
      return no
    return `${no.slice(0, 4)}${'*'.repeat(Math.max(0, no.length - 8))}${no.slice(-4)}`
  })

  function setIdentity(docType: DocType, docNo: string, channel: VerifyChannel) {
    identity.value = {
      docType,
      docNo,
      channel,
      verifiedAt: Date.now(),
    }
  }

  function clearIdentity() {
    identity.value = null
  }

  function clearQueries() {
    businesses.value = []
    activeBusiness.value = null
    invoices.value = []
    invoiceSyncing.value = false
    invoiceLoaded.value = false
  }

  /** 退出功能 / 会话结束：身份与临时查询结果一并清理 */
  function reset() {
    clearIdentity()
    clearQueries()
  }

  return {
    identity,
    verified,
    maskedDocNo,
    businesses,
    activeBusiness,
    invoices,
    invoiceSyncing,
    invoiceLoaded,
    setIdentity,
    clearIdentity,
    clearQueries,
    reset,
  }
})
