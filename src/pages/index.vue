<script setup lang="ts">
import { useRouter } from 'vue-router'
import { tenant } from '@/tenant'

const router = useRouter()

const infoTiles = [
  {
    area: 'progress',
    index: '04',
    title: '业务进度查询',
    desc: '凭业务单号查询办理进度',
    icon: 'i-lucide:route',
    to: '/info/progress',
  },
  {
    area: 'invoice',
    index: '05',
    title: '电子发票',
    desc: '查看与打印',
    icon: 'i-lucide:receipt-text',
    to: '/verify?target=invoice',
  },
  {
    area: 'pricing',
    index: '06',
    title: '收费公示',
    desc: '服务收费项目与标准',
    icon: 'i-lucide:table-2',
    to: '/info/pricing',
  },
  {
    area: 'services',
    index: '07',
    title: '服务项目',
    desc: '馆内服务内容一览',
    icon: 'i-lucide:layers',
    to: '/info/services',
  },
  {
    area: 'guide',
    index: '08',
    title: '办事指南',
    desc: '办理流程与所需材料',
    icon: 'i-lucide:book-open',
    to: '/info/guide',
  },
  {
    area: 'about',
    index: '09',
    title: '服务介绍',
    desc: '馆区与服务能力',
    icon: 'i-lucide:info',
    to: '/info/about',
  },
  {
    area: 'policy',
    index: '10',
    title: '政策法规',
    desc: '殡葬管理规定',
    icon: 'i-lucide:scale',
    to: '/info/policy',
  },
]

