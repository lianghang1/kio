import type { PayChannel } from '@/tenant/types'

export type Channel = PayChannel
export type OrderType = 'business' | 'mall'
export type PayState = 'pending' | 'paid' | 'failed' | 'expired'

export interface FeeLine {
  id: string
  name: string
  qty: number
  unitPrice: number
  amount: number
  group?: string
}

export interface ReductionLine {
  id: string
  name: string
  amount: number
  basis: string
}

export interface Deceased {
  name: string
  gender: '男' | '女'
  age: number
  idNoMasked: string
  room: string
}

export interface BusinessSummary {
  id: string
  no: string
  name: string
  subject: string
  date: string
  hall: string
}

export interface BusinessDetail extends BusinessSummary {
  applicant: {
    name: string
    relation: string
    phone: string
  }
  deceased: Deceased
  items: FeeLine[]
  reductions: ReductionLine[]
  total: number
  reductionTotal: number
  payable: number
}

export interface InvoiceLine {
  name: string
  spec: string
  qty: number
  unitPrice: number
  amount: number
  taxRate: string
}

export interface InvoiceParty {
  name: string
  taxNo: string
  address: string
  bank: string
}

export interface Invoice {
  id: string
  code: string
  no: string
  type: '电子普通发票' | '电子专用发票'
  date: string
  amount: number
  tax: number
  total: number
  buyer: InvoiceParty
  seller: InvoiceParty
  items: InvoiceLine[]
  remark: string
  checkCode: string
}

export type ProductArtKind
  = | 'bouquet'
    | 'wreath'
    | 'basket'
    | 'urn'
    | 'shroud'
    | 'incense'
    | 'paper'
    | 'service'
    | 'portrait'

export interface Product {
  id: string
  name: string
  categoryId: string
  price: number
  unit: string
  art: ProductArtKind
  tone: 'jade' | 'amber' | 'slate' | 'rose' | 'indigo' | 'sand'
  summary: string
  intro: string[]
  soldOut: boolean
  onSale: boolean
}

export interface Category {
  id: string
  name: string
}

export interface CartLine {
  productId: string
  name: string
  price: number
  qty: number
  unit: string
  art: ProductArtKind
  tone: Product['tone']
  categoryId: string
  soldOut: boolean
}

export interface OrderItemSnapshot {
  id: string
  name: string
  price: number
  qty: number
  amount: number
}

export interface PayOrder {
  orderNo: string
  type: OrderType
  amount: number
  channel: Channel
  subject: string
  createdAt: number
  paidAt?: number
  tradeNo?: string
  qrPayload: string
  state: PayState
  failReason?: string
  business?: {
    businessNo: string
    deceasedName: string
    applicant: string
    hall: string
    items: FeeLine[]
    total: number
    reductionTotal: number
  }
  mall?: {
    items: OrderItemSnapshot[]
    total: number
  }
}

export interface CreateBusinessOrderInput {
  businessId: string
  channel: Channel
}

export interface CreateMallOrderInput {
  items: Array<{ id: string, qty: number }>
  channel: Channel
}

export interface OrderIssue {
  type: 'price' | 'soldout'
  productId: string
  name: string
  oldPrice?: number
  newPrice?: number
}

/** 下单校验失败时后端返回的明细，用于界面就地提示 */
export interface OrderValidationError {
  message: string
  issues: OrderIssue[]
}

export interface PrintRequest {
  orderNo: string
  template: OrderType
}

export interface PrintResult {
  ok: boolean
  receiptNo: string
  printedAt: number
  message?: string
  pages?: number
}

export interface VerifyResult {
  ok: boolean
  message?: string
  docNo?: string
}

export type DocType = 'idcard' | 'other'
export type VerifyChannel = 'card' | 'scan' | 'manual'

export interface Identity {
  docType: DocType
  docNo: string
  channel: VerifyChannel
  verifiedAt: number
  holder?: string
}
