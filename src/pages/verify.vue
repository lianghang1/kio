<script setup lang="ts">
import type { DemoDeviceCase } from '@/mock/demo'
import type { DocType } from '@/services/types'
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageHead from '@/components/PageHead.vue'
import StepTrail from '@/components/StepTrail.vue'
import VirtualKeyboard from '@/components/VirtualKeyboard.vue'
import { simState } from '@/composables/useIdentitySim'
import { demo } from '@/mock/demo'
import { apiErrorMessage, identityApi } from '@/services/api'
import { useSessionStore } from '@/stores/session'
import { feedback } from '@/ui/feedback'
import TButton from '@/ui/TButton.vue'

definePage({
  meta: {
    title: '身份识别',
    kicker: '01 / 身份核验',
    back: 'both',
    parent: '/',
  },
})

type DevState = 'listening' | 'reading' | 'success' | 'failed' | 'unavailable'

const SAMPLE_ID = '11010519491231002X'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const target = computed(() => (route.query.target === 'invoice'
  ? 'invoice'
  : 'business'))
const steps = computed(() => (target.value === 'invoice'
  ? ['身份识别', '查询发票', '查看或打印']
  : ['身份识别', '查询业务', '核对缴费']))

const docType = ref<DocType>('idcard')
const raw = ref('')
const errorMsg = ref('')
const submitting = ref(false)
const hasTyped = ref(false)

const card = reactive<{ state: DevState, message: string }>({ state: 'listening', message: '正在监听，请将身份证放置到读卡区' })
const scan = reactive<{ state: DevState, message: string }>({ state: 'listening', message: '等待扫描预约码或回执码' })

let cardTimer: number | undefined
let autoTimer: number | undefined

const stateLabel: Record<DevState, string> = {
  listening: '等待放置',
  reading: '读取中',
  success: '读取成功',
  failed: '读取失败',
  unavailable: '设备不可用',
}

const maxLength = computed(() => (docType.value === 'idcard'
  ? 18
  : 32))
const counter = computed(() => (docType.value === 'idcard'
  ? `${raw.value.length} / 18`
  : `${raw.value.length} 位`))
const displayValue = computed(() => {
  if (!raw.value)
    return ''
  return docType.value === 'idcard'
    ? raw.value.replace(/(.{4})/g, '$1 ').trim()
    : raw.value
})
const canSubmit = computed(() => (docType.value === 'idcard'
  ? raw.value.length === 18
  : raw.value.length >= 4))

function clearInput() {
  raw.value = ''
  errorMsg.value = ''
  hasTyped.value = false
}

function switchDocType(value: string) {
  if (value !== 'idcard' && value !== 'other')
    return
  if (docType.value === value)
    return
  docType.value = value
  clearInput()
}

function validateIdCard(no: string): string | null {
  if (!/^\d{17}[\dX]$/.test(no))
    return '身份证号码应为 18 位数字，末位可为 X'
  const weights = [
    7,
    9,
    10,
    5,
    8,
    4,
    2,
    1,
    6,
    3,
    7,
    9,
    10,
    5,
    8,
    4,
    2,
  ]
  const codes = [
    '1',
    '0',
    'X',
    '9',
    '8',
    '7',
    '6',
    '5',
    '4',
    '3',
    '2',
  ]
  let sum = 0
  for (let i = 0; i < 17; i++)
    sum += Number(no[i]) * weights[i]
  if (codes[sum % 11] !== no[17])
    return '身份证号码校验未通过，请核对后重新输入'
  return null
}

function onKey(value: string) {
  if (raw.value.length >= maxLength.value)
    return
  hasTyped.value = true
  errorMsg.value = ''
  if (docType.value === 'idcard') {
    if (value === 'X' && raw.value.length !== 17)
      return
    if (!/^[\dX]$/.test(value))
      return
  }
  raw.value += value
}

function onBackspace() {
  raw.value = raw.value.slice(0, -1)
  errorMsg.value = ''
}

function onClear() {
  clearInput()
}

function complete(channel: 'card' | 'scan' | 'manual', docNo: string) {
  session.setIdentity(docType.value, docNo, channel)
  feedback.success('身份核验成功')
  const redirect = typeof route.query.redirect === 'string'
    ? route.query.redirect
    : ''
  if (redirect && redirect.startsWith('/')) {
    router.replace(redirect)
  }
  else {
    router.replace(target.value === 'invoice'
      ? '/invoices'
      : '/business')
  }
}

