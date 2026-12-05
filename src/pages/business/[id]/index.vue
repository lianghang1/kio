<script setup lang="ts">
import type { BusinessDetail } from '@/services/types'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageHead from '@/components/PageHead.vue'
import StateBlock from '@/components/StateBlock.vue'
import StepTrail from '@/components/StepTrail.vue'
import { apiErrorMessage, businessApi } from '@/services/api'
import { useSessionStore } from '@/stores/session'
import TButton from '@/ui/TButton.vue'
import { money, pad2 } from '@/utils/format'
import { routeParam } from '@/utils/route'

definePage({
  meta: {
    title: '业务详情',
    kicker: '03 / 业务详情',
    back: 'both',
    requiresIdentity: true,
    identityTarget: 'business',
    parent: '/business',
  },
})

const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const detail = ref<BusinessDetail | null>(null)
const state = ref<'loading' | 'success' | 'error'>('loading')
const errorMsg = ref('')

const id = computed(() => routeParam(route, 'id'))

async function load() {
  state.value = 'loading'
  errorMsg.value = ''
  try {
    const data = await businessApi.detail(id.value)
    detail.value = data
    session.activeBusiness = data
    state.value = 'success'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

const items = computed(() => detail.value?.items ?? [])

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
  <div class="detail-page">
    <PageHead
      kicker="03 / 业务详情"
      title="业务详情"
      subtitle="请核对逝者信息与本次服务项目，确认无误后进入缴费信息确认。"
    >
      <template #right>
        <StepTrail :steps="['身份识别', '查询业务', '核对缴费']" :current="1" />
      </template>
    </PageHead>

    <template v-if="state === 'success' && detail">
      <section class="summary">
        <div class="summary-group">
          <h2 class="group-title">
            逝者信息
          </h2>
          <dl class="fields">
            <div class="field">
              <dt>姓名</dt>
              <dd class="is-strong">
                {{ detail.deceased.name }}
              </dd>
            </div>
            <div class="field">
              <dt>性别 / 年龄</dt>
              <dd>{{ detail.deceased.gender }} · {{ detail.deceased.age }} 岁</dd>
            </div>
            <div class="field">
              <dt>证件号码</dt>
              <dd class="tnum is-id">
                {{ detail.deceased.idNoMasked }}
              </dd>
            </div>
            <div class="field">
              <dt>安放位置</dt>
              <dd>{{ detail.deceased.room }}</dd>
            </div>
          </dl>
        </div>

        <div class="summary-divider" />

        <div class="summary-group">
          <h2 class="group-title">
            业务信息
          </h2>
          <dl class="fields">
            <div class="field">
              <dt>业务名称</dt>
              <dd class="is-strong">
                {{ detail.name }}
              </dd>
            </div>
            <div class="field">
              <dt>业务单号</dt>
              <dd class="tnum">
                {{ detail.no }}
              </dd>
            </div>
            <div class="field">
              <dt>办理人</dt>
              <dd>{{ detail.applicant.name }} · {{ detail.applicant.relation }}</dd>
            </div>
            <div class="field">
              <dt>业务时间</dt>
              <dd class="tnum">
                {{ detail.date }}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section class="items-panel">
        <header class="items-head">
          <h2 class="items-title">
            本次服务项目
            <span class="items-count">共 {{ items.length }} 项</span>
          </h2>
          <span class="items-note">完整收费明细在缴费信息确认页核对</span>
        </header>

        <div class="items-scroll scroll-area">
          <div class="items-grid">
            <div
              v-for="(item, index) in items"
              :key="item.id + index"
              class="item-row"
            >
              <span class="item-index tnum">{{ pad2(index + 1) }}</span>
              <span class="item-name">{{ item.name }}</span>
              <span class="item-qty tnum">×{{ item.qty }}</span>
              <span class="item-amount tnum">{{ money(item.amount) }}</span>
            </div>
          </div>
        </div>
        <footer class="items-foot">
          <span class="foot-tip">
            <span class="i-lucide:info text-[15px]" />
            以上为本次业务全部服务项目，减免依据与单价将在缴费信息确认页逐项列出。
          </span>
          <span class="foot-count tnum">共 {{ items.length }} 项</span>
        </footer>
      </section>

      <footer class="action-bar">
        <div class="amount-block">
          <span class="amount-label">本次应缴</span>
          <span class="amount-value tnum">
            <i>¥</i>{{ money(detail.payable) }}
          </span>
          <span v-if="detail.reductionTotal > 0" class="amount-reduce">
            已减免 ¥{{ money(detail.reductionTotal) }}
          </span>
        </div>
        <TButton size="lg" class="pay-btn" @click="router.push(`/business/${detail.id}/pay`)">
          缴费信息确认
          <span class="i-lucide:arrow-right text-[24px]" />
        </TButton>
      </footer>
    </template>

    <section v-else-if="state === 'loading'" class="loading-panel">
      <div class="sk-block" />
      <div class="sk-block is-tall" />
    </section>

    <section v-else class="error-panel">
      <StateBlock
        icon="i-lucide:file-warning"
        tone="danger"
        title="业务详情加载失败"
        :description="errorMsg || '该业务信息可能已变更，请返回重新查询。'"
      >
        <TButton variant="ghost" @click="router.push('/business')">
          返回业务列表
        </TButton>
        <TButton @click="load">
          重新加载
        </TButton>
      </StateBlock>
    </section>
  </div>
</template>

<style scoped lang="scss">
.detail-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 30px 40px 34px;
}

.summary {
  display: grid;
  flex: none;
  grid-template-columns: 1fr 1px 1fr;
  gap: 34px;
  padding: 26px 30px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.summary-divider {
  background: var(--t-line);
}

.group-title {
  margin-bottom: 16px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--t-muted);
}

.fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 20px;
  margin: 0;
}

