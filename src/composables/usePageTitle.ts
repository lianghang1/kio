import { ref } from 'vue'

/**
 * 页面动态标题：导航栏优先展示 meta.title，
 * 需要按路由参数变化标题的页面（如信息查询子页）通过这里覆写。
 */
const override = ref('')

export function setPageTitle(title: string) {
  override.value = title
}

export function clearPageTitle() {
  override.value = ''
}

export function usePageTitle() {
  return override
}
