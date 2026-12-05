/**
 * 读取动态路由参数
 * 文件夹式路由会把不同页面的 params 推断成一个联合类型，
 * 直接取 `route.params.id` 在类型层面不成立，统一走这里收敛。
 */
export function routeParam(route: { params: unknown }, key: string): string {
  const params = route.params as Record<string, string | string[] | undefined>
  const value = params[key]
  if (Array.isArray(value))
    return value[0] ?? ''
  return value ?? ''
}
