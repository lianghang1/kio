<script setup lang="ts">
import type { PayChannel } from '@/tenant/types'
import { useIntervalFn } from '@vueuse/core'
import QRCode from 'qrcode'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import PageHead from '@/components/PageHead.vue'
import { useClock } from '@/composables/useClock'
import { demo } from '@/mock/demo'
import { usePaymentStore } from '@/stores/payment'
import { useTerminalStore } from '@/stores/terminal'
import { feedback } from '@/ui/feedback'
import TButton from '@/ui/TButton.vue'
import { money } from '@/utils/format'

definePage({
  meta: {
    title: '扫码支付',
    kicker: '05 / 统一支付',
    back: 'none',
    requiresOrder: true,
  },
})

const POLL_MS = Number(import.meta.env.VITE_PAY_POLL_MS) || 1500
const PAY_TIMEOUT = Number(import.meta.env.VITE_PAY_TIMEOUT_SECONDS) || 180

const router = useRouter()
const payment = usePaymentStore()
const terminal = useTerminalStore()

const qrDataUrl = ref('')
const polling = ref(false)
const confirming = ref(false)

const now = useClock()

const order = computed(() => payment.order)
const isBusiness = computed(() => order.value?.type === 'business')
const channelLabel = computed(() => {
  const channel = order.value?.channel ?? 'wechat'
  return channel === 'wechat'
    ? '微信支付'
    : '支付宝'
})
const channelIcon = computed<PayChannel>(() => order.value?.channel ?? 'wechat')

/** 演示环境选择“超时确认”时缩短倒计时，便于现场验证终态查询 */
const timeoutSeconds = computed(() => (demo.pay === 'timeout'
  ? 8
  : PAY_TIMEOUT))
