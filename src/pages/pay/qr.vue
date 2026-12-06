<script setup lang="ts">
import type { PayChannel } from '@/tenant/types'
import { useIntervalFn } from '@vueuse/core'
import QRCode from 'qrcode'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useClock } from '@/composables/useClock'
import { demo } from '@/mock/demo'
import { usePaymentStore } from '@/stores/payment'
import { useTerminalStore } from '@/stores/terminal'
import { tenant } from '@/tenant'
import { feedback } from '@/ui/feedback'
import TButton from '@/ui/TButton.vue'
import { money } from '@/utils/format'

definePage({
  meta: {
    title: '扫码支付',
    back: 'none',
    requiresOrder: true,
    /** 支付专注态：不显示无操作倒计时环（支付倒计时接管） */
    hideIdle: true,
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
const settled = computed(() => expired.value || failed.value)

const statusText = computed(() => {
  if (confirming.value)
    return '支付状态确认中'
  if (failed.value)
    return '支付未完成'
  if (expired.value)
    return '支付已超时'
  if (phase.value === 'paid')
    return '支付成功'
  return '等待扫码支付'
})

/** 状态带右侧的大倒计时环 */
const RING_RADIUS = 88
const RING_CIRCUM = 2 * Math.PI * RING_RADIUS
const ringRatio = computed(() => Math.min(1, Math.max(0, remain.value / timeoutSeconds.value)))
const ringDash = computed(() => `${(RING_CIRCUM * ringRatio.value).toFixed(1)} ${RING_CIRCUM.toFixed(1)}`)
const ringUrgent = computed(() => remain.value <= 30)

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
    <template v-if="order">
      <!-- 深色状态带：支付状态 + 金额锚点 + 订单信息 -->
      <section class="status-band" :class="{ 'is-settled': settled }">
        <div class="band-main">
          <span class="status-chip" :class="{ 'is-ok': phase === 'paid', 'is-danger': settled }">
            <span class="status-dot" />
            {{ statusText }}
          </span>
          <div class="amount-row">
            <span class="currency">¥</span>
            <span class="amount tnum">{{ money(order.amount) }}</span>
          </div>
          <span class="band-type">
            <span class="channel-icon">
              <svg v-if="channelIcon === 'wechat'" viewBox="0 0 32 32" width="18" height="18" aria-hidden="true">
                <path d="M13.2 5.4c4.9 0 8.8 3.2 8.8 7.2 0 .5-.1 1.1-.2 1.6-.4-.1-.8-.1-1.2-.1-4.6 0-8.3 3-8.3 6.9 0 .4 0 .7.1 1.1-.6.1-1.2.2-1.8.2-.9 0-1.8-.1-2.6-.4l-2.9 1.6.8-2.6c-1.9-1.4-3-3.4-3-5.7 0-4 3.8-7.2 8.6-7.2Z" fill="#fff" />
                <path d="M22.2 15.5c3.9 0 7.1 2.5 7.1 5.7 0 1.8-.9 3.4-2.4 4.5l.7 2.1-2.4-1.3c-.8.3-1.6.5-2.5.5-3.9 0-7.1-2.5-7.1-5.7s3.2-5.8 6.6-5.8Z" fill="#fff" />
              </svg>
              <svg v-else viewBox="0 0 32 32" width="18" height="18" aria-hidden="true">
                <rect x="2" y="2" width="28" height="28" rx="7" fill="#1677FF" />
                <path d="M17.9 8.5h-4.2v2.7h4.1v1.9h-4.1v2.4h4.3v2H11V8.5h6.9v2Z" fill="#fff" />
              </svg>
            </span>
            {{ isBusiness ? '业务缴费' : '商城订单' }} · {{ channelLabel }}
          </span>
        </div>

        <div class="band-meta">
          <div class="meta-item">
            <span>{{ isBusiness ? '业务单号' : '商城订单号' }}</span>
            <b class="tnum">{{ isBusiness ? order.business?.businessNo : order.orderNo }}</b>
          </div>
          <div class="meta-item">
            <span>支付订单号</span>
            <b class="tnum">{{ order.orderNo }}</b>
          </div>
          <div v-if="isBusiness" class="meta-item">
            <span>逝者 / 办理人</span>
            <b>{{ order.business?.deceasedName }} / {{ order.business?.applicant }}</b>
          </div>
          <div v-else class="meta-item">
            <span>订单内容</span>
            <b>{{ order.subject }}</b>
          </div>
        </div>

        <div v-if="!settled" class="band-ring" :class="{ 'is-urgent': ringUrgent }">
          <svg width="200" height="200" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" :r="RING_RADIUS" class="ring-track" stroke-width="10" fill="none" />
            <circle
              cx="100" cy="100" :r="RING_RADIUS"
              class="ring-bar" stroke-width="10" fill="none" stroke-linecap="round"
              :stroke-dasharray="ringDash"
            />
          </svg>
          <span class="ring-copy">
            <b class="tnum">{{ countdown }}</b>
            <i>支付剩余</i>
          </span>
        </div>
      </section>

      <!-- 主体两栏：左二维码 / 右引导 -->
      <section class="pay-body">
        <div class="pay-left">
          <template v-if="!settled">
            <div class="qr-stage">
              <div class="qr-frame">
                <img v-if="qrDataUrl" :src="qrDataUrl" alt="支付二维码" class="qr-img">
                <span class="corner tl" /><span class="corner tr" /><span class="corner bl" /><span class="corner br" />
              </div>
              <p class="scan-tip">
                请打开{{ channelLabel }}「扫一扫」，对准上方二维码
              </p>
            </div>

            <ol class="track">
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

            <div class="pay-summary">
              <div class="sum-row">
                <span>收费渠道</span>
                <b>{{ tenant.name }}</b>
              </div>
              <div class="sum-row">
                <span>支付方式</span>
                <b>{{ channelLabel }}</b>
              </div>
              <div class="sum-row">
                <span>支付成功后</span>
                <b>可在终端打印付款凭证</b>
              </div>
            </div>
          </template>

          <div v-else class="settled-zone">
            <span class="settled-icon">
              <span :class="failed ? 'i-lucide:circle-x' : 'i-lucide:clock-alert'" class="text-[40px]" />
            </span>
            <h2>{{ failed ? '支付未完成' : '支付超时' }}</h2>
            <p>{{ failed ? (payment.message || '支付渠道返回失败。') : '订单已关闭，未产生扣款。' }}</p>
          </div>
        </div>

        <div class="pay-right">
          <template v-if="!settled">
            <ol class="guide">
              <li>
                <span class="guide-no tnum">01</span>
                <span class="guide-copy">打开{{ channelLabel }}「扫一扫」</span>
                <span class="guide-sub">对准终端屏幕上的二维码</span>
              </li>
              <li>
                <span class="guide-no tnum">02</span>
                <span class="guide-copy">核对金额后确认支付</span>
                <span class="guide-sub">支付金额与上方显示一致</span>
              </li>
              <li>
                <span class="guide-no tnum">03</span>
                <span class="guide-copy">支付成功后自动跳转</span>
                <span class="guide-sub">无需其他操作，页面自动更新</span>
              </li>
            </ol>

            <div class="tips">
              <h3>温馨提示</h3>
              <ul>
                <li>请勿重复支付；如已扣款但页面未更新，请稍候片刻。</li>
                <li>支付超时后订单自动关闭，可重新发起支付。</li>
                <li>支付成功后可在终端打印付款凭证。</li>
              </ul>
            </div>

            <div class="swap">
              <div class="swap-head">
                <div class="swap-copy">
                  <b>需要换一种支付方式？</b>
                  <span>取消当前订单后返回，可重新选择支付方式</span>
                </div>
                <TButton variant="ghost" size="lg" class="cancel-btn" @click="cancelPay">
                  取消支付
                </TButton>
              </div>
              <span class="waiting-tip">
                <span class="waiting-dot" />
                正在等待支付结果，无需其他操作
              </span>
            </div>
          </template>

          <div v-else class="settled-copy">
            <div class="tips">
              <h3>{{ failed ? '可能的原因' : '已确认未支付' }}</h3>
              <ul>
                <li v-if="failed">
                  支付渠道返回失败，常见原因包括银行卡限额、账户风控等。
                </li>
                <li v-else>
                  已向支付渠道确认，本次订单未完成支付，不产生扣款。
                </li>
                <li>如已完成扣款但本页显示未支付，请携带手机支付记录到服务台核实。</li>
              </ul>
            </div>
            <div class="settled-actions">
              <TButton size="lg" class="retry-btn" @click="retry">
                重新支付
              </TButton>
              <TButton variant="ghost" size="lg" @click="cancelPay">
                返回
              </TButton>
            </div>
          </div>
        </div>
      </section>

      <p class="demo-note">
        演示订单 · 二维码由订单号与金额实时生成，扫码不会产生真实扣款
      </p>
    </template>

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
.pay-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 28px 40px 32px;
}

/* ---------- 深色状态带 ---------- */
.status-band {
  display: flex;
  flex: none;
  gap: 40px;
  align-items: center;
  padding: 30px 36px;
  color: #fff;
  background: linear-gradient(120deg, var(--t-band) 0%, var(--t-brand-deep) 70%);
  border-radius: var(--t-radius);

  &.is-settled {
    background: linear-gradient(120deg, #3d2b2b, #241715);
  }
}

.band-main {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.status-chip {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  height: 36px;
  padding: 0 16px;
  font-size: 17px;
  color: #fff;
  background: rgba(255, 255, 255, 0.16);
  border-radius: 999px;

  &.is-ok {
    background: rgba(110, 231, 183, 0.24);
  }

  &.is-danger {
    background: rgba(255, 140, 130, 0.26);
  }
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #6ee7b7;
  border-radius: 50%;
  animation: blink 1.6s ease-in-out infinite;
}

.is-danger .status-dot {
  background: #ff9c8a;
  animation: none;
}

@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.35;
  }
}

.amount-row {
  display: flex;
  gap: 6px;
  align-items: flex-start;
}

.currency {
  margin-top: 14px;
  font-size: 30px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.66);
}

.amount {
  font-size: 64px;
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.01em;
}

.band-type {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  font-size: 16px;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.62);
}

