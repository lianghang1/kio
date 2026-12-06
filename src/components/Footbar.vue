<script setup lang="ts">
import { tenant } from '@/tenant'
import { feedback } from '@/ui/feedback'

/** 呼叫工作人员：现场求助的安全网 */
function callStaff() {
  feedback.info('已通知工作人员', '请留在当前屏幕，工作人员将尽快到达。')
}
</script>

<template>
  <footer class="footbar">
    <button type="button" class="call" @click="callStaff">
      <span class="i-lucide:bell-ring text-[24px]" />
      呼叫工作人员
    </button>

    <div class="hot">
      服务热线（{{ tenant.hotlineTime }}）
      <b class="tnum">{{ tenant.hotline }}</b>
    </div>

    <span class="spacer" />

    <div class="dev">
      <i>身份证读卡器</i>
      <i>扫码器</i>
      <i>凭条打印机</i>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.footbar {
  display: flex;
  flex: none;
  gap: 32px;
  align-items: center;
  height: 112px;
  padding: 0 40px;
  color: #fff;
  background: var(--t-footer);
}

.call {
  display: inline-flex;
  flex: none;
  gap: 12px;
  align-items: center;
  height: 68px;
  padding: 0 30px;
  font-size: 21px;
  font-weight: 600;
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-radius: 16px;
  transition: border-color 0.15s ease, background 0.15s ease;

  &:active {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.6);
  }
}

.hot {
  font-size: 15px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;

  b {
    display: block;
    font-size: 20px;
    font-weight: 600;
    color: #fff;
  }
}

.spacer {
  flex: 1;
}

.dev {
  display: flex;
  flex: none;
  gap: 22px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.55);
  white-space: nowrap;

  i {
    display: flex;
    gap: 8px;
    align-items: center;
    font-style: normal;

    &::before {
      width: 8px;
      height: 8px;
      content: '';
      background: #34d399;
      border-radius: 50%;
    }
  }
}
</style>
