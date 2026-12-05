/**
 * 项目级通用类型（不放业务类型；业务类型见各 service 的 types.ts）
 */
import type { AxiosRequestConfig } from 'axios'

declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题，用于顶栏与流程标识 */
    title?: string
    /** 左上角小型标识，如 “02 / 业务办理” */
    kicker?: string
    /** 返回能力：首页 / 上一级 / 两者 / 无 */
    back?: 'home' | 'up' | 'both' | 'none'
    /** 从哪一步进入，用于返回上一级兜底 */
    parent?: string
    /** 需要身份识别（未识别则跳转统一识别页） */
    requiresIdentity?: boolean
    /** 身份识别完成后的目标业务 */
    identityTarget?: 'business' | 'invoice'
    /** 需要已创建的支付订单 */
    requiresOrder?: boolean
  }
}

declare global {
  interface Window {
    __RUNTIME_CONFIG__?: RuntimeConfig
    /** 开发期调试入口（仅 DEV 注入，生产构建不暴露） */
    __terminal?: Record<string, unknown>
  }
}

export interface RuntimeConfig {
  tenantId?: string
  apiBaseUrl?: string
  useMock?: boolean
}

export interface ApiEnvelope<T = unknown> {
  code: number
  message: string
  data: T
}

export type LoadState = 'idle' | 'loading' | 'success' | 'empty' | 'error'

export type Nullable<T> = T | null

export interface SelectOption<T = string> {
  label: string
  value: T
  hint?: string
}

/** 统一的异步结果，避免页面里 try/catch 满天飞 */
export interface AsyncResult<T> {
  ok: boolean
  data?: T
  message?: string
  code?: number
}

export type RequestConfig = AxiosRequestConfig

export {}