const remain = computed(() => {
  if (!order.value)
    return timeoutSeconds.value
  const end = order.value.createdAt + timeoutSeconds.value * 1000
  return Math.max(0, Math.ceil((end - now.value.getTime()) / 1000))
})
const countdown = computed(() => {
  const m = Math.floor(remain.value / 60)
  const s = remain.value % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const phase = computed(() => payment.phase)
const expired = computed(() => phase.value === 'expired')
const failed = computed(() => phase.value === 'failed')
const waiting = computed(() => phase.value === 'waiting')

async function renderQr(payload: string) {
  qrDataUrl.value = await QRCode.toDataURL(payload, {
    margin: 1,
    width: 420,
    errorCorrectionLevel: 'M',
    color: { dark: '#0C2137', light: '#FFFFFF' },
  })
}

const { pause, resume } = useIntervalFn(async () => {
  if (polling.value || !waiting.value)
    return
  polling.value = true
  try {
    const state = await payment.refreshStatus()
    if (state === 'paid' || state === 'failed' || state === 'expired')
      pause()
  }
  finally {
    polling.value = false
  }
}, POLL_MS, { immediate: false })

/** 超时：先向后台确认最终状态，不能仅凭倒计时判定失败 */
async function onTimeout() {
  if (confirming.value || !waiting.value)
    return
  confirming.value = true
  pause()
  const state = await payment.confirmFinal()
  confirming.value = false
  if (state === 'paid')
    router.replace('/pay/result')
}

async function cancelPay() {
  pause()
  const back = payment.returnTo || '/'
  const type = order.value?.type
  await payment.cancel()
  if (type === 'mall')
    feedback.info('已取消支付，选购清单已保留')
  router.replace(back)
}

function retry() {
  const back = payment.returnTo || '/'
  payment.reset()
  router.replace(back)
}

watch(
  () => phase.value,
  (value) => {
    if (value === 'paid')
      router.replace('/pay/result')
  },
)

watch(
  () => qrDataUrl.value,
  val => val && !polling.value && resume(),
)

watch(remain, (value) => {
  if (value <= 0 && waiting.value && !confirming.value)
    onTimeout()
})

onMounted(async () => {
  // 支付中挂起普通无操作计时，避免订单被清掉
  terminal.suspend()
  if (!order.value) {
    router.replace('/')
    return
  }
  await renderQr(order.value.qrPayload)
  if (waiting.value)
    resume()
})

onUnmounted(() => {
  pause()
  terminal.resume()
})
</script>

<template>
  <div class="pay-page">
    <PageHead
      kicker="05 / 统一支付"
      title="扫码支付"
      :subtitle="isBusiness ? '业务缴费与商城订单共用本支付页，请使用手机扫码完成支付。' : '请使用手机扫码完成商城订单支付。'"
      compact
    />

    <section v-if="order" class="pay-card" :class="{ 'is-settled': expired || failed }">
      <header class="card-head">
        <span class="status-chip" :class="{ 'is-warn': expired, 'is-danger': failed, 'is-ok': phase === 'paid' }">
          <span class="status-dot" />
          {{ confirming ? '支付状态确认中' : failed ? '支付未完成' : expired ? '支付已超时' : phase === 'paid' ? '支付成功' : '等待扫码支付' }}
        </span>
        <span class="head-type">{{ isBusiness ? '业务缴费' : '商城订单' }}</span>
      </header>

      <div class="amount-row">
        <span class="currency">¥</span>
        <span class="amount tnum">{{ money(order.amount) }}</span>
      </div>

      <div v-if="!expired && !failed" class="qr-zone">
        <div class="qr-frame">
          <img v-if="qrDataUrl" :src="qrDataUrl" alt="支付二维码" class="qr-img">
          <span class="corner tl" /><span class="corner tr" /><span class="corner bl" /><span class="corner br" />
        </div>
        <div class="channel-row">
          <span class="channel-icon" :class="`is-${channelIcon}`">
            <svg v-if="channelIcon === 'wechat'" viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
              <path d="M13.2 5.4c4.9 0 8.8 3.2 8.8 7.2 0 .5-.1 1.1-.2 1.6-.4-.1-.8-.1-1.2-.1-4.6 0-8.3 3-8.3 6.9 0 .4 0 .7.1 1.1-.6.1-1.2.2-1.8.2-.9 0-1.8-.1-2.6-.4l-2.9 1.6.8-2.6c-1.9-1.4-3-3.4-3-5.7 0-4 3.8-7.2 8.6-7.2Z" fill="#3FB65C" />
              <path d="M22.2 15.5c3.9 0 7.1 2.5 7.1 5.7 0 1.8-.9 3.4-2.4 4.5l.7 2.1-2.4-1.3c-.8.3-1.6.5-2.5.5-3.9 0-7.1-2.5-7.1-5.7s3.2-5.8 6.6-5.8Z" fill="#3FB65C" />
              <circle cx="10.8" cy="11.2" r="1.2" fill="#fff" /><circle cx="16.2" cy="11.2" r="1.2" fill="#fff" />
              <circle cx="19.8" cy="20.4" r="1" fill="#fff" /><circle cx="24.4" cy="20.4" r="1" fill="#fff" />
            </svg>
            <svg v-else viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
              <rect x="2" y="2" width="28" height="28" rx="7" fill="#1677FF" />
              <path d="M17.9 8.5h-4.2v2.7h4.1v1.9h-4.1v2.4h4.3v2H11V8.5h6.9v2Z" fill="#fff" />
            </svg>
          </span>
          <span class="channel-name">{{ channelLabel }}</span>
        </div>
      </div>

      <div v-else class="settled-zone">
        <span class="settled-icon" :class="{ 'is-danger': failed }">
          <span :class="failed ? 'i-lucide:circle-x' : 'i-lucide:clock-alert'" class="text-[40px]" />
        </span>
        <h2 class="settled-title">
          {{ failed ? '支付未完成' : '支付超时' }}
        </h2>
        <p class="settled-desc">
          {{ failed
            ? (payment.message || '支付渠道返回失败，请更换支付方式后重试。')
            : '已向支付渠道确认为未支付，订单已关闭。如已完成扣款，请到服务台核实。' }}
        </p>
      </div>

      <dl class="pay-meta">
        <div class="meta-row">
          <dt>{{ isBusiness ? '业务单号' : '商城订单号' }}</dt>
          <dd class="tnum">
            {{ isBusiness ? order.business?.businessNo : order.orderNo }}
          </dd>
        </div>
        <div class="meta-row">
          <dt>支付订单号</dt>
          <dd class="tnum">
            {{ order.orderNo }}
          </dd>
        </div>
        <div v-if="isBusiness" class="meta-row">
          <dt>逝者 / 办理人</dt>
          <dd>{{ order.business?.deceasedName }} / {{ order.business?.applicant }}</dd>
        </div>
      </dl>

      <ol v-if="!expired && !failed" class="guide">
        <li>
          <span class="guide-no tnum">01</span>
          <span class="guide-copy">打开{{ channelLabel }}「扫一扫」</span>
        </li>
        <li>
          <span class="guide-no tnum">02</span>
          <span class="guide-copy">核对金额后确认支付</span>
        </li>
        <li>
          <span class="guide-no tnum">03</span>
          <span class="guide-copy">支付成功后自动跳转</span>
        </li>
      </ol>

      <ol v-if="!expired && !failed" class="track">
        <li class="is-done">
          <span class="track-dot" />
          生成订单
        </li>
        <li class="is-active">
          <span class="track-dot" />
          等待扫码
        </li>
        <li>
          <span class="track-dot" />
          支付结果
        </li>
      </ol>

      <p v-if="!expired && !failed" class="safe-note">
        <span class="i-lucide:shield-check text-[18px]" />
        支付由{{ channelLabel }}提供，不保存账户信息
      </p>

      <div v-if="!expired && !failed" class="pay-hint">
        <span class="hint-line">
          <span class="i-lucide:scan-qr-code text-[20px]" />
          请用{{ channelLabel }}扫码完成支付
        </span>
        <span class="hint-count">
          支付剩余 <strong class="tnum">{{ countdown }}</strong>
        </span>
      </div>

      <div class="card-actions">
        <TButton v-if="expired || failed" variant="ghost" size="lg" block @click="retry">
          重新支付
        </TButton>
        <template v-else>
          <TButton variant="ghost" size="lg" class="cancel-btn" @click="cancelPay">
            取消支付
          </TButton>
          <span class="waiting-tip">
            <span class="waiting-dot" />
            正在等待支付结果
          </span>
        </template>
      </div>

      <p class="demo-note">
        演示订单 · 二维码由订单号与金额实时生成，扫码不会产生真实扣款
      </p>
    </section>

    <div v-if="confirming" class="confirm-mask">
      <div class="confirm-box">
        <span class="confirm-spinner" />
        <p>正在向支付渠道确认支付结果…</p>
        <span>请稍候，不要关闭页面</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/panel.scss' as *;

.pay-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 30px 40px 34px;
}

.pay-card {
  display: grid;
  flex: 1;
  grid-template-areas:
    'head   amount'
    'qr     meta'
    'qr     guide'
    'qr     track'
    'qr     note'
    'hint   actions';
  grid-template-columns: 516px minmax(0, 1fr);
  grid-template-rows: auto auto auto 1fr auto auto;
  gap: 14px 44px;
  min-height: 0;
  padding: 26px 40px 24px;
  @include panel;
}

.card-head {
  display: flex;
  grid-area: head;
  align-items: center;
  justify-content: space-between;
}

.status-chip {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  height: 34px;
  padding: 0 14px;
  font-size: 17px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 999px;

  &.is-warn {
    color: var(--t-warn);
    background: color-mix(in srgb, var(--t-warn) 12%, transparent);
  }

  &.is-danger {
    color: var(--t-danger);
    background: var(--t-danger-soft);
  }

  &.is-ok {
    color: var(--t-success);
    background: var(--t-success-soft);
  }
}

.status-dot {
  width: 7px;
  height: 7px;
  background: currentColor;
  border-radius: 50%;
  animation: blink 1.6s ease-in-out infinite;
}

.head-type {
  font-size: 16px;
  letter-spacing: 0.14em;
  color: var(--t-muted);
}

.amount-row {
  display: flex;
  grid-area: amount;
  gap: 6px;
  align-items: flex-start;
  justify-self: end;
}

.currency {
  margin-top: 14px;
  font-size: 30px;
  font-weight: 500;
  color: var(--t-muted);
}

.amount {
  font-size: 64px;
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.01em;
  color: var(--t-ink);
}

.qr-zone {
  display: flex;
  grid-area: qr;
  flex-direction: column;
  align-items: center;
  align-self: center;
  justify-self: center;
}

.qr-frame {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 492px;
  height: 492px;
  padding: 10px;
  background: #fff;
  border: 1px solid var(--t-line);
  border-radius: 6px;
}

.qr-img {
  width: 464px;
  height: 464px;
}

/* 扫描线：沿二维码上下往复，提示"正在读取" */
.qr-frame::after {
  position: absolute;
  right: 10px;
  left: 10px;
  height: 3px;
  content: '';
  background: linear-gradient(90deg, transparent, var(--t-cyan) 22%, #fff 50%, var(--t-cyan) 78%, transparent);
  box-shadow: 0 0 18px color-mix(in srgb, var(--t-cyan) 70%, transparent);
  animation: qr-scan 3.2s cubic-bezier(0.45, 0, 0.55, 1) infinite;
}

@keyframes qr-scan {
  0% {
    top: 12px;
    opacity: 0;
  }

  12% {
    opacity: 1;
  }

  88% {
    opacity: 1;
  }

  100% {
    top: calc(100% - 15px);
    opacity: 0;
  }
}

.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2px solid var(--t-brand);
}

.corner.tl {
  top: -1px;
  left: -1px;
  border-right: 0;
  border-bottom: 0;
  border-radius: 4px 0 0;
}

.corner.tr {
  top: -1px;
  right: -1px;
  border-bottom: 0;
  border-left: 0;
  border-radius: 0 4px 0 0;
}

.corner.bl {
  bottom: -1px;
  left: -1px;
  border-top: 0;
  border-right: 0;
  border-radius: 0 0 0 4px;
}

.corner.br {
  right: -1px;
  bottom: -1px;
  border-top: 0;
  border-left: 0;
  border-radius: 0 0 4px;
}

.channel-row {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 14px;
}

.channel-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--t-surface-2);
  border-radius: 6px;
}

