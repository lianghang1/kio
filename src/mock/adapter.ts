import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { OrderIssue, PayOrder, PayState, Product } from '@/services/types'
import { delay, plus, times } from '@fun-design/utils'
import dayjs from 'dayjs'
import { customAlphabet } from 'nanoid'
import { businessSummaries, findBusiness, invoices, products } from './db'
import { demo, DRIFT_PRICES, SOLD_OUT_DEMO_ID } from './demo'
import { cremationScheduleBoard, hallScheduleBoard } from './schedule'

const digits = customAlphabet('0123456789', 6)
const tradeDigits = customAlphabet('0123456789', 12)

const orders = new Map<string, PayOrder>()

function envelope<T>(data: T, code = 0, message = 'ok') {
  return { code, message, data }
}

function respond<T>(
  config: InternalAxiosRequestConfig,
  body: T,
  status = 200,
): AxiosResponse<T> {
  return {
    data: body,
    status,
    statusText: status === 200
      ? 'OK'
      : 'ERROR',
    headers: {} as AxiosResponse['headers'],
    config,
  }
}

function readBody<T>(config: InternalAxiosRequestConfig): T {
  if (!config.data)
    return {} as T
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data) as T
    }
    catch {
      return {} as T
    }
  }
  return config.data as T
}

function effectivePrice(product: Product): number {
  if (demo.priceDrift && DRIFT_PRICES[product.id])
    return DRIFT_PRICES[product.id]
  return product.price
}

function isSoldOut(product: Product): boolean {
  return product.soldOut || (demo.soldOut && product.id === SOLD_OUT_DEMO_ID)
}

function orderState(order: PayOrder, final = false): PayState {
  if (order.state === 'paid' || order.state === 'failed')
    return order.state
  const elapsed = Date.now() - order.createdAt
  switch (demo.pay) {
    case 'success':
      return elapsed >= 1200
        ? 'paid'
        : 'pending'
    case 'fail':
      return elapsed >= 2200
        ? 'failed'
        : 'pending'
    case 'timeout':
      return final ? 'expired' : 'pending'
    case 'pending':
      return 'pending'
    case 'auto':
    default:
      return elapsed >= 4200
        ? 'paid'
        : 'pending'
  }
}

function settle(order: PayOrder, state: PayState): PayOrder {
  if (state === 'paid' && order.state !== 'paid') {
    order.state = 'paid'
    order.paidAt = order.createdAt + (demo.pay === 'success'
      ? 1200
      : 4200)
    order.tradeNo = `4200002${tradeDigits()}`
  }
  else if (state === 'failed' && order.state !== 'failed') {
    order.state = 'failed'
    order.failReason = '支付渠道返回失败：银行卡当日限额不足，请更换支付方式'
  }
  else if (state === 'expired') {
    order.state = 'expired'
  }
  return order
}

function buildOrderNo(prefix: string): string {
  return `${prefix}${dayjs().format('YYYYMMDD')}${digits()}`
}

function buildQrPayload(orderNo: string, amount: number, channel: string): string {
  return `https://pay.nh-memorial.example/t?o=${orderNo}&a=${amount.toFixed(2)}&c=${channel}`
}

function createBusinessOrder(businessId: string, channel: PayOrder['channel']) {
  const biz = findBusiness(businessId)
  if (!biz)
    return null
  const orderNo = buildOrderNo('JS')
  const order: PayOrder = {
    orderNo,
    type: 'business',
    amount: biz.payable,
    channel,
    subject: biz.name,
    createdAt: Date.now(),
    qrPayload: buildQrPayload(orderNo, biz.payable, channel),
    state: 'pending',
    business: {
      businessNo: biz.no,
      deceasedName: biz.deceased.name,
      applicant: biz.applicant.name,
      hall: biz.hall,
      items: biz.items,
      total: biz.total,
      reductionTotal: biz.reductionTotal,
    },
  }
  orders.set(orderNo, order)
  return order
}

