import { ref } from 'vue'

/** 演示控制台的开关状态：顶栏按钮与面板共享 */
const open = ref(false)

export function useDemoConsole() {
  return {
    open,
    show: () => {
      open.value = true
    },
    hide: () => {
      open.value = false
    },
  }
}
