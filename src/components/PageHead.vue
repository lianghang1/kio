<script setup lang="ts">
defineProps<{
  kicker?: string
  title: string
  subtitle?: string
  compact?: boolean
}>()
</script>

<template>
  <div class="page-head" :class="{ 'is-compact': compact }">
    <div class="head-main">
      <div v-if="kicker" class="head-kicker">
        <span class="kicker-rule" />
        {{ kicker }}
      </div>
      <h1 class="head-title">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="head-sub">
        {{ subtitle }}
      </p>
    </div>
    <div v-if="$slots.right" class="head-right">
      <slot name="right" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.page-head {
  display: flex;
  gap: 32px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
}

.head-main {
  min-width: 0;
}

.head-kicker {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--t-muted);
}

.kicker-rule {
  width: 28px;
  height: 2px;
  background: var(--t-gold);
}

.head-title {
  font-size: 50px;
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: 0.01em;
  color: var(--t-ink);
}

.head-sub {
  margin-top: 10px;
  font-size: 21px;
  line-height: 1.5;
  color: var(--t-muted);
}

.head-right {
  flex: none;
  padding-top: 6px;
}

.is-compact {
  margin-bottom: 16px;

  .head-title {
    font-size: 42px;
  }

  .head-kicker {
    margin-bottom: 6px;
  }
}
</style>
