<script setup lang="ts">
defineProps<{
  steps: string[]
  current: number
}>()
</script>

<template>
  <ol class="step-trail">
    <li
      v-for="(step, index) in steps"
      :key="step"
      class="step"
      :class="{ 'is-done': index < current, 'is-current': index === current }"
    >
      <span class="step-dot">
        <span v-if="index < current" class="i-lucide:check text-[14px]" />
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="step-label">{{ step }}</span>
      <span v-if="index < steps.length - 1" class="step-line" />
    </li>
  </ol>
</template>

<style scoped lang="scss">
.step-trail {
  display: flex;
  align-items: center;
}

.step {
  position: relative;
  display: flex;
  gap: 8px;
  align-items: center;
  padding-right: 26px;
  font-size: 18px;
  color: var(--t-muted);

  &:last-child {
    padding-right: 0;
  }
}

.step-dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  border: 1px solid var(--t-line);
  border-radius: 50%;
}

.step-label {
  letter-spacing: 0.02em;
}

.is-done {
  color: var(--t-brand);

  .step-dot {
    color: #fff;
    background: var(--t-brand);
    border-color: var(--t-brand);
  }
}

.is-current {
  color: var(--t-ink);
  font-weight: 600;

  .step-dot {
    color: var(--t-brand);
    background: var(--t-brand-soft);
    border-color: var(--t-brand);
  }
}

.step-line {
  position: absolute;
  top: 50%;
  right: 6px;
  width: 14px;
  height: 1px;
  background: var(--t-line);
}
</style>
