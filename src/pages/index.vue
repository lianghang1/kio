<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { tenant } from '@/tenant'

const router = useRouter()

const infoTiles = [
  {
    area: 'invoice',
    index: '03',
    span: 7,
    title: '电子发票',
    desc: '查询并打印发票版式',
    icon: 'i-lucide:receipt-text',
    to: '/verify?target=invoice',
  },
  {
    area: 'pricing',
    index: '04',
    span: 5,
    title: '收费公示',
    desc: '服务项目与收费标准',
    icon: 'i-lucide:table-2',
    to: '/info/pricing',
  },
  {
    area: 'guide',
    index: '05',
    span: 5,
    title: '办事指南',
    desc: '办理流程与所需材料',
    icon: 'i-lucide:book-open',
    to: '/info/guide',
  },
  {
    area: 'about',
    index: '06',
    span: 7,
    title: '单位介绍',
    desc: '馆区分布与服务承诺',
    icon: 'i-lucide:building-2',
    to: '/info/about',
  },
]

/** 排班入口按馆配置出现：没有档期数据的馆不显示该入口 */
const scheduleTiles = computed(() => {
  const list: Array<{
    area: string
    index: string
    title: string
    desc: string
    icon: string
    to: string
    lanes: Array<{ name: string, from: number, to: number, state: string, time: string }>
  }> = []

  if (tenant.value.features.hallSchedule) {
    list.push({
      area: 'hall',
      index: '07',
      title: '礼厅排班',
      desc: '告别厅与守灵间当日档期',
      icon: 'i-lucide:calendar-range',
      to: '/schedule/hall',
      lanes: [
        {
          name: '松鹤厅',
          from: 9,
          to: 11,
          state: 'busy',
          time: '09:00–11:00',
        },
        {
          name: '安宁厅',
          from: 10,
          to: 12,
          state: 'booked',
          time: '10:00–12:00',
        },
        {
          name: '追思厅',
          from: 13,
          to: 15,
          state: 'busy',
          time: '13:00–15:00',
        },
      ],
    })
  }

  if (tenant.value.features.cremationSchedule) {
    list.push({
      area: 'cremation',
      index: '08',
      title: '火化排班',
      desc: '炉次安排与当前叫号进度',
      icon: 'i-lucide:flame',
      to: '/schedule/cremation',
      lanes: [
        {
          name: '1# 炉',
          from: 8,
          to: 10,
          state: 'busy',
          time: '08:00–10:00',
        },
        {
          name: '2# 炉',
          from: 10,
          to: 12,
          state: 'busy',
          time: '10:00–12:00',
        },
        {
          name: '3# 炉',
          from: 13,
          to: 15,
          state: 'booked',
          time: '13:00–15:00',
        },
      ],
    })
  }

  return list
})

const scheduleSpan = computed(() => (scheduleTiles.value.length === 1
  ? 12
  : 6))

function laneStyle(lane: { from: number, to: number }) {
  const from = 8
  const span = 9
  return {
    left: `${((lane.from - from) / span) * 100}%`,
    width: `${((lane.to - lane.from) / span) * 100}%`,
  }
}

