<script setup lang="ts">
import type { DemoDeviceCase, DemoState } from '@/mock/demo'
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, SwitchRoot, SwitchThumb, ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { computed } from 'vue'
import { useDemoConsole } from '@/composables/useDemoConsole'
import { simulateDevice } from '@/composables/useIdentitySim'
import { demo, resetDemo } from '@/mock/demo'
import { useTerminalStore } from '@/stores/terminal'
import { setFeature, switchTenant, tenant, TENANT_OPTIONS } from '@/tenant'
import { feedback } from '@/ui/feedback'

const { open } = useDemoConsole()
const terminal = useTerminalStore()

const idleText = computed(() => terminal.suspended
  ? '支付中已挂起'
  : `${terminal.remaining}s 后回首页`)

function set<K extends keyof DemoState>(key: K, value: DemoState[K]) {
  demo[key] = value
}

function setDevice(channel: 'card' | 'scan', value: DemoDeviceCase) {
  demo[channel] = value
  simulateDevice(channel, value)
}

function reset() {
  resetDemo()
  switchTenant('indigo')
  terminal.reset()
  feedback.success('演示数据已重置')
}

function triggerIdle() {
  terminal.touch()
  demo.latency = 300
  feedback.warn('已重置无操作计时，等待超时提示')
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="demo-overlay" />
      <DialogContent class="demo-panel" @pointerdown.stop>
        <header class="demo-head">
          <div>
            <DialogTitle class="demo-title">
              演示控制台
            </DialogTitle>
            <p class="demo-note">
              仅用于原型评审，模拟设备、查询、支付与打印的各种结果
            </p>
          </div>
          <DialogClose class="demo-close" aria-label="关闭">
            <span class="i-lucide:x text-[24px]" />
          </DialogClose>
        </header>

        <div class="demo-body scroll-area">
          <section class="demo-section">
            <div class="demo-label">
              身份识别设备 <span>读卡 / 扫码并行监听</span>
            </div>
            <div class="demo-row">
              <span class="demo-key">身份证读卡</span>
              <ToggleGroupRoot type="single" :model-value="demo.card" class="seg" @update:model-value="(v: any) => v && setDevice('card', v)">
                <ToggleGroupItem value="success" class="seg-btn">
                  读卡成功
                </ToggleGroupItem>
                <ToggleGroupItem value="fail" class="seg-btn">
                  读取失败
                </ToggleGroupItem>
                <ToggleGroupItem value="unavailable" class="seg-btn">
                  设备不可用
                </ToggleGroupItem>
              </ToggleGroupRoot>
            </div>
            <div class="demo-row">
              <span class="demo-key">扫码识别</span>
              <ToggleGroupRoot type="single" :model-value="demo.scan" class="seg" @update:model-value="(v: any) => v && setDevice('scan', v)">
                <ToggleGroupItem value="success" class="seg-btn">
                  扫码成功
                </ToggleGroupItem>
                <ToggleGroupItem value="fail" class="seg-btn">
                  识别失败
                </ToggleGroupItem>
                <ToggleGroupItem value="unavailable" class="seg-btn">
                  设备不可用
                </ToggleGroupItem>
              </ToggleGroupRoot>
            </div>
          </section>

          <section class="demo-section">
            <div class="demo-label">
              业务查询结果 <span>0 / 1 / 多条的分流</span>
            </div>
            <div class="demo-row">
              <span class="demo-key">关联业务条数</span>
              <ToggleGroupRoot type="single" :model-value="String(demo.businessCount)" class="seg" @update:model-value="(v: any) => v && set('businessCount', Number(v) as 0 | 1 | 3)">
                <ToggleGroupItem value="0" class="seg-btn">
                  0 条
                </ToggleGroupItem>
                <ToggleGroupItem value="1" class="seg-btn">
                  1 条
                </ToggleGroupItem>
                <ToggleGroupItem value="3" class="seg-btn">
                  3 条
                </ToggleGroupItem>
              </ToggleGroupRoot>
            </div>
            <div class="demo-row">
              <span class="demo-key">查询服务异常</span>
              <SwitchRoot :model-value="demo.queryError" class="switch" @update:model-value="(v: boolean) => set('queryError', v)">
                <SwitchThumb class="switch-thumb" />
              </SwitchRoot>
            </div>
          </section>

          <section class="demo-section">
            <div class="demo-label">
              电子发票结果
            </div>
            <ToggleGroupRoot type="single" :model-value="demo.invoice" class="seg" @update:model-value="(v: any) => v && set('invoice', v)">
              <ToggleGroupItem value="many" class="seg-btn">
                多张
              </ToggleGroupItem>
              <ToggleGroupItem value="one" class="seg-btn">
                1 张
              </ToggleGroupItem>
              <ToggleGroupItem value="none" class="seg-btn">
                无记录
              </ToggleGroupItem>
              <ToggleGroupItem value="syncing" class="seg-btn">
                尚未同步
              </ToggleGroupItem>
            </ToggleGroupRoot>
          </section>

          <section class="demo-section">
            <div class="demo-label">
              支付结果 <span>统一支付页共用</span>
            </div>
            <ToggleGroupRoot type="single" :model-value="demo.pay" class="seg" @update:model-value="(v: any) => v && set('pay', v)">
              <ToggleGroupItem value="auto" class="seg-btn">
                自动（4s）
              </ToggleGroupItem>
              <ToggleGroupItem value="success" class="seg-btn">
                立即成功
              </ToggleGroupItem>
              <ToggleGroupItem value="fail" class="seg-btn">
                支付失败
              </ToggleGroupItem>
              <ToggleGroupItem value="timeout" class="seg-btn">
                超时确认
              </ToggleGroupItem>
              <ToggleGroupItem value="pending" class="seg-btn">
                一直等待
              </ToggleGroupItem>
            </ToggleGroupRoot>
            <div class="demo-row">
              <span class="demo-key">打印结果</span>
              <ToggleGroupRoot type="single" :model-value="demo.print" class="seg" @update:model-value="(v: any) => v && set('print', v)">
                <ToggleGroupItem value="success" class="seg-btn">
                  打印成功
                </ToggleGroupItem>
                <ToggleGroupItem value="fail" class="seg-btn">
                  打印失败
                </ToggleGroupItem>
              </ToggleGroupRoot>
            </div>
          </section>

          <section class="demo-section">
            <div class="demo-label">
              商品状态 <span>验证支付前二次校验</span>
            </div>
            <div class="demo-row">
              <span class="demo-key">部分商品价格变动</span>
              <SwitchRoot :model-value="demo.priceDrift" class="switch" @update:model-value="(v: boolean) => set('priceDrift', v)">
                <SwitchThumb class="switch-thumb" />
              </SwitchRoot>
            </div>
            <div class="demo-row">
              <span class="demo-key">百合花束售罄</span>
              <SwitchRoot :model-value="demo.soldOut" class="switch" @update:model-value="(v: boolean) => set('soldOut', v)">
                <SwitchThumb class="switch-thumb" />
              </SwitchRoot>
            </div>
          </section>

          <section class="demo-section">
            <div class="demo-label">
              功能入口 <span>按馆配置，关闭后首页不出现该入口</span>
            </div>
            <div class="demo-row">
              <span class="demo-key">礼厅排班</span>
              <SwitchRoot :model-value="tenant.features.hallSchedule" class="switch" @update:model-value="(v: boolean) => setFeature('hallSchedule', v)">
                <SwitchThumb class="switch-thumb" />
              </SwitchRoot>
            </div>
            <div class="demo-row">
              <span class="demo-key">火化排班</span>
              <SwitchRoot :model-value="tenant.features.cremationSchedule" class="switch" @update:model-value="(v: boolean) => setFeature('cremationSchedule', v)">
                <SwitchThumb class="switch-thumb" />
              </SwitchRoot>
            </div>
            <p class="demo-hint">
              关闭后入口从首页移除；直接访问 /schedule/hall 或 /schedule/cremation 会显示「本馆未开通」。
            </p>
          </section>

          <section class="demo-section">
            <div class="demo-label">
              租户主题 <span>当前：{{ tenant.name }}</span>
            </div>
            <ToggleGroupRoot type="single" :model-value="tenant.id" class="seg" @update:model-value="(v: any) => v && switchTenant(v)">
              <ToggleGroupItem v-for="item in TENANT_OPTIONS" :key="item.id" :value="item.id" class="seg-btn">
                {{ item.label }}
              </ToggleGroupItem>
            </ToggleGroupRoot>
          </section>

          <section class="demo-section">
            <div class="demo-label">
              会话计时 <span>{{ idleText }}</span>
            </div>
            <div class="demo-row">
              <span class="demo-key">无操作阈值</span>
              <span class="demo-value">{{ terminal.idleSeconds }} 秒（{{ terminal.warnSeconds }} 秒前提示）</span>
            </div>
            <button type="button" class="demo-link" @click="triggerIdle">
              重置计时，从 0 开始等待超时
            </button>
          </section>
        </div>

        <footer class="demo-foot">
          <button type="button" class="demo-reset" @click="reset">
            重置演示数据
          </button>
          <DialogClose class="demo-done">
            完成
          </DialogClose>
        </footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped lang="scss">
.demo-overlay {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(6, 14, 22, 0.5);
  backdrop-filter: blur(3px);
}

.demo-panel {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 96;
  display: flex;
  flex-direction: column;
  width: 880px;
  max-height: 1560px;
  background: var(--t-surface);
  border-radius: 12px;
  box-shadow: var(--shadow-float);
  transform: translate(-50%, -50%);
  animation: demo-in 0.2s var(--ease-out);
}

.demo-head {
  display: flex;
  flex: none;
  align-items: flex-start;
  justify-content: space-between;
  padding: 28px 32px 20px;
  border-bottom: 1px solid var(--t-line);
}

.demo-title {
  font-size: 32px;
  font-weight: 600;
  color: var(--t-ink);
}

.demo-note {
  margin-top: 6px;
  font-size: 19px;
  color: var(--t-muted);
}

.demo-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  color: var(--t-muted);
  border-radius: 6px;

  &:active {
    background: var(--t-surface-2);
  }
}