function createMallOrder(input: { items: Array<{ id: string, qty: number, price: number }>, channel: PayOrder['channel'] }) {
  const issues: OrderIssue[] = []
  const lines = input.items.map((line) => {
    const product = products.find(p => p.id === line.id)
    if (!product)
      return null
    if (isSoldOut(product)) {
      issues.push({ type: 'soldout', productId: product.id, name: product.name })
      return null
    }
    const now = effectivePrice(product)
    if (now !== line.price) {
      issues.push({
        type: 'price',
        productId: product.id,
        name: product.name,
        oldPrice: line.price,
        newPrice: now,
      })
    }
    return {
      id: product.id,
      name: product.name,
      price: now,
      qty: line.qty,
      amount: times(now, line.qty),
    }
  }).filter(Boolean) as Array<{ id: string, name: string, price: number, qty: number, amount: number }>

  if (issues.length > 0 || lines.length === 0) {
    return { issues, order: null }
  }

  const total = lines.reduce((acc, line) => plus(acc, line.amount), 0)
  const orderNo = buildOrderNo('SC')
  const order: PayOrder = {
    orderNo,
    type: 'mall',
    amount: total,
    channel: input.channel,
    subject: lines.length === 1
      ? lines[0].name
      : `${lines[0].name} 等 ${lines.length} 项`,
    createdAt: Date.now(),
    qrPayload: buildQrPayload(orderNo, total, input.channel),
    state: 'pending',
    mall: { items: lines, total },
  }
  orders.set(orderNo, order)
  return { issues, order }
}

