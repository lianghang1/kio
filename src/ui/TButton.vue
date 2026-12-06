<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'dark' | 'ghost' | 'quiet' | 'danger'
  size?: 'md' | 'lg'
  block?: boolean
  disabled?: boolean
  loading?: boolean
  type?: 'button' | 'submit'
}>(), {
  variant: 'primary',
  size: 'md',
  block: false,
  disabled: false,
  loading: false,
  type: 'button',
})
</script>

<template>
  <button
    :type="type"
    class="t-btn"
    :class="[`v-${variant}`, `s-${size}`, { 'is-block': block, 'is-loading': loading }]"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="spinner" />
    <slot />
  </button>
</template>

<style scoped lang="scss">
.t-btn {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
  min-width: 120px;
  padding: 0 28px;
  font-size: 26px;
  font-weight: 500;
  letter-spacing: 0.02em;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: var(--t-radius);
  transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.45;
  }

  &.s-md {
    height: 76px;
  }

  &.s-lg {
    height: 88px;
    font-size: 28px;
  }

  &.is-block {
    display: flex;
    width: 100%;
  }
}

.v-primary {
  color: #fff;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--t-brand) 58%, #fff) 0%,
    var(--t-brand) 46%,
    color-mix(in srgb, var(--t-brand) 84%, #000) 100%
  );
  border-color: color-mix(in srgb, var(--t-brand) 66%, #fff);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 12px 26px -14px color-mix(in srgb, var(--t-brand) 85%, transparent);

  &:active:not(:disabled) {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--t-brand) 46%, #000) 0%,
      color-mix(in srgb, var(--t-brand) 88%, #000) 100%
    );
  }
}

.v-dark {
  color: #fff;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--t-brand) 62%, var(--t-brand-deep)) 0%,
    var(--t-brand-deep) 62%
  );
  border-color: color-mix(in srgb, var(--t-cyan) 22%, var(--t-brand-deep));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    0 12px 26px -16px rgba(4, 16, 28, 0.9);

  &:active:not(:disabled) {
    background: color-mix(in srgb, var(--t-brand-deep) 88%, #000);
  }
}

.v-ghost {
  color: var(--t-ink-2);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--t-surface) 96%, #fff) 0%,
    var(--t-surface-2) 100%
  );
  border-color: var(--t-line);
  box-shadow:
    inset 0 1px 0 var(--t-hairline),
    0 4px 10px -8px rgba(9, 26, 42, 0.45);

  &:active:not(:disabled) {
    background: var(--t-surface-2);
    border-color: color-mix(in srgb, var(--t-brand) 32%, var(--t-line));
  }
}

.v-quiet {
  color: var(--t-brand);
  background: transparent;

  &:active:not(:disabled) {
    background: var(--t-brand-soft);
  }
}

.v-danger {
  color: var(--t-danger);
  background: var(--t-danger-soft);
  border-color: color-mix(in srgb, var(--t-danger) 24%, transparent);
}

.spinner {
  width: 22px;
  height: 22px;
  border: 2px solid currentColor;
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