async function submit() {
  errorMsg.value = ''
  if (docType.value === 'idcard') {
    const err = validateIdCard(raw.value)
    if (err) {
      errorMsg.value = err
      return
    }
  }
  else if (!/^[\w-]{4,32}$/.test(raw.value)) {
    errorMsg.value = '其他证件号码支持字母、数字、- 和 _，长度 4–32 位'
    return
  }

  submitting.value = true
  try {
    await identityApi.verify(docType.value, raw.value)
    complete('manual', raw.value)
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
  }
  finally {
    submitting.value = false
  }
}

function handleDevice(channel: 'card' | 'scan', result: DemoDeviceCase, immediate = false) {
  const state = channel === 'card'
    ? card
    : scan
  window.clearTimeout(channel === 'card'
    ? cardTimer
    : undefined)
  if (result === 'unavailable') {
    state.state = 'unavailable'
    state.message = channel === 'card'
      ? '读卡设备未连接，请使用扫码或手工输入'
      : '扫码设备未连接，请使用读卡或手工输入'
    return
  }
  state.state = 'reading'
  state.message = '正在读取，请保持证件不动…'
  cardTimer = window.setTimeout(() => {
    if (result === 'fail') {
      state.state = 'failed'
      state.message = '读取失败，请重新放置证件或改用手工输入'
      return
    }
    state.state = 'success'
    state.message = '读取成功，正在查询关联业务…'
    cardTimer = window.setTimeout(() => {
      if (channel === 'card')
        complete('card', SAMPLE_ID)
      else
        complete('scan', SAMPLE_ID)
    }, immediate ? 200 : 520)
  }, immediate ? 260 : 900)
}

watch(() => simState.event, (event) => {
  if (!event)
    return
  handleDevice(event.channel, event.result, true)
})

onMounted(() => {
  if (demo.card === 'unavailable')
    handleDevice('card', 'unavailable')
  if (demo.scan === 'unavailable')
    handleDevice('scan', 'unavailable')

  if (demo.autoCard && demo.card !== 'unavailable') {
    autoTimer = window.setTimeout(() => {
      if (!hasTyped.value && !submitting.value)
        handleDevice('card', demo.card)
    }, 9000)
  }
})

onUnmounted(() => {
  window.clearTimeout(cardTimer)
  window.clearTimeout(autoTimer)
  // 离开识别流程即清除已输入的证件号码
  raw.value = ''
})
</script>

<template>
  <div class="verify-page">
    <PageHead
      kicker="01 / 身份核验"
      title="身份识别"
      subtitle="核验仅用于查询本人的关联业务，无需登录。"
    >
      <template #right>
        <StepTrail :steps="steps" :current="0" />
      </template>
    </PageHead>

    <section class="devices">
      <article class="device" :data-state="card.state">
        <header class="device-head">
          <span class="device-icon">
            <span class="i-lucide:credit-card text-[26px]" />
          </span>
          <div class="device-title">
            <h3>身份证读卡</h3>
            <p>自动感应，无需点击</p>
          </div>
          <span class="device-state">
            <i class="state-dot" />
            {{ stateLabel[card.state] }}
          </span>
        </header>

        <div class="device-visual">
          <div class="id-card">
            <span class="id-chip" />
            <span class="id-line is-long" />
            <span class="id-line" />
            <span class="id-photo" />
            <span v-if="card.state === 'listening' || card.state === 'reading'" class="id-beam" />
          </div>
        </div>

        <p class="device-msg" :class="`is-${card.state}`">
          {{ card.message }}
        </p>
      </article>

      <article class="device" :data-state="scan.state">
        <header class="device-head">
          <span class="device-icon">
            <span class="i-lucide:scan-line text-[26px]" />
          </span>
          <div class="device-title">
            <h3>扫码识别</h3>
            <p>对准扫码口，自动识别</p>
          </div>
          <span class="device-state">
            <i class="state-dot" />
            {{ stateLabel[scan.state] }}
          </span>
        </header>

        <div class="device-visual">
          <div class="qr-card">
            <span class="qr-grid">
              <i v-for="n in 16" :key="n" :class="`q${n}`" />
            </span>
            <span v-if="scan.state === 'listening' || scan.state === 'reading'" class="qr-beam" />
          </div>
        </div>

        <p class="device-msg" :class="`is-${scan.state}`">
          {{ scan.message }}
        </p>
      </article>
    </section>

    <section class="manual">
      <header class="manual-head">
        <div>
          <h2 class="manual-title">
            手动输入证件号码
          </h2>
          <p class="manual-sub">
            键盘位于页面下方，输入不会中断读卡与扫码监听
          </p>
        </div>
        <ToggleGroupRoot
          type="single"
          :model-value="docType"
          class="doc-switch"
          @update:model-value="(v: any) => v && switchDocType(v)"
        >
          <ToggleGroupItem value="idcard" class="doc-option">
            居民身份证
          </ToggleGroupItem>
          <ToggleGroupItem value="other" class="doc-option">
            其他证件
          </ToggleGroupItem>
        </ToggleGroupRoot>
      </header>

      <div class="input-box" :class="{ 'is-error': !!errorMsg, 'is-filled': !!raw }">
        <div class="input-value" :class="{ 'is-placeholder': !raw }">
          <template v-if="raw">
            <span class="tnum">{{ displayValue }}</span>
            <span class="caret" />
          </template>
          <template v-else>
            <span class="placeholder">
              {{ docType === 'idcard' ? '请输入 18 位身份证号码' : '请输入其他证件号码' }}
            </span>
            <span class="caret is-idle" />
          </template>
        </div>
        <span class="input-counter tnum">{{ counter }}</span>
      </div>

      <p class="error-line" :class="{ 'is-visible': !!errorMsg }">
        {{ errorMsg || '占位' }}
      </p>

      <div class="input-tips">
        <div class="tip">
          <span class="i-lucide:credit-card text-[20px]" />
          <div>
            <strong>居民身份证</strong>
            <span>18 位，末位可为 X</span>
          </div>
        </div>
        <div class="tip">
          <span class="i-lucide:file-badge text-[20px]" />
          <div>
            <strong>其他证件</strong>
            <span>不限长度，支持字母数字符号</span>
          </div>
        </div>
        <div class="tip">
          <span class="i-lucide:scan-face text-[20px]" />
          <div>
            <strong>自动识别</strong>
            <span>读卡或扫码成功即刻进入查询</span>
          </div>
        </div>
      </div>

      <div class="privacy-divider">
        <span class="divider-line" />
        <span class="i-lucide:shield-check text-[18px]" />
        <span>证件号码仅用于本次查询，退出功能后立即清除</span>
        <span class="divider-line" />
      </div>

      <div class="kbd-zone">
        <VirtualKeyboard
          :mode="docType === 'idcard' ? 'digit' : 'general'"
          :allow-x="docType === 'idcard'"
          @key="onKey"
          @backspace="onBackspace"
          @clear="onClear"
        />
        <TButton block size="lg" :disabled="!canSubmit" :loading="submitting" class="confirm-btn" @click="submit">
          确认
        </TButton>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.verify-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
  height: 100%;
  padding: 30px 40px 34px;
}

