<script setup lang="ts">
import type { PayChannel } from '@/tenant/types'
import PaymentMethodPicker from '@/components/PaymentMethodPicker.vue'

/**
 * 底部结算条：缴费确认页与选购清单页共用
 * 左侧选支付方式（+ 可选的减免/说明），右侧金额汇总与主操作
 */
withDefaults(defineProps<{
  channels: PayChannel[]
  /** 汇总行，如 收费合计 / 减免金额 / 商品数量 */
  lines?: { label: string, value: string, tone?: 'reduce' | 'muted' }[]
  /** 应付金额（已格式化，不含 ¥） */
  payable: string
  payableLabel?: string
  hint?: string
}>(), {
  lines: () => [],
  payableLabel: '应付金额',
  hint: '',
})

const channel = defineModel<PayChannel>('channel', { required: true })
</script>

<template>
  <footer class="settle">
    <div class="settle-main">
      <span class="settle-label">支付方式</span>
      <PaymentMethodPicker v-model="channel" :channels="channels" compact />
      <p v-if="hint" class="settle-hint">
        {{ hint }}
      </p>
      <slot name="extra" />
    </div>

    <div class="settle-side">
      <dl class="amounts">
        <div v-for="line in lines" :key="line.label" class="amount-line" :class="line.tone && `is-${line.tone}`">
          <dt>{{ line.label }}</dt>
          <dd class="tnum">
            {{ line.value }}
          </dd>
        </div>
        <div class="amount-line is-final">
          <dt>{{ payableLabel }}</dt>
          <dd class="tnum">
            <i>¥</i>{{ payable }}
          </dd>
        </div>
      </dl>
      <div class="settle-actions">
        <slot />
      </div>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.settle {
  display: grid;
  flex: none;
  grid-template-columns: minmax(0, 1fr) 384px;
  min-height: 224px;
  margin-top: 16px;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.settle-main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 22px 26px;
}

.settle-label {
  margin-bottom: 12px;
  font-size: 17px;
  letter-spacing: 0.08em;
  color: var(--t-muted);
}

.settle-hint {
  margin-top: 12px;
  font-size: 15px;
  line-height: 1.5;
  color: var(--t-muted);
}

.settle-side {
  display: flex;
  flex-direction: column;
  padding: 20px 24px 20px;
  background: var(--t-surface-2);
  border-left: 1px solid var(--t-line);
}

.amounts {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  margin: 0;
}

.amount-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 17px;
  color: var(--t-muted);

  dd {
    margin: 0;
    color: var(--t-ink-2);
  }

  &.is-reduce dd {
    color: var(--t-accent);
  }

  &.is-final {
    padding-top: 8px;
    margin-top: 6px;
    font-size: 18px;
    color: var(--t-ink);
    border-top: 1px dashed var(--t-line);

    dd {
      font-size: 38px;
      font-weight: 600;
      line-height: 1.15;
      color: var(--t-ink);
    }

    i {
      margin-right: 3px;
      font-size: 20px;
      font-style: normal;
      font-weight: 500;
      color: var(--t-muted);
    }
  }
}

.settle-actions {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}
</style>
