<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title: string
  description?: string
  tone?: 'neutral' | 'danger'
}>(), {
  icon: 'i-lucide:inbox',
  tone: 'neutral',
})
</script>

<template>
  <div class="state-block" :class="`tone-${tone}`">
    <span class="state-icon">
      <span :class="icon" class="text-[40px]" />
    </span>
    <h3 class="state-title">
      {{ title }}
    </h3>
    <p v-if="description" class="state-desc">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="state-actions">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss">
.state-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 72px 40px;
  text-align: center;
}

.state-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  margin-bottom: 24px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 50%;
}

.tone-danger .state-icon {
  color: var(--t-danger);
  background: var(--t-danger-soft);
}

.state-title {
  font-size: 34px;
  font-weight: 600;
  color: var(--t-ink);
}

.state-desc {
  max-width: 560px;
  margin-top: 10px;
  font-size: 21px;
  line-height: 1.6;
  color: var(--t-muted);
}

.state-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
}
</style>