function go(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="home">
    <div class="home-grid">
      <!-- 主入口：业务查询与缴费 -->
      <button type="button" class="entry hero tap-scale" @click="go('/verify?target=business')">
        <span class="hero-mesh" aria-hidden="true" />
        <span class="scan-beam" aria-hidden="true" />

        <svg class="hero-art" viewBox="0 0 575 740" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="ring-fade" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stop-color="#7fe4fa" stop-opacity="0" />
              <stop offset="36%" stop-color="#7fe4fa" stop-opacity="0.5" />
              <stop offset="100%" stop-color="#7fe4fa" stop-opacity="0.06" />
            </linearGradient>
            <radialGradient id="core-glow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stop-color="#7fe4fa" stop-opacity="0.3" />
              <stop offset="100%" stop-color="#7fe4fa" stop-opacity="0" />
            </radialGradient>
          </defs>

          <circle cx="575" cy="740" r="260" fill="url(#core-glow)" />

          <g transform="translate(575 740)">
            <circle r="150" fill="none" stroke="url(#ring-fade)" stroke-width="1" opacity="0.7" />
            <circle r="230" fill="none" stroke="url(#ring-fade)" stroke-width="1" opacity="0.9" />
            <circle r="310" fill="none" stroke="url(#ring-fade)" stroke-width="1" opacity="0.75" />
            <circle r="390" fill="none" stroke="url(#ring-fade)" stroke-width="1" opacity="0.5" />

            <g class="ticks">
              <line
                v-for="n in 90"
                :key="n"
                :class="{ 'is-major': n % 5 === 0 }"
                y1="-390"
                :y2="n % 5 === 0 ? -408 : -398"
                :transform="`rotate(${n * 4})`"
              />
            </g>

            <circle r="96" fill="none" stroke="#7fe4fa" stroke-opacity="0.24" stroke-width="1" stroke-dasharray="2 12" />
          </g>
        </svg>

        <span class="hero-kicker">01 — 业务办理</span>
        <h1 class="hero-title">
          业务查询<br>与缴费
        </h1>
        <p class="hero-desc">
          凭身份证查询待缴费用，核对明细后现场完成支付。
        </p>
        <div class="hero-channels">
          <span>身份证读卡</span>
          <i />
          <span>扫码识别</span>
          <i />
          <span>手工输入</span>
        </div>

        <div class="hero-meta">
          <div class="hero-flow">
            <span class="flow-step"><i>01</i>身份核验</span>
            <span class="flow-line" />
            <span class="flow-step"><i>02</i>明细核对</span>
            <span class="flow-line" />
            <span class="flow-step"><i>03</i>扫码支付</span>
          </div>

          <div class="hero-devices">
            <span class="device"><i class="device-dot" />读卡器就绪</span>
            <span class="device"><i class="device-dot" />扫码器就绪</span>
            <span class="device"><i class="device-dot" />凭条打印机就绪</span>
          </div>
        </div>

        <div class="hero-cta">
          <span class="cta-label">开始查询</span>
          <span class="cta-arrow">
            <span class="i-lucide:arrow-right text-[24px]" />
          </span>
        </div>
      </button>

      <!-- 右侧：商品服务 + 预约办理 -->
      <div class="col-right">
        <button type="button" class="entry mall tap-scale" @click="go('/mall')">
          <span class="hero-kicker is-light">02 — 商品与服务</span>
          <span class="i-lucide:shopping-bag mall-icon" />
          <span class="mall-title">商品服务</span>
          <span class="mall-desc">鲜花、寿衣、殡葬用品现场选购</span>
          <span class="mall-shelves" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
          <span class="entry-arrow is-light">
            <span class="i-lucide:arrow-up-right text-[24px]" />
          </span>
        </button>

        <button type="button" class="entry appoint tap-scale" @click="go('/info/appointment')">
          <span class="kicker">03 — 到馆预约</span>
          <span class="appoint-icon">
            <span class="i-lucide:calendar-check text-[30px]" />
          </span>
          <span class="appoint-title">预约办理</span>
          <span class="appoint-desc">告别厅、守灵间与仪式时段预约</span>
          <span class="entry-arrow">
            <span class="i-lucide:arrow-up-right text-[24px]" />
          </span>
        </button>
      </div>

      <!-- 信息类入口 -->
      <button
        v-for="tile in infoTiles"
        :key="tile.area"
        type="button"
        class="entry tile tap-scale"
        :class="`area-${tile.area}`"
        @click="go(tile.to)"
      >
        <span class="tile-top">
          <span class="tile-icon">
            <span :class="tile.icon" class="text-[28px]" />
          </span>
          <span class="tile-index">{{ tile.index }}</span>
        </span>
        <span class="tile-body">
          <span class="tile-title">{{ tile.title }}</span>
          <span class="tile-desc">{{ tile.desc }}</span>
        </span>
        <span v-if="tile.area !== 'pricing'" :class="tile.icon" class="tile-ghost" aria-hidden="true" />
        <span v-if="tile.area === 'pricing'" class="pricing-rows" aria-hidden="true">
          <i /><i /><i />
        </span>
        <span class="entry-arrow">
          <span class="i-lucide:arrow-up-right text-[22px]" />
        </span>
      </button>

      <!-- 人工服务 -->
      <button type="button" class="entry staff tap-scale" @click="go('/info/staff')">
        <span class="staff-left">
          <span class="staff-icon">
            <span class="i-lucide:headset text-[34px]" />
          </span>
          <span>
            <span class="staff-kicker">11 — 现场协助</span>
            <span class="staff-title">人工服务</span>
            <span class="staff-desc">操作遇到困难时，可呼叫现场工作人员协助办理</span>
          </span>
        </span>
        <span class="staff-right">
          <span class="staff-hotline-label">服务热线</span>
          <span class="staff-hotline tnum">{{ tenant.hotline }}</span>
          <span class="staff-time">{{ tenant.hotlineTime }}</span>
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.home {
  height: 100%;
  padding: 24px 40px 36px;
}

.home-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: 740px 320px 280px 340px;
  gap: 24px 20px;
  height: 1752px;
}

/* ---------- 卡片基础：玻璃面 + 内高光 + 仪器角标 ---------- */
.entry {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  overflow: hidden;
  text-align: left;
  background:
    radial-gradient(88% 70% at 104% 108%, color-mix(in srgb, var(--t-brand) 7%, transparent) 0%, transparent 62%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--t-surface) 98%, #fff) 0%,
      color-mix(in srgb, var(--t-surface) 96%, var(--t-canvas)) 100%
    );
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
  box-shadow:
    inset 0 1px 0 var(--t-hairline),
    0 1px 2px rgba(9, 26, 42, 0.05),
    0 22px 44px -26px rgba(9, 26, 42, 0.52);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;

  &::before {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 2;
    width: 18px;
    height: 18px;
    content: '';
    pointer-events: none;
    border-top: 2px solid color-mix(in srgb, var(--t-brand) 46%, transparent);
    border-left: 2px solid color-mix(in srgb, var(--t-brand) 46%, transparent);
    border-top-left-radius: var(--t-radius);
  }

  &:active {
    border-color: color-mix(in srgb, var(--t-brand) 42%, var(--t-line));
    box-shadow:
      inset 0 1px 0 var(--t-hairline),
      0 2px 6px rgba(9, 26, 42, 0.05),
      0 26px 48px -28px color-mix(in srgb, var(--t-brand) 52%, transparent);
  }
}