export const mockAdapter: AxiosAdapter = async (config) => {
  await delay(demo.latency + Math.round(Math.random() * 180))

  const method = (config.method ?? 'get').toLowerCase()
  const rawUrl = config.url ?? ''
  const [path, queryString = ''] = rawUrl.split('?')
  const query = new URLSearchParams(queryString)

  // 身份核验
  if (path === '/identity/verify' && method === 'post') {
    const body = readBody<{ docType: string, docNo: string }>(config)
    if (!body.docNo || body.docNo.length < 6) {
      return respond(config, envelope(null, 4001, '证件号码格式有误'), 400)
    }
    return respond(config, envelope({ ok: true, docNo: body.docNo }))
  }

  // 关联业务
  if (path === '/business/list' && method === 'get') {
    if (demo.queryError)
      return respond(config, envelope(null, 500, '业务查询服务暂时不可用'), 500)
    return respond(config, envelope(businessSummaries(demo.businessCount)))
  }

  if (path.startsWith('/business/') && method === 'get') {
    const id = path.split('/')[2]
    const detail = findBusiness(id)
    if (!detail)
      return respond(config, envelope(null, 404, '未找到该业务'), 404)
    return respond(config, envelope(detail))
  }

  // 电子发票
  if (path === '/invoice/list' && method === 'get') {
    if (demo.queryError)
      return respond(config, envelope(null, 500, '发票服务暂时不可用'), 500)
    switch (demo.invoice) {
      case 'none':
        return respond(config, envelope({ list: [], syncing: false }))
      case 'syncing':
        return respond(config, envelope({ list: [], syncing: true }))
      case 'one':
        return respond(config, envelope({
          list: invoices.slice(0, 1),
          syncing: false,
        }))
      case 'many':
      case 'auto':
      default:
        return respond(config, envelope({ list: invoices, syncing: false }))
    }
  }

  if (path.startsWith('/invoice/') && method === 'get') {
    const id = path.split('/')[2]
    const invoice = invoices.find(item => item.id === id)
    if (!invoice)
      return respond(config, envelope(null, 404, '未找到该发票'), 404)
    return respond(config, envelope(invoice))
  }

  // 排班公示
  if (path === '/schedule/hall' && method === 'get') {
    return respond(config, envelope(hallScheduleBoard(query.get('date') || dayjs().format('YYYY-MM-DD'))))
  }

  if (path === '/schedule/cremation' && method === 'get') {
    return respond(config, envelope(cremationScheduleBoard(query.get('date') || dayjs().format('YYYY-MM-DD'))))
  }

  // 商城
  if (path === '/catalog/products' && method === 'get') {
    const category = query.get('category') || 'all'
    const keyword = (query.get('keyword') || '').trim()
    let list = products
      .filter(p => p.onSale)
      .map(p => ({
        ...p,
        price: effectivePrice(p),
        soldOut: isSoldOut(p),
      }))
    if (category !== 'all')
      list = list.filter(p => p.categoryId === category)
    if (keyword) {
      const lower = keyword.toLowerCase()
      list = list.filter(p => p.name.toLowerCase().includes(lower) || p.summary.toLowerCase().includes(lower))
    }
    return respond(config, envelope(list))
  }

  if (path.startsWith('/catalog/product/') && method === 'get') {
    const id = path.split('/')[3]
    const product = products.find(p => p.id === id)
    if (!product || !product.onSale)
      return respond(config, envelope(null, 404, '商品已下架'), 404)
    return respond(config, envelope({
      ...product,
      price: effectivePrice(product),
      soldOut: isSoldOut(product),
    }))
  }

  // 下单
  if (path === '/order/business' && method === 'post') {
    const body = readBody<{ businessId: string, channel: PayOrder['channel'] }>(config)
    const order = createBusinessOrder(body.businessId, body.channel)
    if (!order)
      return respond(config, envelope(null, 404, '业务信息已变更，请返回重新查询'), 404)
    return respond(config, envelope(order))
  }

  if (path === '/order/mall' && method === 'post') {
    const body = readBody<{ items: Array<{ id: string, qty: number, price: number }>, channel: PayOrder['channel'] }>(config)
    const { issues, order } = createMallOrder(body)
    if (!order) {
      return respond(config, envelope({ issues }, 409, '部分商品信息已更新，请确认后重新支付'), 409)
    }
    return respond(config, envelope(order))
  }

  // 支付状态
  if (path.startsWith('/order/') && path.endsWith('/status') && method === 'get') {
    const orderNo = path.split('/')[2]
    const order = orders.get(orderNo)
    if (!order)
      return respond(config, envelope(null, 404, '订单不存在或已关闭'), 404)
    const final = query.get('final') === '1'
    const state = orderState(order, final)
    settle(order, state)
    return respond(config, envelope({
      state: order.state,
      paidAt: order.paidAt,
      tradeNo: order.tradeNo,
      reason: order.failReason,
      amount: order.amount,
    }))
  }

  if (path.startsWith('/order/') && path.endsWith('/cancel') && method === 'post') {
    const orderNo = path.split('/')[2]
    const order = orders.get(orderNo)
    if (order && order.state === 'pending')
      order.state = 'expired'
    return respond(config, envelope({ ok: true }))
  }

  if (path === '/order/detail' && method === 'get') {
    const order = orders.get(query.get('orderNo') || '')
    if (!order)
      return respond(config, envelope(null, 404, '订单不存在'), 404)
    return respond(config, envelope(order))
  }

  // 打印
  if (path === '/print' && method === 'post') {
    await delay(900)
    const body = readBody<{ orderNo: string, template: 'business' | 'mall' }>(config)
    const order = orders.get(body.orderNo)
    const lineCount = body.template === 'business'
      ? (order?.business?.items.length ?? 10)
      : (order?.mall?.items.length ?? 3)
    const pages = Math.max(1, Math.ceil(lineCount / 12))
    await delay(400)
    if (demo.print === 'fail') {
      return respond(config, envelope({
        ok: false,
        receiptNo: '',
        printedAt: Date.now(),
        message: '打印机未就绪，请检查纸张后重试',
      }))
    }
    return respond(config, envelope({
      ok: true,
      receiptNo: `PZ${dayjs().format('YYYYMMDDHHmmss')}`,
      printedAt: Date.now(),
      pages,
    }))
  }

  if (path === '/print/invoice' && method === 'post') {
    await delay(1200)
    if (demo.print === 'fail') {
      return respond(config, envelope({
        ok: false,
        receiptNo: '',
        printedAt: Date.now(),
        message: '打印机未就绪，请检查纸张后重试',
      }))
    }
    return respond(config, envelope({
      ok: true,
      receiptNo: `FP${dayjs().format('YYYYMMDDHHmmss')}`,
      printedAt: Date.now(),
      pages: 1,
    }))
  }

  // 呼叫现场工作人员
  if (path === '/staff/call' && method === 'post') {
    await delay(200)
    return respond(config, envelope({ ok: true }))
  }

  return respond(config, envelope(null, 404, `未匹配的接口：${path}`), 404)
}

export function getMockOrder(orderNo: string): PayOrder | undefined {
  return orders.get(orderNo)
}