.devices {
  display: grid;
  flex: none;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.device {
  display: flex;
  flex-direction: column;
  height: 340px;
  padding: 24px 26px 20px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
  transition: border-color 0.2s ease, background 0.2s ease;
}

.device-head {
  display: flex;
  gap: 14px;
  align-items: center;
}

.device-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 6px;
}

.device-title {
  flex: 1;
  min-width: 0;

  h3 {
    font-size: 27px;
    font-weight: 600;
    line-height: 1.3;
    color: var(--t-ink);
  }

  p {
    margin-top: 2px;
    font-size: 17px;
    color: var(--t-muted);
  }
}

.device-state {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  height: 30px;
  padding: 0 10px;
  font-size: 16px;
  color: var(--t-muted);
  background: var(--t-surface-2);
  border-radius: 999px;
}

.state-dot {
  width: 7px;
  height: 7px;
  background: currentColor;
  border-radius: 50%;
}

[data-state='listening'] .device-state {
  color: var(--t-brand);
  background: var(--t-brand-soft);

  .state-dot {
    animation: pulse 1.8s ease-in-out infinite;
  }
}

[data-state='reading'] .device-state {
  color: var(--t-warn);
  background: color-mix(in srgb, var(--t-warn) 12%, transparent);
}

[data-state='success'] .device-state {
  color: var(--t-success);
  background: var(--t-success-soft);
}

[data-state='failed'] .device-state {
  color: var(--t-danger);
  background: var(--t-danger-soft);
}

[data-state='unavailable'] .device-state {
  color: var(--t-muted);
  background: var(--t-surface-2);
}

.device-visual {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
}

