<script setup lang="ts">
import type { BusinessDetail } from '@/services/types'
import type { PayChannel } from '@/tenant/types'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FeeTable from '@/components/FeeTable.vue'
import PageHead from '@/components/PageHead.vue'
import SettleBar from '@/components/SettleBar.vue'
import StateBlock from '@/components/StateBlock.vue'
import StepTrail from '@/components/StepTrail.vue'
import { apiErrorMessage, businessApi } from '@/services/api'
import { usePaymentStore } from '@/stores/payment'
import { useSessionStore } from '@/stores/session'
import { tenant } from '@/tenant'
import { feedback } from '@/ui/feedback'
import TButton from '@/ui/TButton.vue'
import { money } from '@/utils/format'
import { routeParam } from '@/utils/route'

definePage({
  meta: {
    title: '缴费信息确认',
    kicker: '04 / 缴费确认',
    back: 'both',
    requiresIdentity: true,
    identityTarget: 'business',
    parent: '/business',
  },
})

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const payment = usePaymentStore()

const detail = ref<BusinessDetail | null>(null)
const state = ref<'loading' | 'success' | 'error'>('loading')
const errorMsg = ref('')
const submitting = ref(false)
const reduceOpen = ref(false)
const channel = ref<PayChannel>(tenant.value.payments[0] ?? 'wechat')

const id = computed(() => routeParam(route, 'id'))

const payLines = computed(() => {
  if (!detail.value)
    return []
  const rows: { label: string, value: string, tone?: 'reduce' }[] = [
    { label: '收费合计', value: `¥${money(detail.value.total)}` },
  ]
  if (detail.value.reductionTotal > 0)
    rows.push({ label: '减免金额', value: `-¥${money(detail.value.reductionTotal)}`, tone: 'reduce' })
  return rows
})