/* ---------- 主入口 ---------- */
.hero {
  grid-row: 1;
  grid-column: 1 / 8;
  justify-content: flex-start;
  padding: 44px 40px 36px;
  color: #fff;
  background:
    radial-gradient(64% 48% at 80% 90%, color-mix(in srgb, var(--t-cyan) 30%, transparent) 0%, transparent 62%),
    radial-gradient(130% 96% at -4% -8%, color-mix(in srgb, var(--t-brand) 62%, transparent) 0%, transparent 58%),
    linear-gradient(
      158deg,
      color-mix(in srgb, var(--t-brand-deep) 88%, #000) 0%,
      var(--t-brand-deep) 44%,
      color-mix(in srgb, var(--t-brand) 74%, #000) 100%
    );
  border-color: color-mix(in srgb, var(--t-cyan) 32%, transparent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    inset 0 0 90px -40px rgba(92, 220, 248, 0.4),
    0 30px 68px -38px rgba(6, 22, 38, 0.95);

  &::before {
    width: 22px;
    height: 22px;
    border-color: color-mix(in srgb, var(--t-cyan) 78%, transparent);
    border-width: 2px;
  }

  /* 取景框：四角短刻线，替代整圈描边 */
  &::after {
    position: absolute;
    inset: 16px;
    pointer-events: none;
    content: '';
    background:
      linear-gradient(#fff, #fff) left top / 26px 1px no-repeat,
      linear-gradient(#fff, #fff) left top / 1px 26px no-repeat,
      linear-gradient(#fff, #fff) right top / 26px 1px no-repeat,
      linear-gradient(#fff, #fff) right top / 1px 26px no-repeat,
      linear-gradient(#fff, #fff) left bottom / 26px 1px no-repeat,
      linear-gradient(#fff, #fff) left bottom / 1px 26px no-repeat,
      linear-gradient(#fff, #fff) right bottom / 26px 1px no-repeat,
      linear-gradient(#fff, #fff) right bottom / 1px 26px no-repeat;
    opacity: 0.4;
  }

  &:active {
    border-color: color-mix(in srgb, var(--t-cyan) 46%, transparent);
  }
}

/* 网格纹理：向右下渐隐，避免压住文字 */
.hero-mesh {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(122, 216, 242, 0.11) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(122, 216, 242, 0.11) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: radial-gradient(120% 100% at 92% 100%, #000 0%, transparent 72%);
}

.hero-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  mask-image: linear-gradient(to top, #000 0%, #000 64%, rgba(0, 0, 0, 0.45) 84%, transparent 98%);

  .ticks line {
    stroke: #7fe4fa;
    stroke-width: 1;
    stroke-opacity: 0.38;

    &.is-major {
      stroke-width: 1.5;
      stroke-opacity: 0.82;
    }
  }
}

.hero-kicker {
  position: relative;
  display: inline-flex;
  gap: 12px;
  align-items: center;
  font-family: var(--font-num);
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.18em;
  color: var(--t-gold);

  &::before {
    width: 26px;
    height: 1px;
    content: '';
    background: currentColor;
    opacity: 0.55;
  }

  &.is-light {
    color: rgba(255, 255, 255, 0.62);
    letter-spacing: 0.14em;
  }
}

.hero-title {
  position: relative;
  margin-top: 32px;
  font-size: 84px;
  font-weight: 600;
  line-height: 1.14;
  letter-spacing: -0.01em;
}

.hero-desc {
  position: relative;
  max-width: 384px;
  margin-top: 24px;
  font-size: 23px;
  line-height: 1.62;
  color: rgba(255, 255, 255, 0.68);
}

.hero-channels {
  position: relative;
  display: flex;
  gap: 14px;
  align-items: center;
  margin-top: 20px;
  font-size: 18px;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.48);

  i {
    width: 3px;
    height: 3px;
    background: rgba(95, 216, 242, 0.55);
    border-radius: 50%;
  }
}

/* 底部信息区整体吸底，中间空段留给仪表弧 */
.hero-meta {
  position: relative;
  width: 100%;
  margin-top: auto;
}

.hero-flow {
  position: relative;
  display: flex;
  gap: 12px;
  align-items: center;
}

.devices {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}

.hero-devices {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.device {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  height: 34px;
  padding: 0 12px;
  font-size: 15px;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.62);
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 4px;
  backdrop-filter: blur(4px);
}

.device-dot {
  width: 6px;
  height: 6px;
  background: #4ad6a8;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(74, 214, 168, 0.85);
  animation: device-blink 3.2s ease-in-out infinite;
}

.device:nth-child(2) .device-dot {
  animation-delay: 0.6s;
}

.device:nth-child(3) .device-dot {
  animation-delay: 1.2s;
}

@keyframes device-blink {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.4;
  }
}

.flow-step {
  display: flex;
  gap: 7px;
  align-items: baseline;
  font-size: 17px;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.5);

  i {
    font-family: var(--font-num);
    font-size: 13px;
    font-style: normal;
    letter-spacing: 0.06em;
    color: var(--t-gold);
  }
}

.flow-line {
  width: 22px;
  height: 1px;
  background: linear-gradient(90deg, rgba(95, 216, 242, 0.4), rgba(255, 255, 255, 0.1));
}

.hero-cta {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 92px;
  padding: 0 18px 0 30px;
  margin-top: 22px;
  font-size: 29px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--t-brand-deep);
  background: linear-gradient(180deg, #fff 0%, #ecf4fa 100%);
  border-radius: 8px;
  box-shadow:
    0 16px 34px -18px rgba(2, 12, 22, 0.75),
    0 0 0 1px color-mix(in srgb, var(--t-cyan) 22%, transparent),
    inset 0 1px 0 #fff;

  &::before {
    position: absolute;
    top: 18px;
    bottom: 18px;
    left: 0;
    width: 4px;
    content: '';
    background: linear-gradient(180deg, #5fd8f2, var(--t-brand));
    border-radius: 0 4px 4px 0;
  }
}

.cta-label {
  position: relative;
}

.cta-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  color: #fff;
  background: linear-gradient(
    160deg,
    color-mix(in srgb, var(--t-brand) 78%, #fff) 0%,
    color-mix(in srgb, var(--t-brand-deep) 92%, #000) 100%
  );
  border-radius: 50%;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.25),
    0 8px 18px -10px rgba(4, 18, 32, 0.9);
  transition: transform 0.18s var(--ease-out);
}

.hero:active .cta-arrow {
  transform: translateX(4px);
}

.hero:active .hero-cta {
  background: linear-gradient(180deg, #f6fbfe 0%, #e2eef7 100%);
}

/* ---------- 右侧两入口 ---------- */
.col-right {
  display: flex;
  flex-direction: column;
  gap: 24px;
  grid-row: 1;
  grid-column: 8 / 13;
}

.mall {
  flex: 1;
  padding: 34px 32px;
  color: #fff;
  /* 网格 + 双光斑 + 墨绿渐变，四层叠出纵深 */
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    radial-gradient(78% 66% at 98% 2%, color-mix(in srgb, var(--t-cyan) 20%, transparent) 0%, transparent 58%),
    linear-gradient(
      158deg,
      color-mix(in srgb, var(--t-mall) 82%, var(--t-brand-deep)) 0%,
      var(--t-mall) 100%
    );
  background-size: 40px 40px, 40px 40px, 100% 100%, 100% 100%;
  border-color: color-mix(in srgb, var(--t-accent) 55%, #fff);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    0 22px 48px -30px color-mix(in srgb, var(--t-accent) 75%, #000);

  &::before {
    border-color: rgba(255, 255, 255, 0.62);
  }
}

.mall::after {
  position: absolute;
  inset: 0;
  pointer-events: none;
  content: '';
  background: linear-gradient(114deg, transparent 40%, rgba(255, 255, 255, 0.1) 47%, rgba(255, 255, 255, 0.02) 52%, transparent 60%);
}

.mall-icon {
  position: relative;
  margin-top: 26px;
  font-size: 40px;
  color: rgba(255, 255, 255, 0.9);
  filter: drop-shadow(0 0 12px rgba(146, 244, 214, 0.45));
}

.mall-title {
  margin-top: 16px;
  font-size: 47px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.mall-desc {
  margin-top: 10px;
  font-size: 21px;
  color: rgba(255, 255, 255, 0.72);
}

.mall-shelves {
  position: absolute;
  right: 92px;
  bottom: 30px;
  display: flex;
  gap: 7px;

  i {
    width: 18px;
    height: 56px;
    background: rgba(255, 255, 255, 0.16);
    border-radius: 2px;
  }

  i:nth-child(2) {
    height: 42px;
  }

  i:nth-child(3) {
    height: 50px;
  }

  i:nth-child(4) {
    height: 34px;
  }
}

.appoint {
  flex: 1;
  padding: 30px 32px;
  /* 右下角点阵，暗示"时段格子" */
  background-image:
    radial-gradient(circle at 106% 116%, color-mix(in srgb, var(--t-brand) 16%, transparent) 0 1.4px, transparent 1.4px),
    linear-gradient(150deg, color-mix(in srgb, var(--t-brand-soft) 88%, #fff) 0%, var(--t-surface) 64%);
  background-size: 26px 26px, 100% 100%;
}

.appoint-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-top: 18px;
  color: var(--t-brand);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--t-surface) 94%, #fff),
    color-mix(in srgb, var(--t-brand-soft) 54%, var(--t-surface))
  );
  border: 1px solid color-mix(in srgb, var(--t-brand) 16%, transparent);
  border-radius: 8px;
  box-shadow:
    inset 0 1px 0 var(--t-hairline),
    0 6px 14px -10px color-mix(in srgb, var(--t-brand) 70%, transparent);
}

.appoint-title {
  margin-top: 16px;
  font-size: 42px;
  font-weight: 600;
  color: var(--t-ink);
}

.appoint-desc {
  margin-top: 8px;
  font-size: 20px;
  line-height: 1.5;
  color: var(--t-muted);
}

/* ---------- 信息类入口 ---------- */
.tile {
  justify-content: flex-start;
  padding: 26px 28px 30px;

  /* 顶部光带：按下时点亮 */
  &::after {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    height: 2px;
    content: '';
    background: linear-gradient(90deg, color-mix(in srgb, var(--t-cyan) 70%, transparent) 0%, transparent 76%);
    opacity: 0;
    transition: opacity 0.18s ease;
  }

  &:active::after {
    opacity: 1;
  }
}

.area-progress {
  grid-row: 2;
  grid-column: 1 / 5;
}

.area-invoice {
  grid-row: 2;
  grid-column: 5 / 8;
  padding: 24px 24px;
}

.area-pricing {
  grid-row: 2;
  grid-column: 8 / 13;
  background-image:
    radial-gradient(90% 80% at 100% 0%, color-mix(in srgb, var(--t-brand) 7%, transparent) 0%, transparent 58%),
    linear-gradient(160deg, color-mix(in srgb, var(--t-brand-soft) 76%, var(--t-surface)) 0%, var(--t-surface) 52%);
}

.area-services {
  grid-row: 3;
  grid-column: 1 / 5;
}

.area-guide {
  grid-row: 3;
  grid-column: 5 / 9;
}

.area-about {
  grid-row: 3;
  grid-column: 9 / 13;
  background-image:
    radial-gradient(90% 80% at 0% 100%, color-mix(in srgb, var(--t-accent) 6%, transparent) 0%, transparent 56%),
    linear-gradient(200deg, color-mix(in srgb, var(--t-accent-soft) 72%, var(--t-surface)) 0%, var(--t-surface) 50%);
}

.area-policy {
  grid-row: 4;
  grid-column: 1 / 4;
  padding: 26px 24px;
}

.pricing-rows {
  position: absolute;
  right: 28px;
  bottom: 82px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 170px;

  i {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  i::before {
    width: 104px;
    height: 5px;
    content: '';
    background: color-mix(in srgb, var(--t-line) 88%, transparent);
    border-radius: 3px;
  }

  i::after {
    width: 42px;
    height: 5px;
    margin-left: auto;
    content: '';
    background: linear-gradient(90deg, color-mix(in srgb, var(--t-cyan) 55%, transparent), color-mix(in srgb, var(--t-brand) 26%, transparent));
    border-radius: 3px;
  }

  i:nth-child(2)::before {
    width: 82px;
  }

  i:nth-child(3)::before {
    width: 118px;
  }
}

.tile-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.tile-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  color: var(--t-brand);
  background: linear-gradient(160deg, color-mix(in srgb, var(--t-brand-soft) 90%, #fff) 0%, var(--t-brand-soft) 100%);
  border: 1px solid color-mix(in srgb, var(--t-brand) 12%, transparent);
  border-radius: 8px;
  box-shadow:
    inset 0 1px 0 #fff,
    0 6px 14px -12px color-mix(in srgb, var(--t-brand) 80%, transparent);
}

.tile-index {
  font-family: var(--font-num);
  font-size: 16px;
  letter-spacing: 0.14em;
  color: color-mix(in srgb, var(--t-muted) 78%, transparent);

  &::before {
    display: inline-block;
    width: 12px;
    height: 1px;
    margin-right: 8px;
    vertical-align: 5px;
    content: '';
    background: currentColor;
    opacity: 0.6;
  }
}

.tile-body {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-right: 50px;
  margin-top: 30px;
}

.tile-title {
  margin-top: 0;
  font-size: 32px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: 0.01em;
  color: var(--t-ink);
}

.tile-desc {
  margin-top: 8px;
  font-size: 19px;
  line-height: 1.45;
  color: var(--t-muted);
}

/* 大号图标水印：从卡片右下角溢出，填补留白并强化识别 */
.tile-ghost {
  position: absolute;
  right: -6px;
  bottom: -4px;
  font-size: 112px;
  color: var(--t-brand);
  pointer-events: none;
  opacity: 0.04;
  transform: rotate(-8deg);
}

.area-invoice .tile-title,
.area-policy .tile-title {
  font-size: 30px;
}

.area-invoice .tile-desc,
.area-policy .tile-desc {
  font-size: 18px;
}

/* ---------- 人工服务 ---------- */
.staff {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  grid-row: 4;
  grid-column: 4 / 13;
  padding: 34px 38px;
  background-image:
    radial-gradient(58% 120% at 102% 52%, color-mix(in srgb, var(--t-brand) 13%, transparent) 0%, transparent 64%),
    linear-gradient(110deg, var(--t-surface) 0%, var(--t-surface) 56%, color-mix(in srgb, var(--t-brand-soft) 72%, #fff) 100%);
}

.staff-left {
  display: flex;
  flex: 1;
  gap: 22px;
  align-items: center;
  min-width: 0;
  max-width: 420px;
}

.staff-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 68px;
  height: 68px;
  color: #fff;
  background: radial-gradient(circle at 34% 26%, #2f729e 0%, var(--t-brand-deep) 72%);
  border-radius: 50%;
  box-shadow:
    0 0 0 6px color-mix(in srgb, var(--t-brand) 7%, transparent),
    0 12px 26px -14px rgba(6, 22, 38, 0.8);
}

.staff-kicker {
  display: block;
  font-family: var(--font-num);
  font-size: 17px;
  letter-spacing: 0.14em;
  color: var(--t-gold);
}

.staff-title {
  display: block;
  margin-top: 6px;
  font-size: 40px;
  font-weight: 600;
  color: var(--t-ink);
}

.staff-desc {
  display: block;
  margin-top: 8px;
  font-size: 19px;
  line-height: 1.5;
  color: var(--t-muted);
}

.staff-right {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  padding-right: 8px;
}

.staff-hotline-label {
  font-size: 16px;
  letter-spacing: 0.12em;
  color: var(--t-muted);
}

.staff-hotline {
  margin-top: 4px;
  font-family: var(--font-num);
  font-size: 36px;
  font-weight: 600;
  letter-spacing: 0;
  color: var(--t-ink);
  white-space: nowrap;
}

.staff-time {
  margin-top: 2px;
  font-size: 18px;
  color: var(--t-muted);
}

.entry-arrow {
  position: absolute;
  right: 24px;
  bottom: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--t-brand);
  background: color-mix(in srgb, var(--t-surface) 94%, #fff);
  border: 1px solid var(--t-line);
  border-radius: 50%;
  box-shadow:
    inset 0 1px 0 var(--t-hairline),
    0 6px 14px -8px rgba(9, 26, 42, 0.5);
  transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease;

  &.is-light {
    color: #fff;
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.38);
    backdrop-filter: blur(6px);
  }
}

.entry:active .entry-arrow {
  border-color: color-mix(in srgb, var(--t-brand) 45%, var(--t-line));
  transform: translate(2px, -2px);
}

.kicker {
  font-family: var(--font-num);
  font-size: 17px;
  letter-spacing: 0.16em;
  color: var(--t-muted);
}
</style>
