<script setup lang="ts">
import type { Invoice } from '@/services/types'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import InvoicePaper from '@/components/InvoicePaper.vue'
import PageHead from '@/components/PageHead.vue'
import StateBlock from '@/components/StateBlock.vue'
import { apiErrorMessage, invoiceApi, invoicePrintApi } from '@/services/api'
import TButton from '@/ui/TButton.vue'
import { dateTime, money } from '@/utils/format'
import { routeParam } from '@/utils/route'

definePage({
  meta: {
    title: '电子发票详情',
    kicker: '03 / 电子发票',
    back: 'both',
    requiresIdentity: true,
    identityTarget: 'invoice',
    parent: '/invoices',
  },
})

type PrintState = 'idle' | 'printing' | 'success' | 'failed'

const route = useRoute()
const router = useRouter()

const invoice = ref<Invoice | null>(null)
const state = ref<'loading' | 'success' | 'error'>('loading')
const errorMsg = ref('')
const printState = ref<PrintState>('idle')
const printMsg = ref('')
const printedAt = ref(0)

const id = computed(() => routeParam(route, 'id'))

async function load() {
  state.value = 'loading'
  try {
    invoice.value = await invoiceApi.detail(id.value)
    state.value = 'success'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

async function print() {
  if (!invoice.value || printState.value === 'printing')
    return
  printState.value = 'printing'
  printMsg.value = ''
  try {
    const res = await invoicePrintApi.print(invoice.value.id)
    if (res.ok) {
      printState.value = 'success'
      printedAt.value = res.printedAt
    }
    else {
      printState.value = 'failed'
      printMsg.value = res.message || '打印机未就绪，请稍后重试'
    }
  }
  catch {
    printState.value = 'failed'
    printMsg.value = '打印服务暂时不可用，请稍后重试'
  }
}

onMounted(load)
</script>

<template>
  <div class="invoice-detail">
    <PageHead
      kicker="03 / 电子发票"
      title="电子发票详情"
      :subtitle="invoice ? `发票号码 ${invoice.no} · 按原始版式展示，打印内容与票面一致` : '正在加载发票原始版式…'"
      compact
    >
      <template #right>
        <TButton variant="ghost" @click="router.push('/invoices')">
          返回发票列表
        </TButton>
      </template>
    </PageHead>

    <div v-if="state === 'success' && invoice" class="detail-body">
      <section class="paper-zone scroll-area">
        <div class="paper-shadow">
          <InvoicePaper :invoice="invoice" />
        </div>
        <p class="paper-note">
          <span class="i-lucide:info text-[15px]" />
          以上为电子发票原始版式，屏幕显示与打印票面一致，可重复打印。
        </p>
      </section>

      <aside class="side">
        <div class="side-block">
          <span class="side-label">发票摘要</span>
          <dl class="side-list">
            <div class="side-row">
              <dt>发票类型</dt>
              <dd>{{ invoice.type }}</dd>
            </div>
            <div class="side-row">
              <dt>开票日期</dt>
              <dd class="tnum">
                {{ invoice.date }}
              </dd>
            </div>
            <div class="side-row">
              <dt>价税合计</dt>
              <dd class="tnum is-strong">
                ¥{{ money(invoice.total) }}
              </dd>
            </div>
            <div class="side-row">
              <dt>购买方</dt>
              <dd class="is-ellipsis">
                {{ invoice.buyer.name }}
              </dd>
            </div>
          </dl>
        </div>

        <div class="side-block">
          <span class="side-label">打印</span>
          <div class="print-status" :data-state="printState">
            <span class="print-icon">
              <span v-if="printState === 'printing'" class="spinner" />
              <span v-else-if="printState === 'success'" class="i-lucide:check text-[18px]" />
              <span v-else-if="printState === 'failed'" class="i-lucide:triangle-alert text-[18px]" />
              <span v-else class="i-lucide:printer text-[18px]" />
            </span>
            <div>
              <p class="print-title">
                {{ printState === 'printing' ? '正在打印…' : printState === 'success' ? '打印完成' : printState === 'failed' ? '打印未完成' : '待打印' }}
              </p>
              <p class="print-desc">
                <template v-if="printState === 'success'">
                  {{ dateTime(printedAt) }}
                </template>
                <template v-else-if="printState === 'failed'">
                  {{ printMsg }}
                </template>
                <template v-else>
                  按电子发票原始版式输出，不重新排版
                </template>
              </p>
            </div>
          </div>
          <TButton block size="lg" :loading="printState === 'printing'" @click="print">
            {{ printState === 'failed' ? '重新打印' : printState === 'success' ? '再打印一份' : '打印发票' }}
          </TButton>
        </div>

        <p class="side-note">
          电子发票与纸质发票具有同等法律效力，可重复打印。
        </p>
      </aside>
    </div>

    <div v-else-if="state === 'loading'" class="loading-panel">
      <div class="sk-paper" />
    </div>

    <div v-else class="error-panel">
      <StateBlock
        icon="i-lucide:file-x"
        tone="danger"
        title="发票加载失败"
        :description="errorMsg || '该发票可能尚未同步，请稍后重新查询。'"
      >
        <TButton variant="ghost" @click="router.push('/invoices')">
          返回发票列表
        </TButton>
        <TButton @click="load">
          重新加载
        </TButton>
      </StateBlock>
    </div>
  </div>
</template>

<style scoped lang="scss">
.invoice-detail {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 24px 24px 26px;
}

.detail-body {
  display: flex;
  flex: 1;
  gap: 18px;
  min-height: 0;
}

.paper-zone {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 20px 18px;
  overflow-y: auto;
  background: #e9eef2;
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.paper-shadow {
  flex: none;
  box-shadow: 0 4px 22px rgba(12, 33, 55, 0.16);
}

.paper-note {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 18px;
  font-size: 15px;
  color: var(--t-muted);
}

.side {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 18px;
  width: 250px;
}

.side-block {
  padding: 18px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.side-label {
  display: block;
  margin-bottom: 12px;
  font-size: 15px;
  letter-spacing: 0.14em;
  color: var(--t-muted);
}

.side-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
}

.side-row {
  display: flex;
  gap: 10px;
  align-items: baseline;
  justify-content: space-between;

  dt {
    flex: none;
    font-size: 15px;
    color: var(--t-muted);
  }

  dd {
    margin: 0;
    overflow: hidden;
    font-size: 17px;
    color: var(--t-ink-2);
    text-align: right;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .is-strong {
    font-size: 20px;
    font-weight: 600;
    color: var(--t-ink);
  }

  .is-ellipsis {
    max-width: 150px;
  }
}

.print-status {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px;
  margin-bottom: 12px;
  background: var(--t-surface-2);
  border: 1px solid var(--t-line);
  border-radius: 6px;

  &[data-state='success'] {
    background: var(--t-success-soft);
    border-color: color-mix(in srgb, var(--t-success) 24%, transparent);
  }

  &[data-state='failed'] {
    background: var(--t-danger-soft);
    border-color: color-mix(in srgb, var(--t-danger) 24%, transparent);
  }
}

.print-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  color: var(--t-brand);
}

[data-state='success'] .print-icon {
  color: var(--t-success);
}

[data-state='failed'] .print-icon {
  color: var(--t-danger);
}

.print-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--t-ink);
}

.print-desc {
  margin-top: 2px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--t-muted);
}

.side-note {
  font-size: 15px;
  line-height: 1.6;
  color: var(--t-muted);
}

.loading-panel {
  display: flex;
  flex: 1;
  padding: 22px;
  background: #e9eef2;
  border-radius: var(--t-radius);
}

.sk-paper {
  width: 720px;
  height: 620px;
  margin: 0 auto;
  background: linear-gradient(90deg, #f8fafb 0%, #e6edf2 50%, #f8fafb 100%);
  background-size: 200% 100%;
  border-radius: 2px;
  animation: shimmer 1.4s ease-in-out infinite;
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

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--t-brand);
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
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