.channel-name {
  font-size: 22px;
  font-weight: 500;
  color: var(--t-ink);
}

.settled-zone {
  display: flex;
  grid-area: qr;
  flex-direction: column;
  align-items: center;
  align-self: center;
  justify-content: center;
  padding: 26px 0;
  text-align: center;
}

.settled-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88px;
  height: 88px;
  color: var(--t-warn);
  background: color-mix(in srgb, var(--t-warn) 12%, transparent);
  border-radius: 50%;

  &.is-danger {
    color: var(--t-danger);
    background: var(--t-danger-soft);
  }
}

.settled-title {
  margin-top: 18px;
  font-size: 34px;
  font-weight: 600;
  color: var(--t-ink);
}

.settled-desc {
  max-width: 560px;
  margin-top: 10px;
  font-size: 20px;
  line-height: 1.6;
  color: var(--t-muted);
}

.pay-meta {
  display: grid;
  grid-area: meta;
  grid-template-columns: 1fr;
  gap: 10px;
  align-self: start;
  padding: 4px 0 0;
  margin: 0;
}

.meta-row {
  display: flex;
  gap: 10px;
  align-items: baseline;
  justify-content: space-between;
  min-width: 0;

  dt {
    flex: none;
    font-size: 16px;
    color: var(--t-muted);
  }

  dd {
    margin: 0;
    overflow: hidden;
    font-size: 18px;
    color: var(--t-ink-2);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.guide {
  display: flex;
  grid-area: guide;
  flex-direction: column;
  gap: 14px;
  align-self: start;
  padding: 18px 0 0;
  margin: 0;
  list-style: none;

  li {
    display: flex;
    gap: 14px;
    align-items: baseline;
  }
}

.guide-no {
  flex: none;
  width: 34px;
  font-size: 17px;
  font-weight: 600;
  color: var(--t-gold);
}

.guide-copy {
  font-size: 19px;
  line-height: 1.5;
  color: var(--t-ink-2);
}

.track {
  display: flex;
  grid-area: track;
  gap: 0;
  align-self: end;
  align-items: center;
  padding: 26px 0 0;
  margin: 0;
  list-style: none;

  li {
    display: flex;
    flex: 1;
    gap: 8px;
    align-items: center;
    font-size: 14px;
    color: var(--t-muted);
    white-space: nowrap;

    &:not(:last-child)::after {
      flex: 1;
      height: 1px;
      margin: 0 10px;
      content: '';
      background: var(--t-line);
    }
  }

  .track-dot {
    flex: none;
    width: 9px;
    height: 9px;
    background: var(--t-surface);
    border: 1.5px solid var(--t-line);
    border-radius: 50%;
  }

  .is-done {
    color: var(--t-ink-2);

    .track-dot {
      background: var(--t-success);
      border-color: var(--t-success);
    }

    &::after {
      background: color-mix(in srgb, var(--t-success) 45%, var(--t-line));
    }
  }

  .is-active {
    font-weight: 500;
    color: var(--t-brand);

    .track-dot {
      background: var(--t-cyan);
      border-color: var(--t-cyan);
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--t-cyan) 18%, transparent);
      animation: device-blink 2.2s ease-in-out infinite;
    }
  }
}

