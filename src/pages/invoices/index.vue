<script setup lang="ts">
import type { Invoice } from '@/services/types'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageHead from '@/components/PageHead.vue'
import StateBlock from '@/components/StateBlock.vue'
import StepTrail from '@/components/StepTrail.vue'
import { apiErrorMessage, invoiceApi } from '@/services/api'
import { useSessionStore } from '@/stores/session'
import TButton from '@/ui/TButton.vue'
import { money } from '@/utils/format'

definePage({
  meta: {
    title: '电子发票',
    kicker: '02 / 电子发票',
    back: 'both',
    requiresIdentity: true,
    identityTarget: 'invoice',
    parent: '/',
  },
})

const router = useRouter()
const session = useSessionStore()

const list = ref<Invoice[]>([])
const state = ref<'loading' | 'success' | 'empty' | 'syncing' | 'error'>('loading')
const errorMsg = ref('')

async function load() {
  state.value = 'loading'
  errorMsg.value = ''
  try {
    const res = await invoiceApi.list(session.identity?.docNo)
    session.invoices = res.list
    session.invoiceSyncing = res.syncing
    session.invoiceLoaded = true
    if (res.list.length === 0) {
      state.value = res.syncing ? 'syncing' : 'empty'
      return
    }
    if (res.list.length === 1) {
      await router.replace(`/invoices/${res.list[0].id}`)
      return
    }
    list.value = res.list
    state.value = 'success'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

onMounted(load)
</script>

<template>
  <div class="invoice-page">
    <PageHead
      kicker="02 / 电子发票"
      title="电子发票"
      :subtitle="state === 'success' ? '按开票时间倒序排列，可查看原始版式并直接打印。' : '正在查询该证件名下的电子发票…'"
    >
      <template #right>
        <StepTrail :steps="['身份识别', '查询发票', '查看或打印']" :current="1" />
      </template>
    </PageHead>

    <section class="panel">
      <template v-if="state === 'loading'">
        <div v-for="n in 3" :key="n" class="sk-row" />
      </template>

      <template v-else-if="state === 'success'">
        <header class="panel-head">
          <span class="head-count">共 <strong class="tnum">{{ list.length }}</strong> 张电子发票</span>
          <span class="head-tip">点击任一张查看原始版式</span>
        </header>
        <ul class="invoice-list">
          <li v-for="item in list" :key="item.id">
            <button type="button" class="invoice-row" @click="router.push(`/invoices/${item.id}`)">
              <span class="invoice-date">
                <strong class="tnum">{{ item.date }}</strong>
                <em>开票日期</em>
              </span>
              <span class="invoice-type">
                <span class="type-badge">{{ item.type }}</span>
                <span class="invoice-no tnum">发票号码 {{ item.no }}</span>
              </span>
              <span class="invoice-amount tnum">
                <i>¥</i>{{ money(item.total) }}
              </span>
              <span class="invoice-arrow">
                <span class="i-lucide:chevron-right text-[24px]" />
              </span>
            </button>
          </li>
        </ul>
      </template>

      <StateBlock
        v-else-if="state === 'syncing'"
        icon="i-lucide:refresh-cw"
        title="发票尚未同步"
        description="发票已开具，但尚未同步到自助终端。通常在开票后 24 小时内可查询，请稍后再试。"
      >
        <TButton variant="ghost" @click="router.push('/')">
          返回首页
        </TButton>
        <TButton @click="load">
          重新查询
        </TButton>
      </StateBlock>

      <StateBlock
        v-else-if="state === 'empty'"
        icon="i-lucide:receipt"
        title="暂无电子发票记录"
        description="该证件名下暂未查询到电子发票。如已开票，请稍后再试或前往服务台咨询。"
      >
        <TButton variant="ghost" @click="router.push('/')">
          返回首页
        </TButton>
        <TButton @click="load">
          重新查询
        </TButton>
      </StateBlock>

      <StateBlock
        v-else
        icon="i-lucide:cloud-off"
        tone="danger"
        title="发票查询未成功"
        :description="errorMsg || '发票服务暂时不可用，请稍后重试。'"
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
.invoice-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 30px 40px 34px;
}

.panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 22px 28px;
  background: var(--t-surface-2);
  border-bottom: 1px solid var(--t-line);
}

.head-count {
  font-size: 21px;
  color: var(--t-ink-2);

  strong {
    margin: 0 4px;
    font-size: 27px;
    color: var(--t-brand);
  }
}

.head-tip {
  font-size: 17px;
  color: var(--t-muted);
}

.invoice-list {
  display: grid;
  flex: 1;
  grid-auto-rows: minmax(140px, 180px);
  align-content: start;
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.invoice-list > li {
  display: grid;
}

.invoice-list li + li {
  border-top: 1px solid var(--t-line);
}

.invoice-row {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr) 200px 44px;
  gap: 24px;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 28px;
  text-align: left;
  transition: background 0.15s ease;

  &:active {
    background: var(--t-brand-soft);
  }
}

.invoice-date {
  display: flex;
  flex-direction: column;

  strong {
    font-size: 27px;
    font-weight: 600;
    color: var(--t-ink);
  }

  em {
    margin-top: 2px;
    font-size: 16px;
    font-style: normal;
    color: var(--t-muted);
  }
}

.invoice-type {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.type-badge {
  align-self: flex-start;
  padding: 3px 10px;
  font-size: 17px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 4px;
}

.invoice-no {
  font-size: 18px;
  color: var(--t-muted);
}

.invoice-amount {
  font-size: 30px;
  font-weight: 600;
  text-align: right;
  color: var(--t-ink);

  i {
    margin-right: 4px;
    font-size: 18px;
    font-style: normal;
    font-weight: 500;
    color: var(--t-muted);
  }
}

.invoice-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--t-brand);
  border: 1px solid var(--t-line);
  border-radius: 50%;
}

.sk-row {
  height: 116px;
  border-bottom: 1px solid var(--t-line);
  background: linear-gradient(90deg, #f7fafc 0%, #e9eff4 50%, #f7fafc 100%);
  background-size: 200% 100%;
  animation: shimmer 1.4s ease-in-out infinite;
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
