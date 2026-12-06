<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PrintDialog from '@/components/PrintDialog.vue'
import { useCartStore } from '@/stores/cart'
import { usePaymentStore } from '@/stores/payment'
import TButton from '@/ui/TButton.vue'
import { dateTime, money } from '@/utils/format'

definePage({
  meta: {
    title: '支付结果',
    kicker: '06 / 支付结果',
    back: 'none',
    requiresOrder: true,
  },
})

const router = useRouter()
const payment = usePaymentStore()
const cart = useCartStore()

const printOpen = ref(false)
const hasPrinted = ref(false)

const order = computed(() => payment.order)
const isSuccess = computed(() => payment.phase === 'paid')
const isBusiness = computed(() => order.value?.type === 'business')

const title = computed(() => {
  if (isSuccess.value)
    return '支付成功'
  if (payment.phase === 'expired')
    return '支付超时'
  return '支付未完成'
})

const subtitle = computed(() => {
  if (isSuccess.value) {
    return isBusiness.value
      ? '本次业务费用已结清，可打印凭证后离开。'
      : '商城订单已完成支付，请凭订单号至取货处领取商品。'
  }
  if (payment.phase === 'expired')
    return '已向支付渠道确认为未支付，本次订单已关闭。'
  return payment.message || '支付渠道未完成扣款，请更换支付方式后重试。'
})

const itemCount = computed(() => (order.value?.mall?.items ?? []).reduce((acc, item) => acc + item.qty, 0))

function goHome() {
  payment.reset()
  router.replace('/')
}

function retry() {
  const back = payment.returnTo || '/'
  payment.reset()
  router.replace(back)
}

onMounted(() => {
  if (isSuccess.value && order.value?.type === 'mall')
    cart.clear()
})
</script>

<template>
  <div class="result-page">
    <div v-if="order" class="result-card">
      <div class="status-zone">
        <span class="status-badge" :class="isSuccess ? 'is-success' : 'is-failed'">
          <span :class="isSuccess ? 'i-lucide:check' : 'i-lucide:x'" class="text-[52px]" />
        </span>
        <h1 class="status-title">
          {{ title }}
        </h1>
        <p class="status-sub">
          {{ subtitle }}
        </p>
      </div>

      <div class="amount-zone">
        <span class="amount-label">
          {{ isSuccess ? '实付金额' : '应付金额' }}
        </span>
        <span class="amount tnum">
          <i>¥</i>{{ money(order.amount) }}
        </span>
      </div>

      <dl class="info-grid">
        <div class="info-row">
          <dt>支付方式</dt>
          <dd>{{ order.channel === 'wechat' ? '微信支付' : '支付宝' }}</dd>
        </div>
        <div class="info-row">
          <dt>支付时间</dt>
          <dd class="tnum">
            {{ order.paidAt ? dateTime(order.paidAt) : '—' }}
          </dd>
        </div>
        <div class="info-row">
          <dt>订单编号</dt>
          <dd class="tnum">
            {{ order.orderNo }}
          </dd>
        </div>
        <div class="info-row">
          <dt>支付流水号</dt>
          <dd class="tnum">
            {{ order.tradeNo || '—' }}
          </dd>
        </div>
        <template v-if="isBusiness">
          <div class="info-row">
            <dt>业务单号</dt>
            <dd class="tnum">
              {{ order.business?.businessNo }}
            </dd>
          </div>
          <div class="info-row">
            <dt>逝者 / 办理人</dt>
            <dd>{{ order.business?.deceasedName }} / {{ order.business?.applicant }}</dd>
          </div>
        </template>
        <template v-else>
          <div class="info-row">
            <dt>商品件数</dt>
            <dd>{{ itemCount }} 件</dd>
          </div>
          <div class="info-row">
            <dt>订单内容</dt>
            <dd>{{ order.subject }}</dd>
          </div>
        </template>
      </dl>

      <div v-if="isSuccess" class="actions">
        <TButton size="lg" class="print-btn" @click="printOpen = true">
          <span class="i-lucide:printer text-[24px]" />
          {{ hasPrinted ? '重新打印凭证' : '打印凭证' }}
        </TButton>
        <TButton variant="ghost" size="lg" class="home-btn" @click="goHome">
          返回首页
        </TButton>
      </div>

      <div v-else class="actions">
        <TButton size="lg" class="print-btn" @click="retry">
          重新支付
        </TButton>
        <TButton variant="ghost" size="lg" class="home-btn" @click="goHome">
          返回首页
        </TButton>
      </div>

      <p class="foot-note">
        <template v-if="isSuccess">
          打印失败不影响支付结果，可随时回到本页重新打印。
        </template>
        <template v-else>
          如已完成扣款但本页显示未支付，请携带手机支付记录到服务台核实。
        </template>
      </p>
    </div>

    <PrintDialog
      v-if="order"
      v-model="printOpen"
      :order="order"
      :template="order.type"
      @printed="hasPrinted = true"
    />
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/panel.scss' as *;