.safe-note {
  display: flex;
  grid-area: note;
  gap: 8px;
  align-self: end;
  align-items: center;
  padding: 12px 14px;
  font-size: 15px;
  color: var(--t-muted);
  background: var(--t-surface-2);
  border-radius: var(--t-radius);
}

.pay-hint {
  display: flex;
  grid-area: hint;
  gap: 10px 18px;
  align-items: center;
  align-self: end;
  justify-content: space-between;
  min-width: 0;
  padding-top: 14px;
  border-top: 1px solid var(--t-line);
}

.hint-line {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 17px;
  color: var(--t-muted);
}

.hint-count {
  font-size: 17px;
  color: var(--t-muted);

  strong {
    margin-left: 4px;
    font-size: 22px;
    color: var(--t-warn);
  }
}

.card-actions {
  display: flex;
  grid-area: actions;
  gap: 16px;
  align-items: center;
  align-self: end;
  justify-self: stretch;
  padding-top: 14px;
  border-top: 1px solid var(--t-line);
}

.cancel-btn {
  flex: 1;
}

.waiting-tip {
  display: flex;
  flex: 1;
  white-space: nowrap;
  gap: 8px;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: var(--t-muted);
}

.waiting-dot {
  width: 8px;
  height: 8px;
  background: var(--t-brand);
  border-radius: 50%;
  animation: blink 1.4s ease-in-out infinite;
}

.demo-note {
  margin-top: 12px;
  font-size: 15px;
  letter-spacing: 0.02em;
  color: color-mix(in srgb, var(--t-muted) 75%, transparent);
}

.confirm-mask {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 20, 30, 0.35);
  backdrop-filter: blur(2px);
}

.confirm-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 460px;
  padding: 34px;
  background: var(--t-surface);
  border-radius: 10px;
  box-shadow: var(--shadow-float);

  p {
    margin-top: 18px;
    font-size: 24px;
    font-weight: 500;
    color: var(--t-ink);
  }

  span:last-child {
    margin-top: 6px;
    font-size: 18px;
    color: var(--t-muted);
  }
}

.confirm-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--t-brand);
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes blink {
  0%,
  100% {
    opacity: 0.35;
  }

  50% {
    opacity: 1;
  }
}
</style>