.channel-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 8px;
}

/* 状态带右侧大倒计时环 */
.band-ring {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 200px;
  height: 200px;

  svg {
    display: block;
    transform: rotate(-90deg);
  }

  .ring-track {
    stroke: rgba(255, 255, 255, 0.18);
  }

  .ring-bar {
    stroke: #6ee7b7;
    transition: stroke-dasharray 0.9s linear;
  }

  .ring-copy {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    align-items: center;
    justify-content: center;

    b {
      font-size: 40px;
      font-weight: 600;
      line-height: 1;
    }

    i {
      font-size: 14px;
      font-style: normal;
      color: rgba(255, 255, 255, 0.62);
    }
  }

  &.is-urgent {
    .ring-bar {
      stroke: #fbbf24;
    }

    .ring-copy b {
      color: #fbbf24;
    }
  }
}

.band-meta {
  display: grid;
  flex: 1;
  grid-template-columns: 1fr 1.1fr;
  gap: 16px 28px;
  padding-left: 28px;
  border-left: 1px solid rgba(255, 255, 255, 0.18);
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;

  span {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.58);
  }

  b {
    overflow: hidden;
    font-size: 18px;
    font-weight: 500;
    letter-spacing: 0.01em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

/* ---------- 主体两栏 ---------- */
.pay-body {
  display: flex;
  flex: 1;
  gap: 24px;
  align-items: stretch;
  padding-top: 20px;
  min-height: 0;
}

/* 左列：整列一张白卡，二维码居中，进度与摘要贴底，留白收在卡内 */
.pay-left {
  display: flex;
  flex: none;
  flex-direction: column;
  width: 560px;
  padding: 24px 24px 20px;
  background: var(--t-surface);
  border-radius: var(--t-radius);
  box-shadow: var(--shadow-panel);
}

.qr-stage {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  min-height: 0;
}

.qr-frame {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 512px;
  height: 512px;
  padding: 10px;
  background: #fff;
  border: 1px solid var(--t-line);
  border-radius: 8px;
}

.qr-img {
  width: 484px;
  height: 484px;
}

/* 扫描线：沿二维码上下往复，提示“正在读取” */
.qr-frame::after {
  position: absolute;
  right: 10px;
  left: 10px;
  height: 3px;
  content: '';
  background: linear-gradient(90deg, transparent, var(--t-brand) 22%, #fff 50%, var(--t-brand) 78%, transparent);
  box-shadow: 0 0 16px color-mix(in srgb, var(--t-brand) 60%, transparent);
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
  width: 22px;
  height: 22px;
  border: 3px solid var(--t-brand);
}

.corner.tl {
  top: -3px;
  left: -3px;
  border-right: 0;
  border-bottom: 0;
  border-radius: 6px 0 0;
}

.corner.tr {
  top: -3px;
  right: -3px;
  border-bottom: 0;
  border-left: 0;
  border-radius: 0 6px 0 0;
}

.corner.bl {
  bottom: -3px;
  left: -3px;
  border-top: 0;
  border-right: 0;
  border-radius: 0 0 0 6px;
}

.corner.br {
  right: -3px;
  bottom: -3px;
  border-top: 0;
  border-left: 0;
  border-radius: 0 0 6px;
}

.scan-tip {
  font-size: 18px;
  color: var(--t-ink-2);
}

/* 进度轨道：贴左列底部 */
.track {
  display: flex;
  flex: none;
  gap: 12px;
  align-items: center;
  justify-content: center;
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px dashed var(--t-line);
  white-space: nowrap;

  li {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 16px;
    color: var(--t-muted);
  }

  .track-dot {
    width: 10px;
    height: 10px;
    border: 2px solid var(--t-line);
    border-radius: 50%;
  }

  .is-done {
    color: var(--t-brand);

    .track-dot {
      background: var(--t-brand);
      border-color: var(--t-brand);
    }
  }

  .is-active {
    font-weight: 600;
    color: var(--t-ink);

    .track-dot {
      border-color: var(--t-brand);
      box-shadow: 0 0 0 4px var(--t-brand-soft);
    }
  }
}

/* 收款摘要卡：贴左列底部 */
.pay-summary {
  width: 100%;
  margin-top: 4px;
  padding: 0 4px;
}

.sum-row {
  display: flex;
  gap: 16px;
  align-items: baseline;
  justify-content: space-between;
  padding: 12px 0;
  font-size: 16px;

  & + & {
    border-top: 1px solid var(--t-line-soft);
  }

  span {
    color: var(--t-muted);
  }

  b {
    font-size: 17px;
    font-weight: 500;
    color: var(--t-ink);
  }

  .is-warn {
    font-size: 19px;
    font-weight: 600;
    color: var(--t-warn);
  }
}

.settled-zone {  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;

  h2 {
    margin-top: 20px;
    font-size: 40px;
    font-weight: 600;
    color: var(--t-ink);
  }

  p {
    margin-top: 10px;
    font-size: 19px;
    color: var(--t-muted);
  }
}

.settled-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 104px;
  height: 104px;
  color: var(--t-danger);
  background: var(--t-danger-soft);
  border-radius: 50%;
}

/* ---------- 右列 ---------- */
.pay-right {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.guide {
  padding: 6px 0 14px;
  background: var(--t-surface);
  border-radius: var(--t-radius);
  box-shadow: var(--shadow-panel);

  li {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 20px 28px 20px 100px;

    & + li::before {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 64px;
      width: 1px;
      content: '';
      background: var(--t-line);
    }
  }

  .guide-no {
    position: absolute;
    top: 20px;
    left: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    font-size: 20px;
    font-weight: 600;
    color: var(--t-brand);
    background: var(--t-brand-soft);
    border-radius: 50%;
  }

  .guide-copy {
    font-size: 21px;
    font-weight: 600;
    color: var(--t-ink);
  }

  .guide-sub {
    margin-top: 3px;
    font-size: 15px;
    color: var(--t-muted);
  }
}

.tips {
  padding: 24px 28px 22px;
  background: var(--t-surface);
  border-radius: var(--t-radius);
  box-shadow: var(--shadow-panel);

  h3 {
    font-size: 19px;
    font-weight: 600;
    color: var(--t-ink);
  }

  ul {
    margin-top: 12px;

    li {
      position: relative;
      padding: 6px 0 6px 20px;
      font-size: 17px;
      line-height: 1.65;
      color: var(--t-ink-2);

      &::before {
        position: absolute;
        top: 16px;
        left: 2px;
        width: 7px;
        height: 7px;
        content: '';
        background: color-mix(in srgb, var(--t-brand) 46%, transparent);
        border-radius: 50%;
      }
    }
  }
}

/* 换支付方式卡：贴右列底部 */
.swap {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
  padding: 18px 24px;
  background: var(--t-brand-soft);
  border-radius: var(--t-radius);
}

.swap-head {
  display: flex;
  gap: 18px;
  align-items: center;
  justify-content: space-between;
}

.swap-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;

  b {
    font-size: 19px;
    white-space: nowrap;
    color: var(--t-ink);
  }

  span {
    font-size: 14px;
    color: var(--t-muted);
  }
}

.cancel-btn {
  flex: none;
  min-width: 160px;
}

.waiting-tip {
  display: inline-flex;
  flex: none;
  gap: 8px;
  align-items: center;
  font-size: 15px;
  color: var(--t-ink-2);
  white-space: nowrap;
}

.waiting-dot {
  width: 8px;
  height: 8px;
  background: var(--t-brand);
  border-radius: 50%;
  animation: blink 1.6s ease-in-out infinite;
}

.settled-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;

  .settled-actions {
    display: flex;
    gap: 16px;
    margin-top: auto;

    .retry-btn {
      flex: 1;
    }
  }
}

.demo-note {
  flex: none;
  padding-top: 16px;
  font-size: 14px;
  color: var(--t-muted);
  text-align: center;
}

/* ---------- 确认遮罩 ---------- */
.confirm-mask {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(9, 24, 40, 0.45);
}

.confirm-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  padding: 40px 56px;
  background: #fff;
  border-radius: var(--t-radius);
  box-shadow: var(--shadow-float);

  p {
    font-size: 22px;
    font-weight: 600;
    color: var(--t-ink);
  }

  span {
    font-size: 16px;
    color: var(--t-muted);
  }
}

.confirm-spinner {
  width: 44px;
  height: 44px;
  border: 4px solid var(--t-brand-soft);
  border-top-color: var(--t-brand);
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