.demo-body {
  flex: 1;
  padding: 8px 32px 24px;
  overflow-y: auto;
}

.demo-section {
  padding: 20px 0;
  border-bottom: 1px dashed var(--t-line);

  &:last-child {
    border-bottom: 0;
  }
}

.demo-label {
  display: flex;
  gap: 12px;
  align-items: baseline;
  margin-bottom: 14px;
  font-size: 21px;
  font-weight: 600;
  color: var(--t-ink);

  span {
    font-size: 17px;
    font-weight: 400;
    color: var(--t-muted);
  }
}

.demo-row {
  display: flex;
  gap: 16px;
  align-items: center;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
}

.demo-key {
  flex: none;
  width: 190px;
  font-size: 19px;
  color: var(--t-ink-2);
}

.demo-value {
  font-size: 19px;
  color: var(--t-muted);
}

.seg {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.seg-btn {
  height: 54px;
  padding: 0 16px;
  font-size: 18px;
  color: var(--t-ink-2);
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: 6px;

  &[data-state='on'] {
    color: #fff;
    background: var(--t-brand);
    border-color: var(--t-brand);
  }
}

.switch {
  position: relative;
  width: 64px;
  height: 36px;
  background: var(--t-line);
  border-radius: 999px;
  transition: background 0.18s ease;

  &[data-state='checked'] {
    background: var(--t-accent);
  }
}

.switch-thumb {
  display: block;
  width: 28px;
  height: 28px;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transform: translateX(4px);
  transition: transform 0.18s var(--ease-out);

  &[data-state='checked'] {
    transform: translateX(32px);
  }
}

.demo-link {
  padding: 10px 0;
  font-size: 19px;
  color: var(--t-brand);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.demo-hint {
  margin-top: 12px;
  font-size: 16px;
  line-height: 1.55;
  color: var(--t-muted);
}

.demo-foot {
  display: flex;
  flex: none;
  gap: 16px;
  justify-content: space-between;
  padding: 20px 32px 26px;
  border-top: 1px solid var(--t-line);
}

.demo-reset {
  height: 64px;
  padding: 0 22px;
  font-size: 21px;
  color: var(--t-danger);
  border: 1px solid color-mix(in srgb, var(--t-danger) 24%, transparent);
  border-radius: 6px;
}

.demo-done {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 180px;
  height: 64px;
  padding: 0 28px;
  font-size: 22px;
  color: #fff;
  background: var(--t-brand-deep);
  border-radius: 6px;
}

@keyframes demo-in {
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.99);
  }
}
</style>