.field {
  min-width: 0;

  dt {
    font-size: 17px;
    letter-spacing: 0.04em;
    color: var(--t-muted);
  }

  dd {
    margin: 3px 0 0;
    overflow: hidden;
    font-size: 21px;
    color: var(--t-ink-2);
    text-overflow: ellipsis;
    white-space: nowrap;

    &.is-strong {
      font-size: 23px;
      font-weight: 600;
      color: var(--t-ink);
    }

    &.is-id {
      font-size: 19px;
      letter-spacing: 0.04em;
    }
  }
}

.items-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  margin-top: 18px;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.items-head {
  display: flex;
  flex: none;
  align-items: baseline;
  justify-content: space-between;
  padding: 20px 28px;
  border-bottom: 1px solid var(--t-line);
}

.items-title {
  font-size: 25px;
  font-weight: 600;
  color: var(--t-ink);
}

.items-count {
  margin-left: 12px;
  font-size: 18px;
  font-weight: 400;
  letter-spacing: 0.04em;
  color: var(--t-muted);
}

.items-note {
  font-size: 17px;
  color: var(--t-muted);
}

.items-scroll {
  flex: 1;
  padding: 4px 28px 16px;

}

.items-foot {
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

.items-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 32px;
}

.item-row {
  display: grid;
  grid-template-columns: 40px 1fr 56px 90px;
  gap: 10px;
  align-items: center;
  height: 62px;
  border-bottom: 1px solid color-mix(in srgb, var(--t-line) 60%, transparent);
}

.item-index {
  font-size: 16px;
  color: var(--t-muted);
}

.item-name {
  overflow: hidden;
  font-size: 20px;
  color: var(--t-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-qty {
  font-size: 19px;
  color: var(--t-muted);
  text-align: right;
}

.item-amount {
  font-size: 20px;
  color: var(--t-ink);
  text-align: right;
}

.action-bar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 128px;
  padding: 0 32px;
  margin-top: 18px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.amount-block {
  display: flex;
  gap: 14px;
  align-items: baseline;
}

.amount-label {
  font-size: 19px;
  color: var(--t-muted);
}

.amount-value {
  font-size: 44px;
  font-weight: 600;
  color: var(--t-ink);

  i {
    margin-right: 6px;
    font-size: 26px;
    font-style: normal;
    font-weight: 500;
    color: var(--t-muted);
  }
}

.amount-reduce {
  font-size: 18px;
  color: var(--t-accent);
}

.pay-btn {
  min-width: 320px;
}

.loading-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 18px;
}

.sk-block {
  height: 230px;
  background: linear-gradient(90deg, #f5f8fa 0%, #e6edf3 50%, #f5f8fa 100%);
  background-size: 200% 100%;
  border-radius: var(--t-radius);
  animation: shimmer 1.4s ease-in-out infinite;

  &.is-tall {
    flex: 1;
  }
}

.error-panel {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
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