.result-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 30px 40px 34px;
}

.result-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 900px;
  padding: 46px 56px 34px;
  overflow: hidden;
  @include panel;

  /* 顶部状态光带：成功为品牌青，失败为告警色 */
  &::before {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    height: 3px;
    content: '';
    background: linear-gradient(90deg, transparent, var(--t-cyan) 32%, var(--t-success) 68%, transparent);
  }
}

.status-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.status-badge {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 104px;
  height: 104px;
  color: #fff;
  background: radial-gradient(circle at 34% 26%, color-mix(in srgb, var(--t-success) 60%, #fff) 0%, var(--t-success) 68%);
  border-radius: 50%;
  box-shadow:
    0 0 0 12px var(--t-success-soft),
    0 0 40px -8px color-mix(in srgb, var(--t-success) 55%, transparent),
    inset 0 2px 4px rgba(255, 255, 255, 0.3);

  /* 向外扩散的光环 */
  &::after {
    position: absolute;
    inset: -12px;
    content: '';
    border: 1px solid color-mix(in srgb, var(--t-success) 45%, transparent);
    border-radius: 50%;
    animation: badge-ring 2.8s ease-out infinite;
  }

  &.is-failed {
    background: radial-gradient(circle at 34% 26%, color-mix(in srgb, var(--t-danger) 60%, #fff) 0%, var(--t-danger) 68%);
    box-shadow:
      0 0 0 12px var(--t-danger-soft),
      0 0 40px -8px color-mix(in srgb, var(--t-danger) 55%, transparent),
      inset 0 2px 4px rgba(255, 255, 255, 0.3);

    &::after {
      border-color: color-mix(in srgb, var(--t-danger) 45%, transparent);
    }
  }
}

@keyframes badge-ring {
  0% {
    transform: scale(0.92);
    opacity: 0.85;
  }

  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.status-title {
  margin-top: 26px;
  font-size: 48px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--t-ink);
}

.status-sub {
  max-width: 620px;
  margin-top: 10px;
  font-size: 21px;
  line-height: 1.6;
  color: var(--t-muted);
}

.amount-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 26px 0 24px;
  margin-top: 22px;
  border-top: 1px dashed var(--t-line);
  border-bottom: 1px dashed var(--t-line);
}

.amount-label {
  font-size: 17px;
  letter-spacing: 0.12em;
  color: var(--t-muted);
}

.amount {
  margin-top: 4px;
  font-size: 66px;
  font-weight: 600;
  line-height: 1.1;
  color: var(--t-ink);

  i {
    margin-right: 6px;
    font-size: 32px;
    font-style: normal;
    font-weight: 500;
    color: var(--t-muted);
  }
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 48px;
  margin: 26px 0 0;
}

.info-row {
  display: flex;
  gap: 16px;
  align-items: baseline;
  justify-content: space-between;
  min-width: 0;
  padding-bottom: 10px;
  border-bottom: 1px solid color-mix(in srgb, var(--t-line) 70%, transparent);

  dt {
    flex: none;
    font-size: 16px;
    letter-spacing: 0.04em;
    color: var(--t-muted);
  }

  dd {
    margin: 0;
    overflow: hidden;
    font-size: 20px;
    color: var(--t-ink-2);
    text-align: right;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.actions {
  display: flex;
  gap: 16px;
  margin-top: 30px;
}

.print-btn {
  flex: 1;
}

.home-btn {
  flex: none;
  width: 260px;
}

.foot-note {
  margin-top: 16px;
  font-size: 16px;
  color: var(--t-muted);
  text-align: center;
}
</style>
