import { createAlovaAxios } from '@fun-design/http-alova-axios'
import { feedback } from '@/ui/feedback'
import { httpContext } from './context'

const runtime = typeof window !== 'undefined'
  ? window.__RUNTIME_CONFIG__
  : undefined

export const baseURL = runtime?.apiBaseUrl || import.meta.env.VITE_API_BASE_URL || '/api'

const http = createAlovaAxios(
  {
    baseURL,
    cacheLogger: import.meta.env.DEV,
  },
  {
    context: httpContext,
    metaDefaults: {
      $toast: true,
      $loading: true,
      // 终端不做账号体系，默认不携带 token
      $token: false,
    },
    tokenRefresher: {
      isExpired: response => response.status === 401 || response.status === 20001,
      handler: async (_response, method) => {
        if (method.meta?.$skipAuth !== true) {
          httpContext.clearToken()
        }
        if (method.meta?.$refreshToken) {
          throw new Error('token expired')
        }
        await httpContext.refreshToken()
      },
    },
    extractData: (response, method) => {
      if (method.meta?.$raw) {
        return response.data
      }
      return response.data?.data
    },
    onError: (error) => {
      // 统一错误出口：控制台留痕，界面只给用户看得懂的话
      console.warn('[http]', error.code, error.message)
    },
  },
)

httpContext.set({
  showLoading: () => feedback.showLoading(),
  hideLoading: () => feedback.hideLoading(),
  showError: (msg?: string | null) => feedback.error(msg || '请求未成功，请稍后再试'),
  getTokenValue: () => null,
})

export type RequestConfig<R = any, T = any> = Parameters<typeof http.Post<R, T>>[2]

export { http, httpContext }
