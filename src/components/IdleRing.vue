<script setup lang="ts">
import { computed } from 'vue'

/**
 * 无操作倒计时环：导航栏右侧的剩余时间指示。
 * tone=idle 常规灰蓝；末段（低于 warnSeconds）整环转警示橙。
 */
const props = defineProps<{
  remaining: number
  total: number
  warnAt?: number
}>()

const RADIUS = 18
const CIRCUM = 2 * Math.PI * RADIUS

const ratio = computed(() => Math.min(1, Math.max(0, props.remaining / props.total)))
const dash = computed(() => `${(CIRCUM * ratio.value).toFixed(1)} ${CIRCUM.toFixed(1)}`)
const urgent = computed(() => props.warnAt !== undefined && props.remaining <= props.warnAt)
</script>

<template>
  <div class="idle" :class="{ 'is-urgent': urgent }">
    <span class="ring">
      <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" :r="RADIUS" class="track" stroke-width="3.5" fill="none" />
        <circle
          cx="22" cy="22" :r="RADIUS"
          class="bar"
          stroke-width="3.5" fill="none" stroke-linecap="round"
          :stroke-dasharray="dash"
        />
      </svg>
      <b class="tnum">{{ remaining }}</b>
    </span>
    <span class="lbl">
      <b>无操作超时</b>
      <span>将自动返回首页</span>
    </span>
  </div>
</template>

<style scoped lang="scss">
.idle {
  display: flex;
  flex: none;
  gap: 12px;
  align-items: center;
  height: 64px;
  padding: 0 18px 0 10px;
  background: #f1f4fa;
  border-radius: 32px;
  white-space: nowrap;
}

.ring {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 44px;
  height: 44px;

  svg {
    display: block;
    transform: rotate(-90deg);
  }

  .track {
    stroke: var(--t-line);
  }

  .bar {
    stroke: var(--t-brand);
    transition: stroke-dasharray 0.9s linear;
  }

  b {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 600;
    color: var(--t-ink-2);
  }
}

.lbl {
  b {
    display: block;
    font-size: 16px;
    font-weight: 600;
    color: var(--t-ink-2);
    line-height: 1.3;
  }

  span {
    display: block;
    margin-top: 1px;
    font-size: 12px;
    color: var(--t-muted);
    line-height: 1.3;
  }
}

/* 末段警示：整环转橙 */
.is-urgent {
  background: #fdf3e3;

  .bar {
    stroke: #d97706;
  }

  .ring b,
  .lbl b {
    color: #b45309;
  }
}
</style>
