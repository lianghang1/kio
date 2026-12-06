<script setup lang="ts">
import { useEventListener, useIntervalFn, useWindowSize } from '@vueuse/core'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandHeader from '@/components/BrandHeader.vue'
import DemoConsole from '@/components/DemoConsole.vue'
import Footbar from '@/components/Footbar.vue'
import IdleDialog from '@/components/IdleDialog.vue'
import { useCartStore } from '@/stores/cart'
import { usePaymentStore } from '@/stores/payment'
import { useSessionStore } from '@/stores/session'
import { useTerminalStore } from '@/stores/terminal'
import { feedback, feedbackState } from '@/ui/feedback'
import TToastHost from '@/ui/TToastHost.vue'

const DESIGN_WIDTH = 1080
const DESIGN_HEIGHT = 1920

const router = useRouter()
const route = useRoute()
const terminal = useTerminalStore()
const session = useSessionStore()
const cart = useCartStore()
const payment = usePaymentStore()

const { width, height } = useWindowSize()

const scale = computed(() => Math.min(width.value / DESIGN_WIDTH, height.value / DESIGN_HEIGHT))
const stageStyle = computed(() => ({
  width: `${DESIGN_WIDTH}px`,
  height: `${DESIGN_HEIGHT}px`,
  transform: `scale(${scale.value})`,
}))

// 任意触控都算“有操作”，全站只在这里计时
useEventListener(window, 'pointerdown', () => terminal.touch(), { passive: true })
useEventListener(window, 'keydown', () => terminal.touch())
useEventListener(window, 'wheel', () => terminal.touch(), { passive: true })

useIntervalFn(() => terminal.tick(), 1000)

watch(
  () => terminal.expired,
  (expired) => {
    if (!expired)
      return
    session.reset()
    cart.clear()
    payment.reset()
    terminal.acknowledgeExpired()
    terminal.reset()
    feedback.warn('长时间未操作，已为您返回首页')
    router.push('/')
  },
)
</script>

<template>
  <div class="viewport">
    <div class="stage" :style="stageStyle">
      <BrandHeader />

      <main class="stage-body" :class="{ 'no-footer': route.meta.hideFooter }">
        <slot />
        <div v-if="feedbackState.loadingCount > 0" class="loading-bar" />
      </main>

      <!-- 带自身结算条的页面（商城/选购清单）不重复显示全局页脚 -->
      <Footbar v-if="!route.meta.hideFooter" />

      <TToastHost />
      <DemoConsole />
      <IdleDialog />
    </div>
  </div>
</template>

<style scoped lang="scss">
.viewport {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background:
    radial-gradient(120% 80% at 50% 0%, #131d26 0%, #080d12 46%, #04070a 100%);
}

.stage {
  position: relative;
  flex: none;
  isolation: isolate;
  overflow: hidden;
  background: var(--t-canvas);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.05),
    0 0 0 10px rgba(6, 12, 18, 0.85),
    0 0 0 11px rgba(120, 190, 230, 0.14),
    0 40px 140px rgba(0, 0, 0, 0.7);
  transform-origin: center center;
}

.stage-body {
  position: relative;
  /* 1920 - 导航栏 96 - 页脚 112 */
  height: 1712px;
  overflow: hidden;

  /* 页面自带结算条时收回页脚空间 */
  &.no-footer {
    height: 1812px;
  }
}

.loading-bar {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 40;
  width: 100%;
  height: 3px;
  overflow: hidden;
  background: color-mix(in srgb, var(--t-brand) 12%, transparent);

  &::after {
    position: absolute;
    top: 0;
    left: -30%;
    width: 30%;
    height: 100%;
    content: '';
    background: var(--t-brand);
    animation: loading-slide 1.1s ease-in-out infinite;
  }
}

@keyframes loading-slide {
  0% {
    left: -30%;
  }

  100% {
    left: 100%;
  }
}
</style>
