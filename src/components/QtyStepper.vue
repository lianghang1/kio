<script setup lang="ts">
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui'

withDefaults(defineProps<{
  size?: 'sm' | 'md'
  min?: number
  max?: number
}>(), {
  size: 'md',
  min: 1,
  max: 99,
})

const qty = defineModel<number>({ required: true })
</script>

<template>
  <NumberFieldRoot
    :model-value="qty"
    :min="min"
    :max="max"
    class="stepper"
    :class="`is-${size}`"
    @update:model-value="(value: number | undefined) => { if (value != null) qty = value }"
  >
    <NumberFieldDecrement class="step-btn" aria-label="减少数量">
      <span class="i-lucide:minus text-[20px]" />
    </NumberFieldDecrement>
    <NumberFieldInput class="step-input tnum" readonly aria-label="数量" />
    <NumberFieldIncrement class="step-btn" aria-label="增加数量">
      <span class="i-lucide:plus text-[20px]" />
    </NumberFieldIncrement>
  </NumberFieldRoot>
</template>

<style scoped lang="scss">
.stepper {
  display: flex;
  align-items: center;
  width: 100%;
  overflow: hidden;
  background: var(--t-brand-soft);
  border: 1px solid color-mix(in srgb, var(--t-brand) 28%, transparent);
  border-radius: var(--t-radius-key);
}

.step-btn {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 56px;
  color: var(--t-brand);
  transition: background 0.12s ease;

  &:active:not([disabled]) {
    background: color-mix(in srgb, var(--t-brand) 12%, transparent);
  }

  &[disabled] {
    color: color-mix(in srgb, var(--t-brand) 35%, transparent);
  }
}

.step-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--t-ink);
  text-align: center;
  background: transparent;
  border: 0;
}

.is-sm {
  height: 56px;

  .step-btn {
    width: 46px;
  }

  .step-input {
    font-size: 21px;
  }
}

.is-md {
  height: 76px;
}
</style>
