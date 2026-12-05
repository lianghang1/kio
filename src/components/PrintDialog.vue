<script setup lang="ts">
import type { PayOrder } from '@/services/types'
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { computed, ref, watch } from 'vue'
import ReceiptPaper from '@/components/ReceiptPaper.vue'
import { printApi } from '@/services/api'
import { tenant } from '@/tenant'
import TButton from '@/ui/TButton.vue'
import { dateTime } from '@/utils/format'

const props = defineProps<{
  order: PayOrder
  template: 'business' | 'mall'
}>()

const emit = defineEmits<{
  printed: []
}>()

const open = defineModel<boolean>({ required: true })

type PrintState = 'idle' | 'printing' | 'success' | 'failed'

const status = ref<PrintState>('idle')
const message = ref('')
const receiptNo = ref('')
const printedAt = ref(0)

const lineCount = computed(() => (props.template === 'business'
  ? (props.order.business?.items.length ?? 0)
  : (props.order.mall?.items.length ?? 0)))
const pageCount = computed(() => Math.max(1, Math.ceil(lineCount.value / 12)))

watch(open, (value) => {
  if (value && status.value !== 'success' && status.value !== 'failed') {
    status.value = 'idle'
    message.value = ''
  }
})

async function print() {
  if (status.value === 'printing')
    return
  status.value = 'printing'
  message.value = ''
  try {
    const result = await printApi.print(props.order.orderNo, props.template)
    if (result.ok) {
      status.value = 'success'
      receiptNo.value = result.receiptNo
      printedAt.value = result.printedAt
      emit('printed')
    }
    else {
      status.value = 'failed'
      message.value = result.message || '打印机未响应，请检查设备后重试'
    }
  }
  catch {
    status.value = 'failed'
    message.value = '打印服务暂时不可用，请稍后重试或前往服务台打印'
  }
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="print-overlay" />
      <DialogContent class="print-panel" @pointerdown.stop>
        <header class="print-head">
          <div>
            <DialogTitle class="print-title">
              打印{{ template === 'business' ? '业务缴费凭证' : '商城订单凭证' }}
            </DialogTitle>
            <p class="print-sub tnum">
              订单 {{ order.orderNo }} · 共 {{ pageCount }} 页（80mm 热敏小票）
            </p>
          </div>
          <DialogClose class="print-close" aria-label="关闭">
            <span class="i-lucide:x text-[24px]" />
          </DialogClose>
        </header>

        <div class="print-body">
          <div class="preview scroll-area">
            <div class="paper-stack">
              <div v-for="page in pageCount" :key="page" class="paper">
                <ReceiptPaper
                  :order="order"
                  :template="template"
                  :page="page"
                  :page-count="pageCount"
                />
              </div>
            </div>
          </div>

          <aside class="side">
            <div class="printer">
              <span class="printer-icon">
                <span class="i-lucide:printer text-[24px]" />
              </span>
              <div>
                <p class="printer-name">
                  前台热敏打印机
                </p>
                <p class="printer-meta">
                  {{ tenant.terminalNo }} · 80mm
                </p>
              </div>
            </div>

            <div class="status-block" :data-state="status">
              <span class="status-icon">
                <span v-if="status === 'printing'" class="spinner" />
                <span v-else-if="status === 'success'" class="i-lucide:check text-[22px]" />
                <span v-else-if="status === 'failed'" class="i-lucide:triangle-alert text-[22px]" />
                <span v-else class="i-lucide:file-text text-[22px]" />
              </span>
              <div>
                <p class="status-title">
                  {{ status === 'printing' ? '正在打印…' : status === 'success' ? '打印完成' : status === 'failed' ? '打印未完成' : '准备打印' }}
                </p>
                <p class="status-desc">
                  <template v-if="status === 'success'">
                    凭证编号 {{ receiptNo }}<br>
                    {{ dateTime(printedAt) }}
                  </template>
                  <template v-else-if="status === 'failed'">
                    {{ message }}<br>
                    支付结果不受影响，可重新打印。
                  </template>
                  <template v-else>
                    请从下方取走凭证，收费项目较多时自动分页。
                  </template>
                </p>
              </div>
            </div>

            <TButton
              block
              size="lg"
              :loading="status === 'printing'"
              :variant="status === 'failed' ? 'primary' : 'primary'"
              @click="print"
            >
              {{ status === 'failed' ? '重新打印' : status === 'success' ? '再打印一份' : '开始打印' }}
            </TButton>

            <p class="side-note">
              打印失败不影响支付结果，可随时在此重新打印。
            </p>
          </aside>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped lang="scss">
.print-overlay {
  position: fixed;
  inset: 0;
  z-index: 92;
  background: rgba(6, 14, 22, 0.52);
  backdrop-filter: blur(3px);
}

.print-panel {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 93;
  display: flex;
  flex-direction: column;
  width: 940px;
  height: 1440px;
  max-height: 86%;
  background: var(--t-surface);
  border-radius: 12px;
  box-shadow: var(--shadow-float);
  transform: translate(-50%, -50%);
}

.print-head {
  display: flex;
  flex: none;
  align-items: flex-start;
  justify-content: space-between;
  padding: 26px 30px 18px;
  border-bottom: 1px solid var(--t-line);
}

.print-title {
  font-size: 30px;
  font-weight: 600;
  color: var(--t-ink);
}

.print-sub {
  margin-top: 6px;
  font-size: 17px;
  color: var(--t-muted);
}

.print-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  color: var(--t-muted);
  border-radius: 6px;

  &:active {
    background: var(--t-surface-2);
  }
}

.print-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.preview {
  flex: 1;
  padding: 22px;
  overflow-y: auto;
  background: #e9eef2;
}

.paper-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
}

.paper {
  box-shadow: 0 2px 10px rgba(12, 33, 55, 0.12);
}

.side {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 16px;
  width: 300px;
  padding: 22px;
  border-left: 1px solid var(--t-line);
}

.printer {
  display: flex;
  gap: 12px;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--t-line);
}

.printer-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 6px;
}

.printer-name {
  font-size: 19px;
  font-weight: 500;
  color: var(--t-ink);
}

.printer-meta {
  margin-top: 2px;
  font-size: 15px;
  color: var(--t-muted);
}

.status-block {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px;
  background: var(--t-surface-2);
  border: 1px solid var(--t-line);
  border-radius: 8px;

  &[data-state='success'] {
    background: var(--t-success-soft);
    border-color: color-mix(in srgb, var(--t-success) 26%, transparent);
  }

  &[data-state='failed'] {
    background: var(--t-danger-soft);
    border-color: color-mix(in srgb, var(--t-danger) 26%, transparent);
  }
}

.status-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: var(--t-brand);
}

[data-state='success'] .status-icon {
  color: var(--t-success);
}

[data-state='failed'] .status-icon {
  color: var(--t-danger);
}

.status-title {
  font-size: 19px;
  font-weight: 600;
  color: var(--t-ink);
}

.status-desc {
  margin-top: 4px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--t-muted);
}

.side-note {
  font-size: 14px;
  line-height: 1.6;
  color: var(--t-muted);
}

.spinner {
  width: 22px;
  height: 22px;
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
</style>
