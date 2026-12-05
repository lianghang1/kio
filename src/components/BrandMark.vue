<script setup lang="ts">
withDefaults(defineProps<{
  size?: number
  variant?: 'solid' | 'ghost'
}>(), {
  size: 44,
  variant: 'solid',
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    class="shrink-0"
  >
    <rect
      v-if="variant === 'solid'"
      x="0"
      y="0"
      width="64"
      height="64"
      rx="13"
      fill="var(--t-brand-deep)"
    />
    <path
      d="M32 12.5a19.5 19.5 0 0 0 0 39"
      :stroke="variant === 'ghost' ? 'var(--t-brand-deep)' : '#F4F7FA'"
      stroke-width="3"
      stroke-linecap="round"
    />
    <path
      d="M32 12.5a19.5 19.5 0 0 1 0 39"
      stroke="var(--t-gold)"
      stroke-width="3"
      stroke-linecap="round"
    />
    <circle cx="32" cy="51.5" r="2.1" :fill="variant === 'ghost' ? 'var(--t-brand-deep)' : '#F4F7FA'" />
  </svg>
</template>
