<script setup lang="ts">
import type { BusinessSummary } from '@/services/types'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageHead from '@/components/PageHead.vue'
import StateBlock from '@/components/StateBlock.vue'
import StepTrail from '@/components/StepTrail.vue'
import { apiErrorMessage, businessApi } from '@/services/api'
import { useSessionStore } from '@/stores/session'
import TButton from '@/ui/TButton.vue'
import { timeOnly } from '@/utils/format'

definePage({
  meta: {
    title: '业务查询',
    kicker: '02 / 业务查询',
    back: 'both',
    requiresIdentity: true,
    identityTarget: 'business',
    parent: '/',
  },
})

const router = useRouter()
const session = useSessionStore()

const DOC_LABEL: Record<string, string> = { idcard: '居民身份证', other: '其他证件' }
const CHANNEL_TEXT: Record<string, string> = { card: '读卡识别', scan: '扫码识别', manual: '手工输入' }

const identity = computed(() => session.identity)
const list = ref<BusinessSummary[]>([])
const state = ref<'loading' | 'success' | 'empty' | 'error'>('loading')
const errorMsg = ref('')

async function load() {
  state.value = 'loading'
  errorMsg.value = ''
  try {
    const res = await businessApi.list(session.identity?.docNo)
    session.businesses = res
    if (res.length === 0) {
      state.value = 'empty'
      return
    }
    if (res.length === 1) {
      await router.replace(`/business/${res[0].id}`)
      return
    }
    list.value = res
    state.value = 'success'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

function open(item: BusinessSummary) {
  router.push(`/business/${item.id}`)
}

function reVerify() {
  session.clearIdentity()
  router.replace('/verify?target=business')
}

onMounted(load)
</script>

<template>
  <div class="list-page">
    <PageHead
      kicker="02 / 业务查询"
      title="选择待办理业务"
      :subtitle="state === 'success'
        ? '请选择本次要办理的业务，系统将展示完整费用明细。'
        : '正在查询该证件名下的关联业务…'"
    >
      <template #right>
        <StepTrail :steps="['身份识别', '查询业务', '核对缴费']" :current="1" />
      </template>
    </PageHead>

    <section class="id-strip">
      <span class="id-chip">
        <span class="i-lucide:badge-check text-[18px]" />
        身份已核验
      </span>
      <div class="id-cells">
        <div class="id-row">
          <span class="id-label">证件类型</span>
          <span class="id-value">{{ DOC_LABEL[identity?.docType ?? 'idcard'] }}</span>
        </div>
        <div class="id-row">
          <span class="id-label">证件号码</span>
          <span class="id-value tnum">{{ session.maskedDocNo }}</span>
        </div>
        <div class="id-row">
          <span class="id-label">识别方式</span>
          <span class="id-value">{{ CHANNEL_TEXT[identity?.channel ?? 'card'] }}</span>
        </div>
        <div class="id-row">
          <span class="id-label">识别时间</span>
          <span class="id-value tnum">{{ identity ? timeOnly(identity.verifiedAt) : '—' }}</span>
        </div>
      </div>
      <TButton variant="ghost" class="id-swap" @click="reVerify">
        更换证件
      </TButton>
    </section>

    <section class="result-panel">
      <template v-if="state === 'loading'">
        <div class="skeleton-head" />
        <div v-for="n in 3" :key="n" class="skeleton-row">
          <span class="sk-title" />
          <span class="sk-meta" />
        </div>
      </template>

      <template v-else-if="state === 'success'">
        <header class="result-head">
          <span class="result-count">
            查询到 <strong class="tnum">{{ list.length }}</strong> 项关联业务
          </span>
          <span class="result-hint">请选择本次办理的业务，系统将展示完整费用明细</span>
        </header>

        <ul class="biz-list">
          <li v-for="(item, index) in list" :key="item.id">
            <button type="button" class="biz-row" @click="open(item)">
              <span class="biz-index tnum">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="biz-main">
                <span class="biz-name">{{ item.name }}</span>
                <span class="biz-no tnum">业务单号 {{ item.no }}</span>
              </span>
              <span class="biz-field">
                <span class="field-label">办理对象</span>
                <span class="field-value">{{ item.subject }}</span>
              </span>
              <span class="biz-field">
                <span class="field-label">业务时间</span>
                <span class="field-value tnum">{{ item.date }}</span>
              </span>
              <span class="biz-arrow">
                <span class="i-lucide:chevron-right text-[24px]" />
              </span>
            </button>
          </li>
        </ul>

        <footer class="list-foot">
          <span class="foot-tip">
            <span class="i-lucide:info text-[15px]" />
            以上为该证件名下全部待办理业务；如非本人业务，请更换证件重新识别。
          </span>
          <span class="foot-count tnum">共 {{ list.length }} 项</span>
        </footer>
      </template>

      <StateBlock
        v-else-if="state === 'empty'"
        icon="i-lucide:search-x"
        title="未查询到相关业务"
        description="该证件名下暂无待办理的殡葬业务。如需帮助，请前往服务台由工作人员协助查询。"
      >
        <TButton variant="ghost" @click="reVerify">
          重新核验
        </TButton>
        <TButton variant="dark" @click="router.push('/')">
          返回首页
        </TButton>
      </StateBlock>

      <StateBlock
        v-else
        icon="i-lucide:cloud-off"
        tone="danger"
        title="业务查询未成功"
        :description="errorMsg || '查询服务暂时不可用，请稍后重试，或前往服务台协助查询。'"
      >
        <TButton variant="ghost" @click="router.push('/')">
          返回首页
        </TButton>
        <TButton @click="load">
          重新查询
        </TButton>
      </StateBlock>
    </section>
  </div>
</template>

<style scoped lang="scss">
.list-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 30px 40px 34px;
}

.id-strip {
  display: flex;
  flex: none;
  gap: 26px;
  align-items: center;
  padding: 18px 26px;
  margin-bottom: 16px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.id-chip {
  display: inline-flex;
  flex: none;
  gap: 8px;
  align-items: center;
  height: 40px;
  padding: 0 14px;
  font-size: 16px;
  color: var(--t-success);
  background: var(--t-success-soft);
  border-radius: 20px;
}

.id-cells {
  display: grid;
  flex: 1;
  grid-template-columns: 1fr 1.5fr 1fr 0.8fr;
  gap: 18px;
}

.id-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.id-label {
  font-size: 15px;
  letter-spacing: 0.06em;
  color: var(--t-muted);
}

.id-value {
  overflow: hidden;
  font-size: 20px;
  color: var(--t-ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.id-swap {
  flex: none;
}

.result-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.result-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 24px 28px;
  background: var(--t-surface-2);
  border-bottom: 1px solid var(--t-line);
}

.result-count {
  font-size: 22px;
  color: var(--t-ink-2);

  strong {
    margin: 0 4px;
    font-size: 28px;
    color: var(--t-brand);
  }
}

.result-hint {
  font-size: 18px;
  color: var(--t-muted);
}

.biz-list {
  display: grid;
  flex: 1;
  grid-auto-rows: minmax(132px, 180px);
  align-content: start;
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.biz-list > li {
  display: grid;
}

.list-foot {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  padding: 14px 28px;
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

.biz-list li + li {
  border-top: 1px solid var(--t-line);
}

.biz-row {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) 190px 210px 44px;
  gap: 16px;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 30px 28px;
  text-align: left;
  transition: background 0.15s ease;

  &:active {
    background: var(--t-brand-soft);
  }
}

.biz-index {
  font-size: 20px;
  color: var(--t-muted);
}

.biz-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.biz-name {
  font-size: 30px;
  font-weight: 600;
  color: var(--t-ink);
}

.biz-no {
  font-size: 18px;
  letter-spacing: 0.02em;
  color: var(--t-muted);
}

.biz-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field-label {
  font-size: 16px;
  letter-spacing: 0.08em;
  color: var(--t-muted);
}

.field-value {
  font-size: 22px;
  color: var(--t-ink-2);
}

.biz-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--t-brand);
  border: 1px solid var(--t-line);
  border-radius: 50%;
}

.skeleton-head {
  height: 68px;
  background: var(--t-surface-2);
  border-bottom: 1px solid var(--t-line);
}

.skeleton-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 34px 28px;
  border-bottom: 1px solid var(--t-line);
}

.sk-title,
.sk-meta {
  height: 24px;
  background: linear-gradient(90deg, var(--t-surface-2) 0%, var(--t-line) 50%, var(--t-surface-2) 100%);
  background-size: 200% 100%;
  border-radius: 4px;
  animation: shimmer 1.4s ease-in-out infinite;
}

.sk-title {
  width: 320px;
  height: 30px;
}

.sk-meta {
  width: 190px;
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
