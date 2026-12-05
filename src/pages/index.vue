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
        <svg class="hero-art" viewBox="0 0 420 520" aria-hidden="true">
          <defs>
            <linearGradient id="arc-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#D8B97E" stop-opacity="0.55" />
              <stop offset="100%" stop-color="#D8B97E" stop-opacity="0" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#arc-gold)" stroke-width="1.2">
            <circle cx="338" cy="436" r="104" />
            <circle cx="338" cy="436" r="152" />
            <circle cx="338" cy="436" r="200" />
            <circle cx="338" cy="436" r="248" />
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

        <div class="hero-flow">
          <span class="flow-step"><i>01</i>身份核验</span>
          <span class="flow-line" />
          <span class="flow-step"><i>02</i>明细核对</span>
          <span class="flow-line" />
          <span class="flow-step"><i>03</i>扫码支付</span>
        </div>

        <div class="hero-cta">
          <span>开始查询</span>
          <span class="i-lucide:arrow-right text-[26px]" />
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
        <span class="tile-title">{{ tile.title }}</span>
        <span class="tile-desc">{{ tile.desc }}</span>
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

.entry {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  overflow: hidden;
  text-align: left;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
  transition: border-color 0.18s ease, background 0.18s ease;

  &:active {
    border-color: color-mix(in srgb, var(--t-brand) 35%, var(--t-line));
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
    radial-gradient(120% 90% at 88% 96%, rgba(84, 150, 184, 0.28) 0%, transparent 55%),
    linear-gradient(155deg, #0c2137 0%, #103049 52%, #123c58 100%);
  border-color: transparent;

  &::after {
    position: absolute;
    inset: 14px;
    pointer-events: none;
    content: '';
    border: 1px solid rgba(255, 255, 255, 0.07);
  }
}

.hero-art {
  position: absolute;
  right: -46px;
  bottom: -56px;
  width: 420px;
  height: 520px;
  pointer-events: none;
}

.hero-kicker {
  position: relative;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: var(--t-gold);

  &.is-light {
    color: rgba(255, 255, 255, 0.62);
    letter-spacing: 0.14em;
  }
}

.hero-title {
  position: relative;
  margin-top: 34px;
  font-size: 82px;
  font-weight: 600;
  line-height: 1.16;
  letter-spacing: 0.02em;
}

.hero-desc {
  position: relative;
  max-width: 380px;
  margin-top: 26px;
  font-size: 23px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.66);
}

.hero-channels {
  position: relative;
  display: flex;
  gap: 14px;
  align-items: center;
  margin-top: 22px;
  font-size: 19px;
  color: rgba(255, 255, 255, 0.5);

  i {
    width: 3px;
    height: 3px;
    background: rgba(255, 255, 255, 0.35);
    border-radius: 50%;
  }
}

.hero-flow {
  position: relative;
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 44px;
}

.flow-step {
  display: flex;
  gap: 7px;
  align-items: baseline;
  font-size: 18px;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.52);

  i {
    font-size: 13px;
    font-style: normal;
    letter-spacing: 0.06em;
    color: var(--t-gold);
  }
}

.flow-line {
  width: 22px;
  height: 1px;
  background: rgba(255, 255, 255, 0.18);
}

.hero-cta {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 92px;
  padding: 0 28px;
  margin-top: auto;
  font-size: 28px;
  font-weight: 600;
  color: var(--t-brand-deep);
  background: #fff;
  border-radius: 6px;
  transition: background 0.18s ease;
}

.hero:active .hero-cta {
  background: #edf2f6;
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
  background:
    radial-gradient(90% 80% at 100% 0%, rgba(255, 255, 255, 0.16) 0%, transparent 60%),
    linear-gradient(160deg, color-mix(in srgb, var(--t-accent) 88%, #000) 0%, var(--t-accent) 100%);
  border-color: transparent;
}

.mall-icon {
  margin-top: 28px;
  font-size: 40px;
  color: rgba(255, 255, 255, 0.86);
}

.mall-title {
  margin-top: 18px;
  font-size: 46px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.mall-desc {
  margin-top: 10px;
  font-size: 21px;
  color: rgba(255, 255, 255, 0.7);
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
    background: rgba(255, 255, 255, 0.14);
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
  background:
    linear-gradient(150deg, var(--t-brand-soft) 0%, var(--t-surface) 68%);
}

.appoint-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-top: 20px;
  color: var(--t-brand);
  background: #fff;
  border: 1px solid color-mix(in srgb, var(--t-brand) 14%, transparent);
  border-radius: 6px;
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
  padding: 26px 28px;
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
    background: color-mix(in srgb, var(--t-line) 82%, transparent);
    border-radius: 3px;
  }

  i::after {
    width: 42px;
    height: 5px;
    margin-left: auto;
    content: '';
    background: color-mix(in srgb, var(--t-brand) 18%, transparent);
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
  background: var(--t-brand-soft);
  border-radius: 6px;
}

.tile-index {
  font-size: 16px;
  letter-spacing: 0.12em;
  color: color-mix(in srgb, var(--t-muted) 70%, transparent);
}

.tile-title {
  margin-top: 22px;
  font-size: 34px;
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

.area-invoice .tile-title,
.area-policy .tile-title {
  margin-top: 18px;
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
  background:
    linear-gradient(110deg, var(--t-surface) 0%, var(--t-surface) 58%, var(--t-brand-soft) 100%);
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
  background: var(--t-brand-deep);
  border-radius: 50%;
}

.staff-kicker {
  display: block;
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
  font-size: 36px;
  font-weight: 600;
  letter-spacing: 0;
  color: var(--t-brand-deep);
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
  border: 1px solid var(--t-line);
  border-radius: 50%;
  transition: transform 0.18s ease, background 0.18s ease;

  &.is-light {
    color: #fff;
    border-color: rgba(255, 255, 255, 0.35);
  }
}

.entry:active .entry-arrow {
  transform: translate(2px, -2px);
}

.kicker {
  font-size: 17px;
  letter-spacing: 0.16em;
  color: var(--t-muted);
}
</style>
