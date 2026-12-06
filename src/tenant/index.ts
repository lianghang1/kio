import type { Tenant, TenantPreset, TenantTheme } from './types'
import { createDefu } from 'defu'
import { shallowRef } from 'vue'
import { indigoTenant } from './presets/indigo'
import { inkGreenPreset } from './presets/ink-green'
import { nightPreset } from './presets/night'

const PRESETS: Record<string, TenantPreset> = {
  'indigo': indigoTenant,
  'ink-green': inkGreenPreset,
  'night': nightPreset,
}

/**
 * defu 默认会把数组按“拼接”合并，租户配置里的支付渠道 / 商品分类
 * 都是整体覆盖语义，这里改为：预设写了就用预设的，没写才取默认值。
 */
const mergeTenant = createDefu((target, key, value) => {
  if (!Array.isArray(value) && !Array.isArray(target[key]))
    return false
  target[key] = value
  return true
})

const THEME_VARS: Record<keyof TenantTheme, string> = {
  brand: '--t-brand',
  brandDeep: '--t-brand-deep',
  brandSoft: '--t-brand-soft',
  accent: '--t-accent',
  accentSoft: '--t-accent-soft',
  mall: '--t-mall',
  gold: '--t-gold',
  ink: '--t-ink',
  ink2: '--t-ink-2',
  muted: '--t-muted',
  line: '--t-line',
  surface: '--t-surface',
  surface2: '--t-surface-2',
  canvas: '--t-canvas',
  danger: '--t-danger',
  dangerSoft: '--t-danger-soft',
  success: '--t-success',
  successSoft: '--t-success-soft',
  warn: '--t-warn',
  radius: '--t-radius',
  radiusKey: '--t-radius-key',
}

/** 终端可写死的只有“缺省值”，真实阈值从运行时配置 / 环境注入 */
function readRuntimeConfig() {
  return typeof window !== 'undefined'
    ? window.__RUNTIME_CONFIG__
    : undefined
}

function queryTenantId(): string | undefined {
  if (typeof window === 'undefined')
    return undefined
  const search = new URLSearchParams(window.location.search)
  const fromSearch = search.get('tenant')
  if (fromSearch)
    return fromSearch
  const hash = window.location.hash
  const q = hash.indexOf('?')
  if (q > -1) {
    const fromHash = new URLSearchParams(hash.slice(q + 1)).get('tenant')
    if (fromHash)
      return fromHash
  }
  return readRuntimeConfig()?.tenantId
}

export function resolveTenant(id?: string): Tenant {
  const presetId = id ?? queryTenantId() ?? 'indigo'
  const preset = PRESETS[presetId] ?? PRESETS.indigo
  const merged = mergeTenant(preset, indigoTenant) as Tenant
  const idleFromEnv = Number(import.meta.env.VITE_IDLE_SECONDS)
  const warnFromEnv = Number(import.meta.env.VITE_IDLE_WARN_SECONDS)
  merged.session = {
    ...merged.session,
    idleSeconds: Number.isFinite(idleFromEnv) && idleFromEnv > 0
      ? idleFromEnv
      : merged.session.idleSeconds,
    warnSeconds: Number.isFinite(warnFromEnv) && warnFromEnv > 0
      ? warnFromEnv
      : merged.session.warnSeconds,
  }
  return merged
}

export const tenant = shallowRef<Tenant>(resolveTenant())

export function applyTenant(next: Tenant): void {
  tenant.value = next
  if (typeof document === 'undefined')
    return
  const root = document.documentElement
  root.dataset.tenant = next.id
  Object.entries(THEME_VARS).forEach(([key, cssVar]) => {
    root.style.setProperty(cssVar, next.theme[key as keyof TenantTheme])
  })
  document.title = `${next.name} · 智慧综合自助服务终端`
}

export function useTenant() {
  return tenant
}

export const TENANT_OPTIONS = [
  { id: 'indigo', label: '靛蓝', hint: '冷白 + 深靛蓝' },
  { id: 'ink-green', label: '墨绿', hint: '暖白 + 墨绿' },
  { id: 'night', label: '夜航', hint: '深色低照度' },
] as const

export function switchTenant(id: string): void {
  applyTenant(resolveTenant(id))
}

/** 运行时切换单个功能开关（演示控制台用），不影响主题 */
export function setFeature<K extends keyof Tenant['features']>(key: K, value: boolean): void {
  const current = tenant.value
  if (current.features[key] === value)
    return
  tenant.value = {
    ...current,
    features: { ...current.features, [key]: value },
  }
}

export type { Tenant, TenantPreset, TenantTheme }
export { CHANNEL_LABEL } from './types'
