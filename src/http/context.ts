import type { BaseContext } from '@fun-design/http-alova-axios'
import { HttpContext as BaseHttpContext } from '@fun-design/http-alova-axios'

interface AppContext extends BaseContext {
  /**
   * 清除 token（本项目无账号体系，保留扩展点）
   */
  clearToken?: () => void

  /**
   * 获取 token 值，不包含 token 类型
   */
  getTokenValue?: () => string | null | undefined
}

/**
 * 终端场景没有登录态，但保留与业务后台一致的 http 上下文结构，
 * 后续接真实网关时只补实现，不改调用方。
 */
class HttpContext extends BaseHttpContext {
  set(partial: Partial<AppContext>): void {
    super.set(partial)
  }

  private getAppContext() {
    return this.context as Partial<AppContext>
  }

  clearToken() {
    try {
      this.getAppContext().clearToken?.()
    }
    catch (err) {
      console.error('[http-context] clearToken error:', err)
    }
  }

  getTokenValue() {
    try {
      return this.getAppContext().getTokenValue?.()
    }
    catch (err) {
      console.error('[http-context] getTokenValue error:', err)
      return null
    }
  }
}

export const httpContext = new HttpContext()