.id-card {
  position: relative;
  width: 232px;
  height: 138px;
  overflow: hidden;
  background: linear-gradient(145deg, #eef3f7 0%, #dfe8ef 100%);
  border: 1px solid #cfdae3;
  border-radius: 8px;
}

.id-chip {
  position: absolute;
  top: 18px;
  left: 18px;
  width: 30px;
  height: 22px;
  background: linear-gradient(140deg, #cbb277, #b08d4f);
  border-radius: 3px;
}

.id-line {
  position: absolute;
  left: 18px;
  width: 86px;
  height: 6px;
  background: rgba(12, 33, 55, 0.12);
  border-radius: 3px;

  &.is-long {
    top: 58px;
    width: 120px;
  }

  &:last-of-type {
    top: 74px;
    width: 96px;
  }
}

.id-photo {
  position: absolute;
  right: 18px;
  bottom: 18px;
  width: 52px;
  height: 62px;
  background: rgba(12, 33, 55, 0.08);
  border-radius: 2px;
}

.id-beam {
  position: absolute;
  right: 0;
  left: 0;
  height: 42px;
  background: linear-gradient(180deg, transparent, rgba(23, 117, 107, 0.22), transparent);
  animation: beam 2.2s ease-in-out infinite;
}

.qr-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 138px;
  height: 138px;
  overflow: hidden;
  background: #f1f5f8;
  border: 1px solid #cfdae3;
  border-radius: 8px;
}

.qr-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  width: 96px;
  height: 96px;

  i {
    background: rgba(12, 33, 55, 0.55);
    border-radius: 1px;
  }

  .q1,
  .q4,
  .q13,
  .q16 {
    background: rgba(12, 33, 55, 0.85);
  }

  .q6,
  .q7,
  .q10,
  .q11 {
    background: transparent;
  }
}

.qr-beam {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 3px;
  background: #c25b4d;
  box-shadow: 0 0 12px rgba(194, 91, 77, 0.6);
  animation: beam 2.4s ease-in-out infinite;
}

.device-msg {
  padding-top: 12px;
  font-size: 18px;
  line-height: 1.4;
  color: var(--t-muted);
  border-top: 1px solid var(--t-line);

  &.is-success {
    color: var(--t-success);
  }

  &.is-failed,
  &.is-unavailable {
    color: var(--t-danger);
  }

  &.is-unavailable {
    color: var(--t-muted);
  }
}

.manual {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 26px 30px 22px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.manual-head {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  justify-content: space-between;
}

.manual-title {
  font-size: 27px;
  font-weight: 600;
  color: var(--t-ink);
}

.manual-sub {
  margin-top: 4px;
  font-size: 18px;
  color: var(--t-muted);
}

.doc-switch {
  display: flex;
  padding: 4px;
  background: var(--t-surface-2);
  border: 1px solid var(--t-line);
  border-radius: 8px;
}

.doc-option {
  height: 56px;
  padding: 0 20px;
  font-size: 20px;
  color: var(--t-ink-2);
  border-radius: 6px;

  &[data-state='on'] {
    color: var(--t-ink);
    background: var(--t-surface);
    box-shadow: 0 1px 4px rgba(12, 33, 55, 0.1);
  }
}

.input-box {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 108px;
  padding: 0 24px;
  margin-top: 18px;
  background: var(--t-surface-2);
  border: 1.5px solid var(--t-line);
  border-radius: var(--t-radius);
  transition: border-color 0.18s ease, background 0.18s ease;

  &.is-filled {
    background: var(--t-surface);
    border-color: color-mix(in srgb, var(--t-brand) 45%, var(--t-line));
  }

  &.is-error {
    border-color: var(--t-danger);
    background: var(--t-danger-soft);
  }
}

.input-value {
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 38px;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: var(--t-ink);
}

.placeholder {
  font-size: 26px;
  font-weight: 400;
  letter-spacing: 0.02em;
  color: var(--t-muted);
}

.caret {
  width: 2px;
  height: 40px;
  background: var(--t-brand);
  animation: caret 1.1s step-end infinite;
}

.input-counter {
  flex: none;
  font-size: 20px;
  color: var(--t-muted);
}

.error-line {
  height: 30px;
  padding-top: 4px;
  font-size: 18px;
  color: var(--t-danger);
  visibility: hidden;

  &.is-visible {
    visibility: visible;
  }
}

.input-tips {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 14px;
}

.tip {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 16px;
  color: var(--t-brand);
  background: var(--t-surface-2);
  border-radius: 6px;

  div {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  strong {
    font-size: 18px;
    font-weight: 600;
    color: var(--t-ink-2);
  }

  span {
    margin-top: 1px;
    overflow: hidden;
    font-size: 15px;
    color: var(--t-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.privacy-divider {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
  margin-top: auto;
  padding-top: 16px;
  font-size: 17px;
  color: var(--t-muted);
}

.divider-line {
  width: 72px;
  height: 1px;
  background: var(--t-line);
}

.kbd-zone {
  padding-top: 12px;
}

.confirm-btn {
  margin-top: 14px;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.35;
    transform: scale(0.9);
  }

  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

@keyframes beam {
  0%,
  100% {
    top: 12%;
    opacity: 0;
  }

  20% {
    opacity: 1;
  }

  80% {
    opacity: 1;
  }

  90% {
    top: 82%;
    opacity: 0;
  }
}

@keyframes caret {
  50% {
    opacity: 0;
  }
}
</style>
