<script setup lang="ts">
import type { RouteMeta } from 'vue-router'
import dayjs from 'dayjs'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import { useClock } from '@/composables/useClock'
import { useDemoConsole } from '@/composables/useDemoConsole'
import { useExitHome } from '@/composables/useExitHome'
import { tenant } from '@/tenant'

const route = useRoute()
const router = useRouter()
const { exitHome } = useExitHome()
const demoConsole = useDemoConsole()

const now = useClock()
const timeText = computed(() => dayjs(now.value).format('HH:mm'))
const WEEKDAYS = [
  '周日',
  '周一',
  '周二',
  '周三',
  '周四',
  '周五',
  '周六',
]
const dateText = computed(() => `${dayjs(now.value).format('M月D日')} ${WEEKDAYS[now.value.getDay()]}`)

const isHome = computed(() => route.path === '/')
const meta = computed<RouteMeta>(() => route.meta)
const showBack = computed(() => meta.value.back === 'up' || meta.value.back === 'both')
const showHome = computed(() => meta.value.back === 'home' || meta.value.back === 'both')

function goBack() {
  const parent = meta.value.parent
  if (window.history.length > 1) {
    router.back()
    return
  }
  router.push(parent ?? '/')
}

/** 返回首页：退出当前功能，清理身份信息与临时清单 */
function goHome() {
  exitHome()
}
</script>

<template>
  <header class="brand-header">
    <div class="brand">
      <BrandMark :size="50" />
      <div class="brand-text">
        <div class="brand-name">
          {{ tenant.name }}
        </div>
        <div class="brand-sub">
          智慧综合自助服务终端
          <span class="brand-sep">·</span>
          {{ tenant.terminalNo }}
        </div>
      </div>
    </div>

    <div class="header-right">
      <span class="env-chip">
        <span class="env-dot" />
        {{ isHome ? '演示环境 · 模拟数据' : '模拟数据' }}
      </span>

      <span v-if="isHome" class="link-chip">
        <span class="pulse-dot" />
        设备在线
      </span>

      <div class="clock">
        <span class="clock-date">{{ dateText }}</span>
        <span class="clock-time tnum">{{ timeText }}</span>
      </div>

      <button class="demo-btn" type="button" aria-label="演示控制台" @click="demoConsole.show()">
        <span class="i-lucide:sliders-horizontal text-[20px]" />
      </button>

      <button v-if="showBack" class="nav-btn" type="button" @click="goBack">
        <span class="i-lucide:arrow-left text-[22px]" />
        返回
      </button>
      <button v-if="showHome" class="nav-btn is-primary" type="button" @click="goHome">
        <span class="i-lucide:house text-[22px]" />
        返回首页
      </button>
    </div>
  </header>
</template>

<style scoped lang="scss">
.brand-header {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 108px;
  padding: 0 40px;
  background: color-mix(in srgb, var(--t-surface) 86%, transparent);
  backdrop-filter: blur(22px) saturate(160%);
  border-bottom: 1px solid var(--t-line);

  /* 顶部光带：品牌色到冷光青，带柔光扩散 */
  &::before {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    height: 2px;
    content: '';
    background: linear-gradient(
      90deg,
      var(--t-brand) 0%,
      color-mix(in srgb, var(--t-cyan) 78%, #fff) 34%,
      var(--t-brand) 62%,
      transparent 100%
    );
    box-shadow: 0 0 20px color-mix(in srgb, var(--t-cyan) 38%, transparent);
  }

  /* 底部极细分隔光，制造玻璃厚度 */
  &::after {
    position: absolute;
    right: 0;
    bottom: -1px;
    left: 0;
    height: 1px;
    content: '';
    background: linear-gradient(90deg, transparent, var(--t-hairline) 18%, var(--t-hairline) 82%, transparent);
  }
}

.brand {
  display: flex;
  flex: none;
  gap: 16px;
  align-items: center;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-name {
  font-size: 31px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: 0.06em;
  color: var(--t-ink);
}

.brand-sub {
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: var(--font-num);
  font-size: 17px;
  line-height: 1.3;
  letter-spacing: 0.04em;
  color: var(--t-muted);
  white-space: nowrap;
}

.brand-sep {
  opacity: 0.6;
}

.header-right {
  display: flex;
  flex: none;
  gap: 14px;
  align-items: center;
}

.env-chip {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  height: 34px;
  padding: 0 12px;
  font-size: 16px;
  letter-spacing: 0.02em;
  color: var(--t-muted);
  white-space: nowrap;
  background: color-mix(in srgb, var(--t-warn) 6%, transparent);
  border: 1px solid color-mix(in srgb, var(--t-warn) 26%, var(--t-line));
  border-radius: 999px;
}

/* 在线状态：呼吸光点 + 等宽标签 */
.link-chip {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  height: 34px;
  padding: 0 14px 0 12px;
  font-family: var(--font-num);
  font-size: 16px;
  letter-spacing: 0.04em;
  color: var(--t-ink-2);
  white-space: nowrap;
  background: color-mix(in srgb, var(--t-success) 7%, transparent);
  border: 1px solid color-mix(in srgb, var(--t-success) 22%, var(--t-line));
  border-radius: 999px;

  .pulse-dot {
    width: 7px;
    height: 7px;
  }
}

.env-dot {
  width: 7px;
  height: 7px;
  background: var(--t-warn);
  border-radius: 50%;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--t-warn) 18%, transparent);
  animation: env-pulse 2.4s ease-in-out infinite;
}

@keyframes env-pulse {
  0%,
  100% {
    opacity: 0.45;
  }

  50% {
    opacity: 1;
  }
}

.clock {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  min-width: 86px;
  padding-right: 2px;
  line-height: 1.15;
}

.clock-date {
  font-family: var(--font-num);
  font-size: 15px;
  letter-spacing: 0.04em;
  color: var(--t-muted);
}

.clock-time {
  font-family: var(--font-num);
  font-size: 29px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--t-ink);
}

.demo-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-left: 2px;
  color: var(--t-muted);
  background: color-mix(in srgb, var(--t-surface) 70%, transparent);
  border: 1px dashed var(--t-line);
  border-radius: 50%;
  transition: color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;

  &:active {
    color: var(--t-brand);
    border-color: var(--t-brand);
  }
}

.nav-btn {
  display: inline-flex;
  flex: none;
  gap: 6px;
  align-items: center;
  justify-content: center;
  height: 58px;
  padding: 0 15px;
  font-size: 21px;
  white-space: nowrap;
  color: var(--t-ink-2);
  background: linear-gradient(180deg, #fff 0%, var(--t-surface-2) 100%);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
  box-shadow:
    inset 0 1px 0 var(--t-hairline),
    0 2px 6px -3px rgba(9, 26, 42, 0.2);
  transition: background 0.15s ease, border-color 0.15s ease;

  &:active {
    background: var(--t-surface-2);
    border-color: color-mix(in srgb, var(--t-brand) 30%, var(--t-line));
  }

  &.is-primary {
    color: #fff;
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--t-brand) 78%, #fff) 0%, var(--t-brand-deep) 62%);
    border-color: color-mix(in srgb, var(--t-cyan) 26%, var(--t-brand-deep));
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.24),
      0 8px 20px -10px color-mix(in srgb, var(--t-brand) 70%, transparent);
  }

  &.is-primary:active {
    background: color-mix(in srgb, var(--t-brand-deep) 88%, #000);
  }
}
</style>
