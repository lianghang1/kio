import { nanoid } from 'nanoid'
import { reactive } from 'vue'

export type ToastTone = 'info' | 'success' | 'error' | 'warn'

export interface ToastItem {
  id: string
  title: string
  description?: string
  tone: ToastTone
  duration: number
  open: boolean
}

const state = reactive({
  toasts: [] as ToastItem[],
  loadingCount: 0,
})

function push(title: string, tone: ToastTone, description?: string, duration = 3000) {
  const item: ToastItem = {
    id: nanoid(8),
    title,
    description,
    tone,
    duration,
    open: true,
  }
  state.toasts.push(item)
  if (state.toasts.length > 3)
    state.toasts.shift()
  window.setTimeout(dismiss, duration, item.id)
  return item.id
}

function dismiss(id: string) {
  const item = state.toasts.find(t => t.id === id)
  if (!item)
    return
  item.open = false
  window.setTimeout(() => {
    const idx = state.toasts.findIndex(t => t.id === id)
    if (idx > -1)
      state.toasts.splice(idx, 1)
  }, 260)
}

export const feedbackState = state

export const feedback = {
  info: (title: string, description?: string) => push(title, 'info', description),
  success: (title: string, description?: string) => push(title, 'success', description),
  warn: (title: string, description?: string) => push(title, 'warn', description, 3600),
  error: (title: string, description?: string) => push(title, 'error', description, 4000),
  showLoading: () => {
    state.loadingCount += 1
  },
  hideLoading: () => {
    state.loadingCount = Math.max(0, state.loadingCount - 1)
  },
  dismiss,
}