function go(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="home">
    <div class="home-flow">
      <!-- 主入口：业务查询与缴费 -->
      <section class="top">
        <button type="button" class="entry hero tap-scale" @click="go('/verify?target=business')">
          <span class="hero-mesh" aria-hidden="true" />
          <span class="scan-beam" aria-hidden="true" />

          <svg class="hero-art" viewBox="0 0 575 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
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

            <circle cx="575" cy="720" r="260" fill="url(#core-glow)" />

            <g transform="translate(575 720)">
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

            <div class="hero-cta">
              <span class="cta-label">开始查询</span>
              <span class="cta-arrow">
                <span class="i-lucide:arrow-right text-[24px]" />
              </span>
            </div>
          </div>
        </button>

        <!-- 商品服务：与主入口等高的整幅色块 -->
        <button type="button" class="entry mall tap-scale" @click="go('/mall')">
          <span class="mall-mesh" aria-hidden="true" />
          <span class="hero-kicker is-light">02 — 商品与服务</span>

          <span class="mall-head">
            <span class="mall-icon">
              <span class="i-lucide:shopping-bag text-[34px]" />
            </span>
            <span class="mall-title">商品服务</span>
          </span>

          <span class="mall-desc">
            鲜花、寿衣、殡葬用品现场选购，扫码支付后至服务台提货。
          </span>

          <span class="mall-cats">
            <i>鲜花花圈</i>
            <i>寿衣寿被</i>
            <i>骨灰盒</i>
            <i>祭祀用品</i>
          </span>

          <span class="mall-foot">
            <span class="mall-foot-label">进入选购</span>
            <span class="mall-foot-arrow">
              <span class="i-lucide:arrow-right text-[22px]" />
            </span>
          </span>

          <span class="mall-shelves" aria-hidden="true">
            <i /><i /><i /><i /><i />
          </span>
        </button>
      </section>

      <!-- 功能入口：信息类 + 排班类 -->
      <section class="tiles" :class="{ 'has-schedule': scheduleTiles.length > 0 }">
        <button
          v-for="tile in infoTiles"
          :key="tile.area"
          type="button"
          class="entry tile tap-scale"
          :class="`area-${tile.area}`"
          :style="{ gridColumn: `span ${tile.span}` }"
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
          <span v-else class="pricing-rows" aria-hidden="true">
            <i /><i /><i />
          </span>

          <span class="entry-arrow">
            <span class="i-lucide:arrow-up-right text-[22px]" />
          </span>
        </button>

        <button
          v-for="tile in scheduleTiles"
          :key="tile.area"
          type="button"
          class="entry tile schedule-tile tap-scale"
          :class="[`area-${tile.area}`, { 'is-full': scheduleSpan === 12 }]"
          :style="{ gridColumn: `span ${scheduleSpan}` }"
          @click="go(tile.to)"
        >
          <span class="tile-top">
            <span class="tile-icon is-sm">
              <span :class="tile.icon" class="text-[24px]" />
            </span>
            <span class="tile-index">{{ tile.index }}</span>
          </span>

          <span class="tile-body is-schedule">
            <span class="schedule-copy">
              <span class="tile-title">{{ tile.title }}</span>
              <span class="tile-desc">{{ tile.desc }}</span>
            </span>

            <span class="mini-board">
              <span v-for="lane in tile.lanes" :key="lane.name" class="lane">
                <b>{{ lane.name }}</b>
                <i class="track">
                  <em :class="`is-${lane.state}`" :style="laneStyle(lane)" />
                </i>
                <u class="tnum">{{ lane.time }}</u>
              </span>
            </span>
          </span>

          <span class="entry-arrow">
            <span class="i-lucide:arrow-up-right text-[22px]" />
          </span>
        </button>
      </section>

      <!-- 终端状态条：设备就绪 + 服务热线 -->
      <footer class="statusbar">
        <div class="status-left">
          <span class="status-badge">
            <i class="status-live" />终端就绪
          </span>
          <span class="status-divider" />
          <span class="dev"><i />身份证读卡器</span>
          <span class="dev"><i />扫码器</span>
          <span class="dev"><i />凭条打印机</span>
        </div>

        <div class="status-right">
          <span class="hotline-label">服务热线</span>
          <span class="hotline tnum">{{ tenant.hotline }}</span>
          <span class="hotline-time">{{ tenant.hotlineTime }} · 1F 服务台</span>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped lang="scss">
.home {
  height: 100%;
  padding: 24px 40px 36px;
}

.home-flow {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.top {
  display: grid;
  flex: none;
  grid-template-columns: repeat(12, 1fr);
  gap: 20px;
  height: 720px;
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

/* 底部信息区吸底，中间空段留给仪表弧 */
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

/* ---------- 商品服务 ---------- */
.mall {
  grid-column: 8 / 13;
  padding: 34px 32px 30px;
  color: #fff;
  /* 网格 + 光斑 + 墨绿渐变，四层叠出纵深 */
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    radial-gradient(78% 56% at 98% 0%, color-mix(in srgb, var(--t-cyan) 20%, transparent) 0%, transparent 58%),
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

  &::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: '';
    background: linear-gradient(114deg, transparent 40%, rgba(255, 255, 255, 0.1) 47%, rgba(255, 255, 255, 0.02) 52%, transparent 60%);
  }
}

.mall-mesh {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(110% 80% at 100% 100%, #000 0%, transparent 74%);
}

.mall-head {
  position: relative;
  display: flex;
  gap: 14px;
  align-items: center;
  margin-top: 26px;
}

.mall-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  color: rgba(255, 255, 255, 0.92);
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 8px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.mall-title {
  font-size: 48px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.mall-desc {
  position: relative;
  max-width: 300px;
  margin-top: 18px;
  font-size: 20px;
  line-height: 1.62;
  color: rgba(255, 255, 255, 0.7);
}

.mall-cats {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  width: 100%;
  margin-top: 26px;

  i {
    padding: 13px 0;
    font-size: 18px;
    font-style: normal;
    text-align: center;
    color: rgba(255, 255, 255, 0.82);
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 6px;
  }
}

.mall-foot {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 84px;
  padding: 0 16px 0 24px;
  margin-top: auto;
  color: var(--t-brand-deep);
  background: linear-gradient(180deg, #fff 0%, #e9f3ef 100%);
  border-radius: 6px;
  box-shadow:
    0 16px 30px -20px rgba(2, 12, 22, 0.8),
    inset 0 1px 0 #fff;
}

.mall-foot-label {
  font-size: 25px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.mall-foot-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  color: #fff;
  background: var(--t-mall);
  border-radius: 50%;
  box-shadow: 0 6px 14px -8px rgba(2, 12, 22, 0.9);
  transition: transform 0.18s var(--ease-out);
}

.mall:active .mall-foot-arrow {
  transform: translateX(4px);
}

.mall-shelves {
  position: absolute;
  right: 26px;
  bottom: 116px;
  display: flex;
  gap: 6px;
  opacity: 0.34;

  i {
    width: 12px;
    height: 44px;
    background: rgba(255, 255, 255, 0.55);
    border-radius: 2px;
  }

  i:nth-child(2) {
    height: 30px;
  }

  i:nth-child(3) {
    height: 38px;
  }

  i:nth-child(4) {
    height: 24px;
  }

  i:nth-child(5) {
    height: 34px;
  }
}

/* ---------- 功能入口 ---------- */
.tiles {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 20px;
  min-height: 0;

  /* 有排班入口时，末行单独留给排班卡 */
  &.has-schedule {
    grid-template-rows: repeat(2, minmax(0, 1fr)) 300px;
  }
}

/* 信息类入口两列排布，保证标题不被挤成两行 */
.tile {
  grid-column: span 6;
}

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

.area-pricing {
  background-image:
    radial-gradient(90% 80% at 100% 0%, color-mix(in srgb, var(--t-brand) 7%, transparent) 0%, transparent 58%),
    linear-gradient(160deg, color-mix(in srgb, var(--t-brand-soft) 76%, var(--t-surface)) 0%, var(--t-surface) 52%);
}

.area-about {
  background-image:
    radial-gradient(90% 80% at 0% 100%, color-mix(in srgb, var(--t-accent) 6%, transparent) 0%, transparent 56%),
    linear-gradient(200deg, color-mix(in srgb, var(--t-accent-soft) 72%, var(--t-surface)) 0%, var(--t-surface) 50%);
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

.tile-icon.is-sm {
  width: 44px;
  height: 44px;
  border-radius: 7px;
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

/* 标题贴底，上面留给图标与大号水印 */
.tile-body {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-right: 50px;
  margin-top: auto;
}

.tile-title {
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
  right: -10px;
  bottom: 26px;
  font-size: 124px;
  color: var(--t-brand);
  pointer-events: none;
  opacity: 0.045;
  transform: rotate(-8deg);
}

/* 收费公示：图标右侧的三行价目示意 */
.pricing-rows {
  position: absolute;
  top: 36px;
  right: 108px;
  left: 116px;
  display: flex;
  flex-direction: column;
  gap: 11px;

  i {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  i::before {
    width: 55%;
    height: 5px;
    content: '';
    background: color-mix(in srgb, var(--t-line) 88%, transparent);
    border-radius: 3px;
  }

  i::after {
    width: 26%;
    height: 5px;
    margin-left: auto;
    content: '';
    background: linear-gradient(90deg, color-mix(in srgb, var(--t-cyan) 55%, transparent), color-mix(in srgb, var(--t-brand) 26%, transparent));
    border-radius: 3px;
  }

  i:nth-child(2)::before {
    width: 44%;
  }

  i:nth-child(3)::before {
    width: 62%;
  }
}

/* ---------- 排班入口 ---------- */
.schedule-tile {
  background-image:
    radial-gradient(80% 90% at 100% 0%, color-mix(in srgb, var(--t-cyan) 8%, transparent) 0%, transparent 58%),
    linear-gradient(180deg, color-mix(in srgb, var(--t-surface) 99%, #fff) 0%, color-mix(in srgb, var(--t-brand-soft) 46%, var(--t-surface)) 100%);
}

.tile-body.is-schedule {
  gap: 0;
  padding-right: 0;
  margin-top: auto;
}

.schedule-copy {
  display: flex;
  flex-direction: column;
}

/* 只开通一个排班入口时，卡片独占整行：文字左、泳道右 */
.schedule-tile.is-full {
  justify-content: center;
  padding: 26px 36px;
}

.schedule-tile.is-full .tile-body.is-schedule {
  margin-top: 18px;
  flex-direction: row;
  gap: 48px;
  align-items: center;
}

.schedule-tile.is-full .schedule-copy {
  flex: none;
  width: 288px;
}

.schedule-tile.is-full .mini-board {
  flex: 1;
  min-width: 0;
  margin-top: 0;
}

.mini-board {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  margin-top: 16px;
}

.lane {
  display: flex;
  gap: 10px;
  align-items: center;

  b {
    flex: none;
    width: 66px;
    font-size: 15px;
    font-weight: 500;
    color: var(--t-ink-2);
    white-space: nowrap;
  }

  u {
    flex: none;
    width: 92px;
    font-family: var(--font-num);
    font-size: 13px;
    letter-spacing: 0.02em;
    text-decoration: none;
    color: var(--t-muted);
  }
}

.track {
  position: relative;
  flex: 1;
  height: 12px;
  background:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--t-line) 70%, transparent) 0 1px,
      transparent 1px 33.33%
    ),
    color-mix(in srgb, var(--t-surface-2) 90%, transparent);
  border: 1px solid color-mix(in srgb, var(--t-line) 74%, transparent);
  border-radius: 3px;

  em {
    position: absolute;
    top: -1px;
    bottom: -1px;
    border-radius: 3px;

    &.is-busy {
      background: linear-gradient(90deg, var(--t-brand), color-mix(in srgb, var(--t-brand) 70%, var(--t-cyan)));
      box-shadow: 0 0 12px -2px color-mix(in srgb, var(--t-cyan) 60%, transparent);
    }

    &.is-booked {
      background: color-mix(in srgb, var(--t-brand-soft) 70%, transparent);
      border: 1px dashed color-mix(in srgb, var(--t-brand) 46%, transparent);
    }

    &.is-maintain {
      background: repeating-linear-gradient(
        -45deg,
        color-mix(in srgb, var(--t-warn) 26%, transparent) 0 4px,
        transparent 4px 9px
      );
      border: 1px solid color-mix(in srgb, var(--t-warn) 40%, transparent);
    }
  }
}

/* ---------- 终端状态条 ---------- */
.statusbar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 132px;
  padding: 0 34px;
  background:
    radial-gradient(60% 160% at 0% 50%, color-mix(in srgb, var(--t-brand) 6%, transparent) 0%, transparent 62%),
    linear-gradient(180deg, color-mix(in srgb, var(--t-surface) 99%, #fff) 0%, var(--t-surface-2) 100%);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
  box-shadow:
    inset 0 1px 0 var(--t-hairline),
    0 18px 36px -28px rgba(9, 26, 42, 0.6);
}

.status-left {
  display: flex;
  gap: 20px;
  align-items: center;
}

.status-badge {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  padding: 9px 16px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--t-success);
  background: color-mix(in srgb, var(--t-success) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--t-success) 20%, transparent);
  border-radius: 4px;
  white-space: nowrap;
}

.status-live {
  width: 8px;
  height: 8px;
  background: var(--t-success);
  border-radius: 50%;
  box-shadow: 0 0 8px color-mix(in srgb, var(--t-success) 80%, transparent);
  animation: live-blink 3s ease-in-out infinite;
}

@keyframes live-blink {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.35;
  }
}

.status-divider {
  width: 1px;
  height: 30px;
  background: var(--t-line);
}

.dev {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  font-size: 17px;
  color: var(--t-ink-2);
  white-space: nowrap;

  i {
    width: 6px;
    height: 6px;
    background: color-mix(in srgb, var(--t-success) 78%, transparent);
    border-radius: 50%;
  }
}

.status-right {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  align-items: baseline;
  justify-content: flex-end;
  max-width: 420px;
  white-space: nowrap;
}

.hotline-label {
  font-size: 16px;
  letter-spacing: 0.12em;
  color: var(--t-muted);
}

.hotline {
  font-family: var(--font-num);
  font-size: 27px;
  font-weight: 600;
  color: var(--t-ink);
}

.hotline-time {
  width: 100%;
  font-size: 15px;
  text-align: right;
  color: var(--t-muted);
}
</style>
