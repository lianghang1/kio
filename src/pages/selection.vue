<script setup lang="ts">
import type { PayChannel } from '@/tenant/types'
import { AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogOverlay, AlertDialogPortal, AlertDialogRoot, AlertDialogTitle, AlertDialogTrigger } from 'reka-ui'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ProductArt from '@/components/ProductArt.vue'
import QtyStepper from '@/components/QtyStepper.vue'
import SettleBar from '@/components/SettleBar.vue'
import StateBlock from '@/components/StateBlock.vue'
import { useCartStore } from '@/stores/cart'
import { usePaymentStore } from '@/stores/payment'
import { tenant } from '@/tenant'
import { feedback } from '@/ui/feedback'
import TButton from '@/ui/TButton.vue'
import { money } from '@/utils/format'

definePage({
  meta: {
    title: '选购清单',
    back: 'both',
    parent: '/mall',
    /** 页面自带结算条，不显示全局页脚 */
    hideFooter: true,
  },
})

const router = useRouter()
const cart = useCartStore()
const payment = usePaymentStore()

const channel = ref<PayChannel>(tenant.value.payments[0] ?? 'wechat')
const submitting = ref(false)

const payLines = computed(() => [
  { label: '商品数量', value: `${cart.count} 件` },
  { label: '商品金额', value: `¥${money(cart.amount)}` },
])

async function confirmPay() {
  if (cart.isEmpty || submitting.value)
    return
  submitting.value = true
  payment.channel = channel.value
  payment.returnTo = '/selection'
  const result = await payment.startMall({
    items: cart.snapshot(),
  })
  submitting.value = false

  if (result.ok) {
    router.push('/pay/qr')
    return
  }

  if (result.issues?.length) {
    const { priceChanged, removed } = cart.applyIssues(result.issues)
    if (removed.length)
      feedback.warn('部分商品已售罄', `${removed.map(i => i.name).join('、')} 已从清单移除`)
    if (priceChanged.length)
      feedback.warn('部分商品价格已更新', '已按最新价格更新小计，请核对后重新支付')
    return
  }

  feedback.error('未能创建订单', result.message)
}
</script>

<template>
  <div class="selection-page">
    <div class="lead-row">
      <p class="lead-note">
        确认商品与数量后选择支付方式，支付成功后凭订单号取货。
      </p>
      <div class="head-actions">
        <span class="head-count tnum">{{ cart.lineCount }} 类 / {{ cart.count }} 件</span>
        <AlertDialogRoot v-if="!cart.isEmpty">
          <AlertDialogTrigger class="clear-btn">
            清空全部
          </AlertDialogTrigger>
          <AlertDialogPortal>
            <AlertDialogOverlay class="alert-overlay" />
            <AlertDialogContent class="alert-panel" @pointerdown.stop>
              <AlertDialogTitle class="alert-title">
                清空选购清单？
              </AlertDialogTitle>
              <AlertDialogDescription class="alert-desc">
                将移除当前清单中的 {{ cart.lineCount }} 类 {{ cart.count }} 件商品，此操作不可撤销。
              </AlertDialogDescription>
              <div class="alert-actions">
                <AlertDialogCancel class="alert-btn is-ghost">
                  取消
                </AlertDialogCancel>
                <AlertDialogAction class="alert-btn is-danger" @click="cart.clear()">
                  确认清空
                </AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialogPortal>
        </AlertDialogRoot>
      </div>
    </div>

    <template v-if="!cart.isEmpty">
      <section class="table-panel">
        <div class="table-head">
          <span class="c-goods">商品名称</span>
          <span class="c-price">单价</span>
          <span class="c-qty">数量</span>
          <span class="c-subtotal">小计</span>
          <span class="c-op">操作</span>
        </div>
        <div class="table-body scroll-area">
          <div v-for="line in cart.lines" :key="line.productId" class="row">
            <div class="c-goods">
              <span class="row-art">
                <ProductArt :kind="line.art" :tone="line.tone" />
              </span>
              <div class="row-copy">
                <span class="row-name">{{ line.name }}</span>
                <span class="row-unit">单位：{{ line.unit }}</span>
              </div>
            </div>
            <span class="c-price tnum">¥{{ money(line.price) }}</span>
            <div class="c-qty">
              <QtyStepper
                :model-value="line.qty"
                size="sm"
                :min="1"
                @update:model-value="(v: number) => cart.setQty(line.productId, v)"
              />
            </div>
            <span class="c-subtotal tnum">¥{{ money(line.price * line.qty) }}</span>
            <div class="c-op">
              <button type="button" class="del-btn" aria-label="移除该商品" @click="cart.remove(line.productId)">
                <span class="i-lucide:trash-2 text-[22px]" />
              </button>
            </div>
          </div>
        </div>
        <footer class="table-foot">
          <span class="foot-tip">
            <span class="i-lucide:info text-[15px]" />
            清单仅保留在当前终端会话，退出功能或支付成功后自动清空。
          </span>
          <span class="foot-count tnum">共 {{ cart.lineCount }} 类 · {{ cart.count }} 件</span>
        </footer>
      </section>

      <SettleBar
        v-model:channel="channel"
        class="settle-bottom"
        :channels="tenant.payments"
        :lines="payLines"
        payable-label="应付金额"
        :payable="money(cart.amount)"
        hint="点击仅选择支付方式，确认支付时才会创建订单并向支付渠道发起扣款。"
      >
        <TButton variant="ghost" size="lg" class="continue-btn" @click="router.push('/mall')">
          继续选购
        </TButton>
        <TButton size="lg" class="pay-btn" :loading="submitting" @click="confirmPay">
          确认支付
        </TButton>
      </SettleBar>
    </template>

    <section v-else class="empty-panel">
      <StateBlock
        icon="i-lucide:shopping-basket"
        title="选购清单是空的"
        description="可以返回商城挑选鲜花、寿衣、殡葬用品或服务项目；本清单仅在当前终端会话中保留。"
      >
        <TButton variant="dark" size="lg" @click="router.push('/mall')">
          前往商城选购
        </TButton>
      </StateBlock>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/panel.scss' as *;

