<script setup lang="ts">
import type { RouteMeta } from 'vue-router'
import dayjs from 'dayjs'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import IdleRing from '@/components/IdleRing.vue'
import { useClock } from '@/composables/useClock'
import { useDemoConsole } from '@/composables/useDemoConsole'
import { useExitHome } from '@/composables/useExitHome'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTerminalStore } from '@/stores/terminal'
import { tenant } from '@/tenant'

const route = useRoute()
const router = useRouter()
const { exitHome } = useExitHome()
const demoConsole = useDemoConsole()
const terminal = useTerminalStore()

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
const pageTitle = usePageTitle()
/** 动态标题优先（信息子页按路由参数切换），否则取路由 meta */
const title = computed(() => pageTitle.value || (meta.value.title as string | undefined) || '')
const showBack = computed(() => meta.value.back === 'up' || meta.value.back === 'both')
const showHome = computed(() => meta.value.back === 'home' || meta.value.back === 'both')

/** 流程步骤：由页面 meta 提供，导航栏统一渲染 */
const steps = computed(() => meta.value.steps as string[] | undefined)
const stepCurrent = computed(() => (meta.value.step as number | undefined) ?? 0)

/** 支付等需要全屏专注的场景：隐藏无操作倒计时环 */
const showIdle = computed(() => !isHome.value && !terminal.suspended && !meta.value.hideIdle)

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
  <header class="navbar">
    <!-- 首页：品牌 + 时钟；子页：返回 + 首页 + 页面标题 + 流程步骤 -->
    <template v-if="isHome">
      <div class="brand">
        <BrandMark :size="56" />
        <div class="brand-text">
          <b>{{ tenant.name }}</b>
          <span>智慧综合自助服务终端 · {{ tenant.terminalNo }}</span>
        </div>
      </div>

      <span class="spacer" />

      <div class="clock">
        <span class="clock-date">{{ dateText }}</span>
        <span class="clock-time tnum">{{ timeText }}</span>
      </div>

      <button class="demo-btn" type="button" aria-label="演示控制台" @click="demoConsole.show()">
        <span class="i-lucide:sliders-horizontal text-[20px]" />
      </button>
    </template>

    <template v-else>
      <button v-if="showBack" class="nbtn" type="button" @click="goBack">
        <span class="i-lucide:arrow-left text-[20px]" />
        返回
      </button>
      <button v-if="showHome" class="nbtn" type="button" @click="goHome">
        <span class="i-lucide:house text-[20px]" />
        首页
      </button>

      <span class="title">{{ title }}</span>

      <ol v-if="steps" class="steps">
        <li
          v-for="(label, index) in steps"
          :key="label"
          :class="{ 'is-done': index < stepCurrent, 'is-current': index === stepCurrent }"
        >
          <span class="dot">
            <span v-if="index < stepCurrent" class="i-lucide:check text-[13px]" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          {{ label }}
        </li>
      </ol>

      <span class="spacer" />

      <button class="demo-btn" type="button" aria-label="演示控制台" @click="demoConsole.show()">
        <span class="i-lucide:sliders-horizontal text-[20px]" />
      </button>

      <IdleRing
        v-if="showIdle"
        :remaining="terminal.remaining"
        :total="terminal.idleSeconds"
        :warn-at="terminal.warnSeconds"
      />
    </template>
  </header>
</template>

<style scoped lang="scss">
.navbar {
  position: relative;
  z-index: 20;
  display: flex;
  flex: none;
  gap: 14px;
  align-items: center;
  height: 96px;
  padding: 0 32px;
  background: #fff;
  border-bottom: 1px solid var(--t-line);
}

.brand {
  display: flex;
  flex: none;
  gap: 16px;
  align-items: center;
}

.brand-text {
  b {
    display: block;
    font-size: 26px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.04em;
    white-space: nowrap;
    color: var(--t-ink);
  }

  span {
    display: block;
    margin-top: 1px;
    font-size: 13px;
    letter-spacing: 0.14em;
    color: var(--t-muted);
    white-space: nowrap;
  }
}

.nbtn {
  display: inline-flex;
  flex: none;
  gap: 8px;
  align-items: center;
  height: 60px;
  padding: 0 18px;
  font-size: 20px;
  font-weight: 500;
  color: var(--t-ink-2);
  background: #f1f4fa;
  border-radius: 14px;
  white-space: nowrap;
  transition: background 0.15s ease;

  &:active {
    background: var(--t-line-soft);
  }
}

.title {
  margin-left: 6px;
  font-size: 26px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--t-ink);
}

/* 压缩步骤条：小圆点 + 文字，完成态实心 */
.steps {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-left: 14px;
  padding-left: 18px;
  border-left: 1px solid var(--t-line);
  white-space: nowrap;

  li {
    display: flex;
    gap: 6px;
    align-items: center;
    font-size: 15px;
    color: var(--t-muted);
  }

  .dot {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid var(--t-line);
    border-radius: 50%;
  }

  .is-done {
    color: var(--t-brand);

    .dot {
      color: #fff;
      background: var(--t-brand);
      border-color: var(--t-brand);
    }
  }

  .is-current {
    font-weight: 600;
    color: var(--t-ink);

    .dot {
      color: var(--t-brand);
      background: var(--t-brand-soft);
      border-color: var(--t-brand);
    }
  }
}

.spacer {
  flex: 1;
}

.clock {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  padding-right: 6px;
  line-height: 1.15;
}

.clock-date {
  font-size: 14px;
  letter-spacing: 0.04em;
  color: var(--t-muted);
}

.clock-time {
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--t-ink);
}

.demo-btn {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-left: 4px;
  color: var(--t-muted);
  border: 1px dashed var(--t-line);
  border-radius: 50%;

  &:active {
    color: var(--t-brand);
    border-color: var(--t-brand);
  }
}
</style>
