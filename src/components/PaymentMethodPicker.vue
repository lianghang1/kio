<script setup lang="ts">
import type { PayChannel } from '@/tenant/types'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { CHANNEL_LABEL } from '@/tenant/types'

withDefaults(defineProps<{
  channels: PayChannel[]
  compact?: boolean
}>(), {
  compact: false,
})

const channel = defineModel<PayChannel>({ required: true })
</script>

<template>
  <RadioGroupRoot v-model="channel" class="methods" :class="{ 'is-compact': compact }">
    <RadioGroupItem v-for="item in channels" :key="item" :value="item" class="method">
      <span class="method-icon" :class="`is-${item}`">
        <svg v-if="item === 'wechat'" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <path
            d="M13.2 5.4c4.9 0 8.8 3.2 8.8 7.2 0 .5-.1 1.1-.2 1.6-.4-.1-.8-.1-1.2-.1-4.6 0-8.3 3-8.3 6.9 0 .4 0 .7.1 1.1-.6.1-1.2.2-1.8.2-.9 0-1.8-.1-2.6-.4l-2.9 1.6.8-2.6c-1.9-1.4-3-3.4-3-5.7 0-4 3.8-7.2 8.6-7.2Z"
            fill="#3FB65C"
          />
          <path
            d="M22.2 15.5c3.9 0 7.1 2.5 7.1 5.7 0 1.8-.9 3.4-2.4 4.5l.7 2.1-2.4-1.3c-.8.3-1.6.5-2.5.5-3.9 0-7.1-2.5-7.1-5.7s3.2-5.8 6.6-5.8Z"
            fill="#3FB65C"
          />
          <circle cx="10.8" cy="11.2" r="1.2" fill="#fff" />
          <circle cx="16.2" cy="11.2" r="1.2" fill="#fff" />
          <circle cx="19.8" cy="20.4" r="1" fill="#fff" />
          <circle cx="24.4" cy="20.4" r="1" fill="#fff" />
        </svg>
        <svg v-else viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="7" fill="#1677FF" />
          <path d="M17.9 8.5h-4.2v2.7h4.1v1.9h-4.1v2.4h4.3v2H11V8.5h6.9v2Z" fill="#fff" />
          <path d="M18.6 16.2h2.2l.9-1.9h-3.1v1.9Zm-1.2 7.3c2.2 0 4-.8 5-2.1l-2.1-1.3c-.7.7-1.7 1.1-2.9 1.1-1.9 0-3.4-1.1-3.4-2.5s1.5-2.5 3.4-2.5c1 0 1.9.3 2.5.8l2.1-1.2c-1.1-1.2-2.8-1.9-4.6-1.9-3.3 0-5.9 2-5.9 4.7 0 2.8 2.6 4.9 5.9 4.9Z" fill="#fff" opacity=".95" />
        </svg>
      </span>
      <span class="method-copy">
        <span class="method-label">{{ CHANNEL_LABEL[item] }}</span>
        <span v-if="!compact" class="method-hint">扫码完成支付</span>
      </span>
      <span class="method-check">
        <span class="i-lucide:check text-[16px]" />
      </span>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

<style scoped lang="scss">
.methods {
  display: flex;
  gap: 12px;
}

.method {
  display: flex;
  flex: 1;
  gap: 12px;
  align-items: center;
  min-width: 0;
  height: 84px;
  padding: 0 16px;
  background: var(--t-surface);
  border: 1.5px solid var(--t-line);
  border-radius: var(--t-radius);
  transition: border-color 0.16s ease, background 0.16s ease;

  &[data-state='checked'] {
    background: color-mix(in srgb, var(--t-brand) 4%, var(--t-surface));
    border-color: var(--t-brand);

    .method-check {
      color: #fff;
      background: var(--t-brand);
      border-color: var(--t-brand);
    }
  }
}

.method-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: var(--t-surface-2);
  border-radius: 6px;
}

.method-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.method-label {
  font-size: 22px;
  font-weight: 500;
  color: var(--t-ink);
}

.method-hint {
  margin-top: 2px;
  font-size: 16px;
  color: var(--t-muted);
}

.method-check {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  color: transparent;
  border: 1.5px solid var(--t-line);
  border-radius: 50%;
}

.is-compact {
  .method {
    height: 72px;
  }

  .method-hint {
    display: none;
  }
}
</style>
