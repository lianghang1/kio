<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { tenant } from '@/tenant'

const router = useRouter()

interface Lane {
  name: string
  from: number
  to: number
  state: string
  time: string
}

interface Tile {
  key: string
  color: string
  en: string
  title: string
  desc: string
  icon: string
  to: string
  /** 排班入口携带泳道预览数据 */
  lanes?: Lane[]
}

/** 排班入口按馆配置出现：没有档期数据的馆不显示该入口 */
const scheduleTiles = computed<Tile[]>(() => {
  const list: Tile[] = []

  if (tenant.value.features.hallSchedule) {
    list.push({
      key: 'hall',
      color: 'c-purple',
      en: 'HALL BOOKING',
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
      key: 'cremation',
      color: 'c-amber',
      en: 'CREMATION',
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

/** 信息类功能入口固定 4 个，与排班入口合成 4~6 个磁贴 */
const infoTiles: Tile[] = [
  {
    key: 'invoice',
    color: 'c-indigo',
    en: 'INVOICE',
    title: '电子发票',
    desc: '查询并打印发票版式',
    icon: 'i-lucide:receipt-text',
    to: '/verify?target=invoice',
  },
  {
    key: 'pricing',
    color: 'c-teal',
    en: 'PRICING',
    title: '收费公示',
    desc: '服务项目与收费标准',
    icon: 'i-lucide:table-2',
    to: '/info/pricing',
  },
  {
    key: 'guide',
    color: 'c-blue',
    en: 'GUIDE',
    title: '办事指南',
    desc: '办理流程与所需材料',
    icon: 'i-lucide:book-open',
    to: '/info/guide',
  },
  {
    key: 'about',
    color: 'c-deep',
    en: 'ABOUT US',
    title: '单位介绍',
    desc: '馆区分布与服务承诺',
    icon: 'i-lucide:building-2',
    to: '/info/about',
  },
]

const funcTiles = computed(() => [
  ...infoTiles,
  ...scheduleTiles.value,
])

/** 4 个磁贴用两列，5~6 个用三列，保证每行填满不留孤格 */
const funcCols = computed(() => (funcTiles.value.length <= 4
  ? 2
  : 3))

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
    <div class="home-bg" aria-hidden="true" />

    <div class="home-body">
      <!-- 主入口：业务查询缴费 + 商品服务 -->
      <section class="hero-grid">
        <button type="button" class="tile-hero" @click="go('/verify?target=business')">
          <span class="kick">01 — 业务办理</span>
          <h1>业务查询<br>与缴费</h1>
          <p class="d">
            凭身份证查询待缴费用，核对明细后现场完成支付。
          </p>

          <span class="biz">
            <i>火化及告别服务</i>
            <i>遗体接运</i>
            <i>骨灰寄存</i>
          </span>

          <span class="flow">
            <span><b>01</b>身份核验</span>
            <i class="fl" />
            <span><b>02</b>明细核对</span>
            <i class="fl" />
            <span><b>03</b>扫码支付</span>
          </span>

          <span class="hours"><i />服务热线 {{ tenant.hotline }}（{{ tenant.hotlineTime }}）</span>

          <span class="act">
            <span class="i-lucide:scan-line text-[26px]" />
            开始查询
            <span class="i-lucide:arrow-right text-[24px]" />
          </span>
        </button>

        <button type="button" class="tile-mall" @click="go('/mall')">
          <span class="kick">02 — 商品与服务</span>
          <h2>商品服务</h2>
          <p class="d">
            鲜花、寿衣、殡葬用品现场选购，扫码支付后至服务台提货。
          </p>

          <ul class="goods">
            <li>
              <span class="g-ico"><span class="i-lucide:flower-2 text-[24px]" /></span>
              <span class="g-main">
                <b>鲜花花圈 · 菊花百合</b>
                <span>白菊 8 枝 + 百合 3 枝，含挽卡</span>
              </span>
              <span class="g-price tnum">¥128 起</span>
            </li>
            <li>
              <span class="g-ico"><span class="i-lucide:gift text-[24px]" /></span>
              <span class="g-main">
                <b>随葬用品 · 莲花金</b>
                <span>随葬锦盒配套，服务台选样</span>
              </span>
              <span class="g-price tnum">¥1,280 起</span>
            </li>
          </ul>

          <span class="act">
            <span class="i-lucide:shopping-bag text-[26px]" />
            进入选购
            <span class="i-lucide:arrow-right text-[24px]" />
          </span>
        </button>
      </section>

      <!-- 功能入口：信息类 + 排班类（按租户开关） -->
      <section class="func-grid" :style="{ gridTemplateColumns: `repeat(${funcCols}, 1fr)` }">
        <button
          v-for="tile in funcTiles"
          :key="tile.key"
          type="button"
          class="ftile"
          :class="tile.color"
          @click="go(tile.to)"
        >
          <span class="ico"><span :class="tile.icon" class="text-[44px]" /></span>
          <h3>{{ tile.title }}</h3>

          <template v-if="tile.lanes">
            <span class="mini-board">
              <span v-for="lane in tile.lanes" :key="lane.name" class="lane">
                <b>{{ lane.name }}</b>
                <i class="track">
                  <em :class="`is-${lane.state}`" :style="laneStyle(lane)" />
                </i>
                <u class="tnum">{{ lane.time }}</u>
              </span>
            </span>
          </template>
          <template v-else>
            <span class="fd">{{ tile.desc }}</span>
          </template>

          <span class="up">{{ tile.en }}</span>
        </button>
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* 首页背景：实景图自上而下白色渐隐，保证磁贴区干净可读 */
.home {
  position: relative;
  height: 100%;
}

.home-bg {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(242, 245, 249, 0.30), rgba(242, 245, 249, 0.72) 40%, rgba(242, 245, 249, 0.94) 100%),
    url('/home-bg.png') center / cover no-repeat;
}

.home-body {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 24px;
  height: 100%;
  padding: 28px 40px 32px;
}

/* ---------- 主入口两块渐变磁贴 ---------- */
.hero-grid {
  display: grid;
  flex: none;
  grid-template-columns: 7fr 5fr;
  gap: 24px;
  height: 700px;
}

.tile-hero,
.tile-mall {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 36px 40px;
  overflow: hidden;
  text-align: left;
  color: #fff;
  border-radius: 20px;
}

.tile-hero {
  background: linear-gradient(135deg, #2c55f0, #1d3ac4 55%, #16297e);

  /* 右下角柔光圆，撑住大色块的空间感 */
  &::after {
    position: absolute;
    right: -60px;
    bottom: -80px;
    width: 460px;
    height: 460px;
    content: '';
    pointer-events: none;
    background: radial-gradient(circle, rgba(125, 165, 255, 0.5), transparent 68%);
    border-radius: 50%;
  }
}

.tile-mall {
  background: linear-gradient(135deg, #0e7c8c, #0a5563 70%);
}

.kick {
  font-size: 14px;
  letter-spacing: 0.22em;
  color: rgba(255, 255, 255, 0.62);
}

.tile-hero h1 {
  margin-top: 14px;
  font-size: 56px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.02em;
}

.tile-mall h2 {
  margin-top: 14px;
  font-size: 44px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.tile-hero .d,
.tile-mall .d {
  max-width: 420px;
  margin-top: 12px;
  font-size: 19px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.78);
}

.biz {
  display: flex;
  gap: 12px;
  margin-top: 22px;

  i {
    padding: 10px 20px;
    font-size: 16px;
    font-style: normal;
    white-space: nowrap;
    color: rgba(255, 255, 255, 0.88);
    background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 12px;
  }
}

.flow {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 26px;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.72);

  b {
    margin-right: 4px;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: #fff;
  }

  .fl {
    width: 30px;
    height: 1px;
    background: rgba(255, 255, 255, 0.3);
  }
}

.hours {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 18px;
  font-size: 16px;
  color: rgba(255, 255, 255, 0.66);

  i {
    flex: none;
    width: 8px;
    height: 8px;
    background: #6ee7b7;
    border-radius: 50%;
  }
}

/* 商品行：真实商品名 + 价格，让磁贴有货 */
.goods {
  width: 100%;
  margin-top: auto;

  li {
    display: flex;
    gap: 14px;
    align-items: center;
    padding: 14px 0;

    & + li {
      border-top: 1px solid rgba(255, 255, 255, 0.16);
    }
  }

  .g-ico {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    background: rgba(255, 255, 255, 0.16);
    border-radius: 12px;
  }

  .g-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 3px;
    min-width: 0;

    b {
      overflow: hidden;
      font-size: 20px;
      font-weight: 600;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    span {
      overflow: hidden;
      font-size: 15px;
      color: rgba(255, 255, 255, 0.66);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .g-price {
    flex: none;
    font-size: 20px;
    font-weight: 600;
  }
}

.act {
  display: inline-flex;
  gap: 14px;
  align-items: center;
  align-self: flex-start;
  height: 84px;
  margin-top: 20px;
  padding: 0 36px;
  font-size: 24px;
  font-weight: 700;
  color: var(--t-brand-deep);
  background: #fff;
  border-radius: 16px;
}

.tile-mall .act {
  margin-top: auto;
  color: #0a3d47;
}

/* ---------- 功能磁贴 ---------- */
.func-grid {
  display: grid;
  flex: 1;
  gap: 24px;
  grid-template-rows: repeat(2, minmax(0, 1fr));
  min-height: 0;
}

.ftile {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 30px 34px;
  overflow: hidden;
  text-align: left;
  color: #fff;
  border-radius: 20px;

  .ico {
    font-size: 44px;
    line-height: 1;
  }

  h3 {
    margin-top: 16px;
    font-size: 32px;
    font-weight: 700;
  }

  .fd {
    margin-top: auto;
    padding-top: 12px;
    font-size: 17px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.75);
  }

  .up {
    margin-top: auto;
    padding-top: 12px;
    font-size: 13px;
    letter-spacing: 0.16em;
    color: rgba(255, 255, 255, 0.42);
  }

  .fd + .up {
    padding-top: 8px;
  }
}

/* 六色循环：靛蓝 / 青绿 / 蓝 / 深蓝 / 紫 / 赭棕 */
.c-indigo {
  background: linear-gradient(135deg, #2c55f0, #1d3ac4);
}

.c-teal {
  background: linear-gradient(135deg, #0e9484, #0a6e63);
}

.c-blue {
  background: linear-gradient(135deg, #6366f1, #4338ca);
}

.c-deep {
  background: linear-gradient(135deg, #0e7c8c, #0a5563);
}

.c-purple {
  background: linear-gradient(135deg, #7c5cd6, #5b3ea8);
}

.c-amber {
  background: linear-gradient(135deg, #d97706, #a85a08);
}

/* 排班磁贴：泳道预览，档期一眼可见 */
.mini-board {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: auto;
  padding-top: 14px;
}

.lane {
  display: flex;
  gap: 10px;
  align-items: center;

  b {
    flex: none;
    width: 64px;
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    color: rgba(255, 255, 255, 0.92);
  }

  u {
    flex: none;
    width: 92px;
    font-size: 12px;
    text-decoration: none;
    color: rgba(255, 255, 255, 0.62);
  }
}

.track {
  position: relative;
  flex: 1;
  height: 12px;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.28) 0 1px,
      transparent 1px 33.33%
    ),
    rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 3px;

  em {
    position: absolute;
    top: -1px;
    bottom: -1px;
    border-radius: 3px;

    &.is-busy {
      background: rgba(255, 255, 255, 0.85);
    }

    &.is-booked {
      background: rgba(255, 255, 255, 0.28);
      border: 1px dashed rgba(255, 255, 255, 0.66);
    }
  }
}
</style>
