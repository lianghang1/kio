/**
 * 租户（殡仪馆）配置：机构信息 + 主题 + 业务开关
 * 换一家馆只换这一份配置，不改代码
 */

export type PayChannel = 'wechat' | 'alipay'

export interface ProductCategory {
  id: string
  name: string
}

export interface TenantTheme {
  brand: string
  brandDeep: string
  brandSoft: string
  accent: string
  accentSoft: string
  /** 商城区块专用色：与主入口形成冷暖/明暗对比 */
  mall: string
  gold: string
  ink: string
  ink2: string
  muted: string
  line: string
  surface: string
  surface2: string
  canvas: string
  danger: string
  dangerSoft: string
  success: string
  successSoft: string
  warn: string
  radius: string
  radiusKey: string
}

export interface Tenant {
  id: string
  name: string
  shortName: string
  terminalNo: string
  hotline: string
  hotlineTime: string
  address: string
  theme: TenantTheme
  categories: ProductCategory[]
  payments: PayChannel[]
  session: {
    /** 无操作返回首页的时长（秒），来自终端配置 */
    idleSeconds: number
    /** 即将超时的提示时长（秒） */
    warnSeconds: number
  }
  /** 功能开关：不同馆上线能力不同，首页入口据此增删 */
  features: {
    invoice: boolean
    mall: boolean
    /** 礼厅排班公示：部分馆未开放档期数据 */
    hallSchedule: boolean
    /** 火化排班公示：部分馆未开放炉次数据 */
    cremationSchedule: boolean
  }
}

/**
 * 租户预设：只写需要覆盖的字段，其余由 defu 与默认预设深度合并
 */
export interface TenantPreset extends Omit<Partial<Tenant>, 'theme' | 'session' | 'features'> {
  theme?: Partial<TenantTheme>
  session?: Partial<Tenant['session']>
  features?: Partial<Tenant['features']>
}

export const CHANNEL_LABEL: Record<PayChannel, string> = {
  wechat: '微信支付',
  alipay: '支付宝',
}
