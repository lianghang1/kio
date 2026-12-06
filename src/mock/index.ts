import axios from 'axios'
import { mockAdapter } from './adapter'

/**
 * 演示环境代理：把 axios 的适配器换成内存 mock，
 * 请求仍然完整经过 alova → axios → 拦截器 → 业务代码，
 * 接真实网关时把 VITE_USE_MOCK 设为 false 即可。
 *
 * 注意：必须在模块导入阶段完成安装（axios.create 会在实例化时
 * 固化当时的 defaults.adapter，事后改 defaults 不影响已建实例），
 * 因此这里以模块副作用执行，main.ts 只需 `import '@/mock'`。
 */
let installed = false

export function installMock(): void {
  if (installed)
    return
  installed = true

  const runtime = typeof window !== 'undefined'
    ? window.__RUNTIME_CONFIG__
    : undefined
  const useMock = runtime?.useMock ?? import.meta.env.VITE_USE_MOCK !== 'false'
  if (!useMock)
    return
  axios.defaults.adapter = mockAdapter
  console.info('[mock] 已启用终端演示数据，所有请求均为本地模拟')
}

installMock()