async function load() {
  state.value = 'loading'
  try {
    detail.value = await businessApi.detail(id.value)
    state.value = 'success'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

async function confirmPay() {
  if (!detail.value || submitting.value)
    return
  submitting.value = true
  payment.channel = channel.value
  payment.returnTo = route.fullPath
  const result = await payment.startBusiness(detail.value.id)
  submitting.value = false
  if (result.ok) {
    router.push('/pay/qr')
    return
  }
  feedback.error('未能创建支付订单', result.message)
}

onMounted(() => {
  if (session.activeBusiness?.id === id.value) {
    detail.value = session.activeBusiness
    state.value = 'success'
    return
  }
  load()
})
</script>

<template>
  <div class="checkout-page">
    <PageHead
      kicker="04 / 缴费确认"
      title="缴费信息确认"
      subtitle="明细较多时仅中部滚动，请逐项核对减免与支付方式后再确认。"
      compact
    >
      <template #right>
        <StepTrail :steps="['身份识别', '查询业务', '核对缴费']" :current="2" />
      </template>
    </PageHead>

    <template v-if="state === 'success' && detail">
      <!-- 顶部固定：业务与逝者摘要 -->
      <section class="summary-bar">
        <div class="summary-main">
          <span class="summary-kicker">业务信息</span>
          <span class="summary-title">{{ detail.name }}</span>
          <span class="summary-no tnum">单号 {{ detail.no }}</span>
        </div>
        <div class="summary-cells">
          <div class="cell">
            <span class="cell-label">逝者</span>
            <span class="cell-value">{{ detail.deceased.name }} · {{ detail.deceased.gender }} · {{ detail.deceased.age }} 岁</span>
          </div>
          <div class="cell">
            <span class="cell-label">办理人</span>
            <span class="cell-value">{{ detail.applicant.name }}（{{ detail.applicant.relation }}）</span>
          </div>
          <div class="cell">
            <span class="cell-label">业务时间</span>
            <span class="cell-value tnum">{{ detail.date }}</span>
          </div>
          <div class="cell">
            <span class="cell-label">告别厅</span>
            <span class="cell-value">{{ detail.hall }}</span>
          </div>
        </div>
      </section>

      <!-- 中部：双列收费明细，独立滚动 -->
      <section class="fee-panel">
        <header class="fee-head">
          <div class="fee-title">
            收费明细
            <span class="fee-count">共 {{ detail.items.length }} 项</span>
          </div>
          <span class="fee-tip">左右两列按原始顺序排列，可逐项核对</span>
        </header>
        <div class="fee-scroll scroll-area">
          <FeeTable :items="detail.items" :columns="2" />
        </div>
        <footer class="fee-foot">
          <span class="foot-tip">
            <span class="i-lucide:info text-[15px]" />
            项目均按公示标准计收，如有疑问可呼叫现场工作人员协助核对。
          </span>
          <span class="foot-sum tnum">
            项目合计 ¥{{ money(detail.total) }}<template v-if="detail.reductionTotal > 0"> · 已减免 ¥{{ money(detail.reductionTotal) }}</template>
          </span>
        </footer>
      </section>

      <!-- 底部固定：汇总、支付方式、确认支付 -->
      <SettleBar
        v-model:channel="channel"
        :channels="tenant.payments"
        :lines="payLines"
        payable-label="实际应缴"
        :payable="money(detail.payable)"
      >
        <template #extra>
          <CollapsibleRoot v-if="detail.reductionTotal > 0" v-model:open="reduceOpen" class="reduce">
            <CollapsibleTrigger class="reduce-trigger">
              <span class="i-lucide:chevron-right reduce-caret text-[16px]" :class="{ 'is-open': reduceOpen }" />
              减免明细 {{ detail.reductions.length }} 项
              <span class="reduce-total tnum">-¥{{ money(detail.reductionTotal) }}</span>
            </CollapsibleTrigger>
            <CollapsibleContent class="reduce-list">
              <div v-for="item in detail.reductions" :key="item.id" class="reduce-item">
                <span class="reduce-name">{{ item.name }}</span>
                <span class="reduce-basis">{{ item.basis }}</span>
                <span class="reduce-amount tnum">-¥{{ money(item.amount) }}</span>
              </div>
            </CollapsibleContent>
          </CollapsibleRoot>
        </template>
        <TButton class="confirm" size="lg" :loading="submitting" @click="confirmPay">
          确认支付
        </TButton>
      </SettleBar>
    </template>

    <section v-else-if="state === 'loading'" class="loading-panel">
      <div class="sk-bar" />
      <div class="sk-fee" />
    </section>

    <section v-else class="error-panel">
      <StateBlock
        icon="i-lucide:circle-alert"
        tone="danger"
        title="费用信息加载失败"
        :description="errorMsg || '请返回业务详情重新进入，或前往服务台协助处理。'"
      >
        <TButton variant="ghost" @click="router.push(`/business/${id}`)">
          返回业务详情
        </TButton>
        <TButton @click="load">
          重新加载
        </TButton>
      </StateBlock>
    </section>
  </div>
</template>

<style scoped lang="scss">
.checkout-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 22px 40px 26px;
}

/* ---------- 顶部摘要 ---------- */
.summary-bar {
  display: flex;
  flex: none;
  gap: 26px;
  align-items: center;
  padding: 18px 26px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.summary-main {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 3px;
  width: 286px;
  padding-right: 24px;
  border-right: 1px solid var(--t-line);
}

.summary-kicker {
  font-size: 15px;
  letter-spacing: 0.14em;
  color: var(--t-muted);
}

.summary-title {
  font-size: 27px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--t-ink);
}

.summary-no {
  font-size: 17px;
  color: var(--t-muted);
}

.summary-cells {
  display: grid;
  flex: 1;
  grid-template-columns: 1.25fr 1.05fr 1.2fr 0.6fr;
  gap: 18px;
}

.cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.cell-label {
  font-size: 15px;
  letter-spacing: 0.08em;
  color: var(--t-muted);
}

.cell-value {
  overflow: hidden;
  font-size: 19px;
  color: var(--t-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- 中部明细 ---------- */
.fee-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  margin-top: 16px;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.fee-head {
  display: flex;
  flex: none;
  align-items: baseline;
  justify-content: space-between;
  padding: 18px 26px;
  border-bottom: 1px solid var(--t-line);
}

.fee-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--t-ink);
}

.fee-count {
  margin-left: 10px;
  font-size: 17px;
  font-weight: 400;
  color: var(--t-muted);
}

.fee-tip {
  font-size: 16px;
  color: var(--t-muted);
}

.fee-scroll {
  flex: 1;
  min-height: 0;
  padding: 0 26px 8px;
}

.fee-foot {
  display: flex;
  flex: none;
  gap: 20px;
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

.foot-sum {
  flex: none;
  color: var(--t-ink-2);
}

/* ---------- 底部结算（结构在 SettleBar，这里只补充本页细节） ---------- */
.confirm {
  flex: 1;
}

.reduce {
  margin-top: 10px;
}

.reduce-trigger {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  height: 34px;
  font-size: 17px;
  color: var(--t-ink-2);
}

.reduce-caret {
  transition: transform 0.16s ease;

  &.is-open {
    transform: rotate(90deg);
  }
}

.reduce-total {
  color: var(--t-accent);
}

.reduce-list {
  margin-top: 6px;
  overflow: hidden;
}

.reduce-item {
  display: flex;
  gap: 12px;
  align-items: baseline;
  padding: 5px 0 5px 24px;
  font-size: 16px;
}

.reduce-name {
  flex: none;
  color: var(--t-ink-2);
}

.reduce-basis {
  flex: 1;
  overflow: hidden;
  font-size: 15px;
  color: var(--t-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.reduce-amount {
  flex: none;
  color: var(--t-accent);
}

.loading-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}

.sk-bar,
.sk-fee {
  background: linear-gradient(90deg, #f5f8fa 0%, #e6edf3 50%, #f5f8fa 100%);
  background-size: 200% 100%;
  border-radius: var(--t-radius);
  animation: shimmer 1.4s ease-in-out infinite;
}

.sk-bar {
  height: 140px;
}

.sk-fee {
  flex: 1;
}

.error-panel {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

@keyframes shimmer {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}
</style>
