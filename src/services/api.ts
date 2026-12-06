import type {
  BusinessDetail,
  BusinessSummary,
  CreateMallOrderInput,
  Invoice,
  OrderValidationError,
  PayOrder,
  PayState,
  PrintResult,
  Product,
  ScheduleBoard,
} from './types'
import { http } from '@/http'

export interface PayStatusResult {
  state: PayState
  paidAt?: number
  tradeNo?: string
  reason?: string
  amount?: number
}

export interface InvoiceListResult {
  list: Invoice[]
  syncing: boolean
}

export function apiErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error)
    return String((error as { message?: string }).message)
  return '网络连接异常，请稍后再试'
}

/** http 层把整个响应体放在 ApiError.data，业务明细在 .data.data */
export function apiErrorData<T>(error: unknown): T | undefined {
  const body = (error as { data?: { data?: T } })?.data
  return body?.data
}

const silent = {
  meta: { $toast: false },
}

export const identityApi = {
  verify(docType: string, docNo: string) {
    return http.Post<{ ok: boolean, docNo: string }>('/identity/verify', { docType, docNo }, silent)
  },
}

export const businessApi = {
  list(docNo?: string) {
    return http.Get<BusinessSummary[]>(`/business/list?docNo=${encodeURIComponent(docNo ?? '')}`)
  },
  detail(id: string) {
    return http.Get<BusinessDetail>(`/business/${id}`)
  },
}

export const invoiceApi = {
  list(docNo?: string) {
    return http.Get<InvoiceListResult>(`/invoice/list?docNo=${encodeURIComponent(docNo ?? '')}`)
  },
  detail(id: string) {
    return http.Get<Invoice>(`/invoice/${id}`)
  },
}

export const catalogApi = {
  products(category: string, keyword: string) {
    const query = new URLSearchParams({ category })
    if (keyword)
      query.set('keyword', keyword)
    return http.Get<Product[]>(`/catalog/products?${query.toString()}`)
  },
  product(id: string) {
    return http.Get<Product>(`/catalog/product/${id}`)
  },
}

export const orderApi = {
  createBusiness(businessId: string, channel: PayOrder['channel']) {
    return http.Post<PayOrder>('/order/business', { businessId, channel }, silent)
  },
  createMall(input: CreateMallOrderInput) {
    return http.Post<PayOrder>('/order/mall', input, silent)
  },
  status(orderNo: string, final = false) {
    return http.Get<PayStatusResult>(
      `/order/${orderNo}/status${final ? '?final=1' : ''}`,
      {
        meta: { $toast: false, $loading: false },
      },
    )
  },
  detail(orderNo: string) {
    return http.Get<PayOrder>(`/order/detail?orderNo=${encodeURIComponent(orderNo)}`, silent)
  },
  cancel(orderNo: string) {
    return http.Post<{ ok: boolean }>(`/order/${orderNo}/cancel`, {}, silent)
  },
}

export const printApi = {
  print(orderNo: string, template: 'business' | 'mall') {
    return http.Post<PrintResult>('/print', { orderNo, template }, silent)
  },
}

export const invoicePrintApi = {
  print(invoiceId: string) {
    return http.Post<PrintResult>('/print/invoice', { invoiceId }, silent)
  },
}

export const staffApi = {
  call() {
    return http.Post<{ ok: boolean }>('/staff/call', {}, silent)
  },
}

/** 排班公示：礼厅与火化炉共用同一套数据结构 */
export const scheduleApi = {
  hall(date: string) {
    return http.Get<ScheduleBoard>(`/schedule/hall?date=${encodeURIComponent(date)}`)
  },
  cremation(date: string) {
    return http.Get<ScheduleBoard>(`/schedule/cremation?date=${encodeURIComponent(date)}`)
  },
}

export type { OrderValidationError }
