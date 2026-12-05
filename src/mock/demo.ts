import { reactive } from 'vue'

export type DemoDeviceCase = 'success' | 'fail' | 'unavailable'
export type DemoPayCase = 'auto' | 'success' | 'fail' | 'timeout' | 'pending'
export type DemoInvoiceCase = 'auto' | 'none' | 'one' | 'many' | 'syncing'

export interface DemoState {
  card: DemoDeviceCase
  scan: DemoDeviceCase
  businessCount: 0 | 1 | 3
  queryError: boolean
  invoice: DemoInvoiceCase
  pay: DemoPayCase
  print: 'success' | 'fail'
  priceDrift: boolean
  soldOut: boolean
  latency: number
  autoCard: boolean
}

function defaults(): DemoState {
  return {
    card: 'success',
    scan: 'success',
    businessCount: 3,
    queryError: false,
    invoice: 'auto',
    pay: 'auto',
    print: 'success',
    priceDrift: false,
    soldOut: false,
    latency: 420,
    autoCard: true,
  }
}

export const demo = reactive<DemoState>(defaults())

export function resetDemo() {
  Object.assign(demo, defaults())
}

/** 演示模式下的价格浮动规则，用于验证“确认支付前重新校验价格” */
export const DRIFT_PRICES: Record<string, number> = {
  P01: 78,
  P07: 720,
  P22: 720,
}

export const SOLD_OUT_DEMO_ID = 'P02'
