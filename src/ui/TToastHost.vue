<script setup lang="ts">
import { ToastClose, ToastDescription, ToastProvider, ToastRoot, ToastTitle, ToastViewport } from 'reka-ui'
import { feedback, feedbackState } from './feedback'
</script>

<template>
  <ToastProvider swipe-direction="down">
    <ToastRoot
      v-for="item in feedbackState.toasts"
      :key="item.id"
      :open="item.open"
      :duration="item.duration"
      class="toast"
      :class="`tone-${item.tone}`"
      @update:open="(value: boolean) => { if (!value) feedback.dismiss(item.id) }"
    >
      <span class="toast-mark" />
      <div class="toast-copy">
        <ToastTitle class="toast-title">
          {{ item.title }}
        </ToastTitle>
        <ToastDescription v-if="item.description" class="toast-desc">
          {{ item.description }}
        </ToastDescription>
      </div>
      <ToastClose class="toast-close" aria-label="关闭提示">
        <span class="i-lucide:x text-[18px]" />
      </ToastClose>
    </ToastRoot>
    <ToastViewport class="toast-viewport" />
  </ToastProvider>
</template>

<style scoped lang="scss">
.toast-viewport {
  position: absolute;
  top: 124px;
  right: auto;
  left: 50%;
  z-index: 80;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  width: auto;
  padding: 0;
  margin: 0;
  outline: none;
  list-style: none;
  transform: translateX(-50%);
}

.toast {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  width: 560px;
  padding: 18px 18px 18px 16px;
  color: #eef4f8;
  background: color-mix(in srgb, var(--t-brand-deep) 94%, #000);
  border-radius: var(--t-radius);
  box-shadow: 0 12px 32px rgba(4, 12, 20, 0.35);

  &[data-state='open'] {
    animation: toast-in 0.2s var(--ease-out);
  }

  &[data-state='closed'] {
    animation: toast-out 0.18s ease-in forwards;
  }
}

.toast-mark {
  flex: none;
  width: 4px;
  height: 36px;
  margin-top: 2px;
  background: var(--t-gold);
  border-radius: 2px;
}

.tone-success .toast-mark {
  background: #4fbf9a;
}

.tone-error .toast-mark {
  background: #e08072;
}

.tone-warn .toast-mark {
  background: var(--t-gold);
}

.toast-copy {
  flex: 1;
  min-width: 0;
}

.toast-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.01em;
}

.toast-desc {
  margin-top: 4px;
  font-size: 20px;
  line-height: 1.45;
  color: rgba(238, 244, 248, 0.72);
}

.toast-close {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: rgba(238, 244, 248, 0.55);
  border-radius: 4px;

  &:active {
    background: rgba(255, 255, 255, 0.08);
  }
}

@keyframes toast-in {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes toast-out {
  to {
    opacity: 0;
    transform: translateY(-8px);
  }
}
</style>
