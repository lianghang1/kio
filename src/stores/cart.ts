import type { CartLine, OrderIssue, Product } from '@/services/types'
import { plus, times } from '@fun-design/utils'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

/**
 * 选购清单 = 购物车 + 订单确认（需求 §9.5 合并为一页）
 * 生命周期：仅当前终端会话；支付成功 / 返回首页 / 会话超时清空
 */
export const useCartStore = defineStore('cart', () => {
  const lines = ref<CartLine[]>([])

  const count = computed(() => lines.value.reduce((acc, line) => acc + line.qty, 0))
  const lineCount = computed(() => lines.value.length)
  const amount = computed(() => lines.value.reduce((acc, line) => plus(acc, times(line.price, line.qty)), 0))
  const isEmpty = computed(() => lines.value.length === 0)

  function qtyOf(productId: string): number {
    return lines.value.find(line => line.productId === productId)?.qty ?? 0
  }

  function add(product: Product, qty = 1) {
    if (product.soldOut)
      return
    const exist = lines.value.find(line => line.productId === product.id)
    if (exist) {
      exist.qty += qty
      return
    }
    lines.value.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      unit: product.unit,
      art: product.art,
      tone: product.tone,
      categoryId: product.categoryId,
      soldOut: product.soldOut,
    })
  }

  function inc(productId: string) {
    const line = lines.value.find(item => item.productId === productId)
    if (line)
      line.qty += 1
  }

  function dec(productId: string) {
    const idx = lines.value.findIndex(item => item.productId === productId)
    if (idx < 0)
      return
    const line = lines.value[idx]
    if (line.qty <= 1) {
      lines.value.splice(idx, 1)
      return
    }
    line.qty -= 1
  }

  function remove(productId: string) {
    const idx = lines.value.findIndex(item => item.productId === productId)
    if (idx > -1)
      lines.value.splice(idx, 1)
  }

  function setQty(productId: string, qty: number) {
    const line = lines.value.find(item => item.productId === productId)
    if (!line)
      return
    if (qty <= 0) {
      remove(productId)
      return
    }
    line.qty = qty
  }

  function clear() {
    lines.value = []
  }

  /** 下单前价格/可售校验失败时，就地更新清单 */
  function applyIssues(issues: OrderIssue[]) {
    const priceChanged: OrderIssue[] = []
    const removed: OrderIssue[] = []
    issues.forEach((issue) => {
      if (issue.type === 'price' && issue.newPrice != null) {
        const line = lines.value.find(item => item.productId === issue.productId)
        if (line)
          line.price = issue.newPrice
        priceChanged.push(issue)
      }
      if (issue.type === 'soldout') {
        removed.push(issue)
        remove(issue.productId)
      }
    })
    return { priceChanged, removed }
  }

  /** 提交给后端的快照，带客户端价格用于服务端二次校验 */
  function snapshot() {
    return lines.value.map(line => ({
      id: line.productId,
      qty: line.qty,
      price: line.price,
    }))
  }

  return {
    lines,
    count,
    lineCount,
    amount,
    isEmpty,
    qtyOf,
    add,
    inc,
    dec,
    remove,
    setQty,
    clear,
    applyIssues,
    snapshot,
  }
})
