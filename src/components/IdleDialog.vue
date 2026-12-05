<script setup lang="ts">
import { DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { computed } from 'vue'
import { useExitHome } from '@/composables/useExitHome'
import { useTerminalStore } from '@/stores/terminal'

const terminal = useTerminalStore()
const { exitHome } = useExitHome()

const open = computed({
  get: () => terminal.warning,
  set: (value: boolean) => {
    if (!value)
      terminal.dismissWarning()
  },
})
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="idle-overlay" />
      <DialogContent class="idle-dialog" @pointerdown.stop>
        <div class="idle-icon">
          <span class="i-lucide:timer-reset text-[30px]" />
        </div>
        <DialogTitle class="idle-title">
          您还在办理吗？
        </DialogTitle>
        <DialogDescription class="idle-desc">
          为避免身份信息与选购清单留在终端上，将在
          <strong class="tnum">{{ terminal.remaining }}</strong>
          秒后返回首页。
        </DialogDescription>
        <div class="idle-actions">
          <button type="button" class="idle-btn is-ghost" @click="exitHome()">
            返回首页
          </button>
          <button type="button" class="idle-btn is-primary" @click="terminal.dismissWarning()">
            继续办理
          </button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped lang="scss">
.idle-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(8, 16, 24, 0.42);
  backdrop-filter: blur(2px);
  animation: fade-in 0.16s ease;
}

.idle-dialog {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 91;
  width: 600px;
  padding: 40px;
  background: var(--t-surface);
  border-radius: 10px;
  box-shadow: var(--shadow-float);
  transform: translate(-50%, -50%);
  animation: dialog-in 0.2s var(--ease-out);
}

.idle-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  margin-bottom: 22px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 50%;
}

.idle-title {
  font-size: 36px;
  font-weight: 600;
  color: var(--t-ink);
}

.idle-desc {
  margin-top: 12px;
  font-size: 24px;
  line-height: 1.6;
  color: var(--t-muted);

  strong {
    margin: 0 4px;
    font-size: 30px;
    color: var(--t-warn);
  }
}

.idle-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
}

.idle-btn {
  flex: 1;
  height: 80px;
  font-size: 26px;
  border-radius: var(--t-radius);

  &.is-ghost {
    color: var(--t-ink-2);
    background: var(--t-surface);
    border: 1px solid var(--t-line);
  }

  &.is-primary {
    color: #fff;
    background: var(--t-brand);
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}

@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.98);
  }
}
</style>