.selection-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 26px 40px 30px;
}

.lead-row {
  display: flex;
  flex: none;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.lead-note {
  min-width: 0;
  font-size: 17px;
  color: var(--t-muted);
}

.head-actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

.head-count {
  font-size: 19px;
  color: var(--t-muted);
}

.clear-btn {
  height: 52px;
  padding: 0 18px;
  font-size: 19px;
  color: var(--t-danger);
  border: 1px solid color-mix(in srgb, var(--t-danger) 22%, transparent);
  border-radius: var(--t-radius);

  &:active {
    background: var(--t-danger-soft);
  }
}

.table-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  @include panel;
}

.table-head {
  display: grid;
  flex: none;
  grid-template-columns: 1fr 140px 200px 160px 80px;
  gap: 12px;
  padding: 16px 26px;
  font-size: 17px;
  letter-spacing: 0.06em;
  color: var(--t-muted);
  background: var(--t-surface-2);
  border-bottom: 1px solid var(--t-line);
}

.table-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 0 26px;
  overflow-y: auto;

  /* 条目不足一屏时垂直居中；内容溢出时 auto 外边距归零，正常滚动 */
  > .row:first-child {
    margin-top: auto;
  }

  > .row:last-child {
    margin-bottom: auto;
  }
}

.row {
  display: grid;
  grid-template-columns: 1fr 140px 200px 160px 80px;
  gap: 12px;
  align-items: center;
  min-height: 120px;
  padding: 14px 0;
  border-bottom: 1px solid var(--t-line);

  &:last-child {
    border-bottom: 0;
  }
}

.c-goods {
  display: flex;
  gap: 14px;
  align-items: center;
  min-width: 0;
}

.row-art {
  flex: none;
  width: 112px;
  height: 88px;
  overflow: hidden;
  border: 1px solid var(--t-line);
  border-radius: 6px;
  box-shadow: inset 0 1px 0 var(--t-hairline);
}

.row-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.row-name {
  overflow: hidden;
  font-size: 24px;
  font-weight: 500;
  color: var(--t-ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-unit {
  font-size: 15px;
  color: var(--t-muted);
}

.c-price {
  font-size: 21px;
  color: var(--t-ink-2);
}

.c-qty {
  width: 170px;
}

.c-subtotal {
  font-size: 24px;
  font-weight: 600;
  color: var(--t-ink);
}

.c-op {
  display: flex;
  justify-content: center;
}

.del-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  color: var(--t-muted);
  border: 1px solid var(--t-line);
  border-radius: 50%;

  &:active {
    color: var(--t-danger);
    background: var(--t-danger-soft);
    border-color: color-mix(in srgb, var(--t-danger) 24%, transparent);
  }
}

.table-head .c-price,
.table-head .c-subtotal {
  text-align: right;
}

.table-head .c-qty {
  text-align: center;
}

.row .c-price,
.row .c-subtotal {
  text-align: right;
}

.table-foot {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  padding: 14px 26px;
  font-size: 16px;
  color: var(--t-muted);
  background: var(--t-surface-2);
  border-top: 1px solid var(--t-line);
}

.foot-tip {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}

.foot-count {
  flex: none;
  color: var(--t-ink-2);
}

.continue-btn {
  flex: none;
  width: 152px;
}

.pay-btn {
  flex: 1;
}

.empty-panel {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  @include panel;
}

.alert-overlay {
  position: fixed;
  inset: 0;
  z-index: 96;
  background: rgba(6, 14, 22, 0.5);
  backdrop-filter: blur(3px);
}

.alert-panel {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 97;
  width: 560px;
  padding: 32px;
  background: var(--t-surface);
  border-radius: 10px;
  box-shadow: var(--shadow-float);
  transform: translate(-50%, -50%);
}

.alert-title {
  font-size: 30px;
  font-weight: 600;
  color: var(--t-ink);
}

.alert-desc {
  margin-top: 10px;
  font-size: 20px;
  line-height: 1.6;
  color: var(--t-muted);
}

.alert-actions {
  display: flex;
  gap: 14px;
  margin-top: 26px;
}

.alert-btn {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 76px;
  font-size: 23px;
  border-radius: var(--t-radius);

  &.is-ghost {
    color: var(--t-ink-2);
    border: 1px solid var(--t-line);
  }

  &.is-danger {
    color: #fff;
    background: var(--t-danger);
  }
}
</style>
