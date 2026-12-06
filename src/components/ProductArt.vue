<script setup lang="ts">
import type { Product } from '@/services/types'
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  kind: Product['art']
  tone: Product['tone']
  /** cover 用于卡片图区铺满，contain 用于详情大图完整展示 */
  fit?: 'cover' | 'contain'
}>(), {
  fit: 'cover',
})

const PALETTES = {
  jade: {
    bg: '#E7EFF1',
    petal: '#F7FAFB',
    shade: '#DAE6EA',
    leaf: '#7C9AA4',
    accent: '#C0A062',
    line: 'rgba(24,58,46,.22)',
  },
  sand: {
    bg: '#EDEFF3',
    petal: '#F7FAFD',
    shade: '#E1E7EE',
    leaf: '#94A2B0',
    accent: '#B08D4F',
    line: 'rgba(74,58,34,.20)',
  },
  slate: {
    bg: '#E6EDF5',
    petal: '#F7FAFD',
    shade: '#D9E3EE',
    leaf: '#7A8FA3',
    accent: '#9C7F52',
    line: 'rgba(26,45,62,.18)',
  },
  rose: {
    bg: '#EBEFF5',
    petal: '#F8FAFD',
    shade: '#DDE5EF',
    leaf: '#8A96A8',
    accent: '#B08D4F',
    line: 'rgba(74,38,44,.16)',
  },
  indigo: {
    bg: '#E5EEF7',
    petal: '#F6FAFE',
    shade: '#D7E3F1',
    leaf: '#6E8CA8',
    accent: '#B08D4F',
    line: 'rgba(18,46,72,.18)',
  },
  amber: {
    bg: '#EEF0F1',
    petal: '#F9FAFB',
    shade: '#E3E7EA',
    leaf: '#96A0A6',
    accent: '#A5352C',
    line: 'rgba(72,52,20,.18)',
  },
}

const c = computed(() => PALETTES[props.tone] ?? PALETTES.slate)

const bouquetFlowers = [
  { x: 100, y: 56, r: 15 },
  { x: 76, y: 68, r: 13 },
  { x: 124, y: 68, r: 13 },
  { x: 88, y: 86, r: 11 },
  { x: 112, y: 86, r: 11 },
]

const wreathFlowers = Array.from({ length: 6 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2
  return { x: 100 + Math.cos(angle) * 42, y: 76 + Math.sin(angle) * 42, r: 12 }
})

const wreathLeaves = Array.from({ length: 18 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 18
  return {
    cx: 100 + Math.cos(angle) * 52,
    cy: 76 + Math.sin(angle) * 52,
    rotate: (angle * 180) / Math.PI + 90,
  }
})

function petals(flower: { x: number, y: number, r: number }) {
  return Array.from({ length: 8 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 8
    return {
      cx: flower.x + Math.cos(angle) * flower.r * 0.6,
      cy: flower.y + Math.sin(angle) * flower.r * 0.6,
      r: flower.r * 0.44,
    }
  })
}
</script>

<template>
  <svg
    viewBox="0 0 200 160"
    :preserveAspectRatio="fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice'"
    :style="{ background: c.bg }"
    class="product-art"
    aria-hidden="true"
  >
    <rect width="200" height="160" :fill="c.bg" />
    <ellipse cx="100" cy="144" rx="56" ry="6" :fill="c.line" opacity="0.14" />

    <!-- 花束 -->
    <g v-if="kind === 'bouquet'">
      <path d="M100 118 84 78M100 118l16-40M100 118 92 72M100 118l-8-34" :stroke="c.leaf" stroke-width="2.4" stroke-linecap="round" />
      <path d="M84 92c-10-6-18-4-22 2 8 4 16 4 22-2Z" :fill="c.leaf" opacity="0.55" />
      <path d="M118 96c10-8 18-7 23-1-8 5-16 6-23 1Z" :fill="c.leaf" opacity="0.45" />
      <g v-for="(f, i) in bouquetFlowers" :key="i">
        <circle v-for="(p, j) in petals(f)" :key="j" :cx="p.cx" :cy="p.cy" :r="p.r" :fill="c.petal" :stroke="c.line" stroke-width="0.7" />
        <circle :cx="f.x" :cy="f.y" :r="f.r * 0.34" :fill="c.accent" opacity="0.65" />
      </g>
      <path d="M64 110h72l-10 32H74Z" :fill="c.shade" :stroke="c.line" stroke-width="1.1" />
      <path d="M100 110v32M78 112l8 29M122 112l-8 29" :stroke="c.line" stroke-width="0.9" opacity="0.6" />
      <rect x="86" y="122" width="28" height="7" rx="3.5" :fill="c.accent" opacity="0.85" />
    </g>

    <!-- 花圈 -->
    <g v-else-if="kind === 'wreath'">
      <ellipse v-for="(l, i) in wreathLeaves" :key="i" :cx="l.cx" :cy="l.cy" rx="8" ry="4" :fill="c.leaf" opacity="0.5" :transform="`rotate(${l.rotate} ${l.cx} ${l.cy})`" />
      <g v-for="(f, i) in wreathFlowers" :key="`f-${i}`">
        <circle v-for="(p, j) in petals(f)" :key="j" :cx="p.cx" :cy="p.cy" :r="p.r" :fill="c.petal" :stroke="c.line" stroke-width="0.7" />
        <circle :cx="f.x" :cy="f.y" :r="f.r * 0.32" :fill="c.accent" opacity="0.6" />
      </g>
      <path d="M100 118v22l-11 12 11-5 11 5-11-12Z" :fill="c.shade" :stroke="c.line" stroke-width="0.9" />
    </g>

    <!-- 花篮 -->
    <g v-else-if="kind === 'basket'">
      <g v-for="(f, i) in bouquetFlowers" :key="i">
        <circle v-for="(p, j) in petals(f)" :key="j" :cx="p.cx" :cy="p.cy - 10" :r="p.r" :fill="c.petal" :stroke="c.line" stroke-width="0.7" />
        <circle :cx="f.x" :cy="f.y - 10" :r="f.r * 0.3" :fill="c.accent" opacity="0.6" />
      </g>
      <path d="M74 104h52l-7 34H81Z" :fill="c.shade" :stroke="c.line" stroke-width="1.1" />
      <path d="M78 114h44M80 124h40M84 104c0-9 4-16 16-16s16 7 16 16" fill="none" :stroke="c.line" stroke-width="1.1" />
    </g>

    <!-- 骨灰盒 -->
    <g v-else-if="kind === 'urn'">
      <rect x="58" y="52" width="84" height="12" rx="3" :fill="c.shade" :stroke="c.line" stroke-width="1.1" />
      <path d="M62 64h76v52c0 6-4 10-10 10H72c-6 0-10-4-10-10Z" :fill="c.petal" :stroke="c.line" stroke-width="1.2" />
      <rect x="80" y="80" width="40" height="22" rx="2" :fill="c.shade" :stroke="c.line" stroke-width="0.9" />
      <path d="M88 88h24M88 94h16" :stroke="c.accent" stroke-width="1.4" opacity="0.8" />
      <rect x="52" y="126" width="96" height="8" rx="3" :fill="c.shade" :stroke="c.line" stroke-width="1" />
      <circle cx="100" cy="58" r="4" :fill="c.accent" />
    </g>

    <!-- 寿衣 -->
    <g v-else-if="kind === 'shroud'">
      <path d="M100 40c-8 0-13 5-13 11l-30 12 6 18 14-4v54h46V77l14 4 6-18-30-12c0-6-5-11-13-11Z" :fill="c.petal" :stroke="c.line" stroke-width="1.2" />
      <path d="M100 40l-8 14 8 8 8-8Z" :fill="c.shade" :stroke="c.line" stroke-width="1" />
      <path d="M100 62v69M77 77c8 4 15 5 23 5s15-1 23-5" fill="none" :stroke="c.line" stroke-width="1" opacity="0.6" />
      <path d="M86 98h28v10H86Z" :fill="c.accent" opacity="0.55" />
      <path d="M70 63l-6 18M130 63l6 18" :stroke="c.line" stroke-width="1" opacity="0.7" />
    </g>

    <!-- 香烛 -->
    <g v-else-if="kind === 'incense'">
      <ellipse cx="100" cy="128" rx="42" ry="7" :fill="c.shade" />
      <path d="M76 128v-18M90 128v-24M104 128v-20M118 128v-14" :stroke="c.leaf" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="76" cy="108" r="2.6" :fill="c.accent" />
      <circle cx="90" cy="102" r="2.6" :fill="c.accent" />
      <circle cx="104" cy="106" r="2.6" :fill="c.accent" />
      <circle cx="118" cy="112" r="2.6" :fill="c.accent" />
      <path d="M90 96c-6-8 2-12-2-20M76 102c-5-7 1-10-2-16M118 106c-5-6 1-9-2-14" fill="none" :stroke="c.line" stroke-width="1.1" opacity="0.7" stroke-linecap="round" />
      <rect x="62" y="126" width="76" height="12" rx="4" :fill="c.petal" :stroke="c.line" stroke-width="1" />
      <path d="M70 138v8M130 138v8" :stroke="c.line" stroke-width="1.2" />
    </g>

    <!-- 纸品 -->
    <g v-else-if="kind === 'paper'">
      <rect x="62" y="72" width="64" height="54" rx="2" :fill="c.petal" :stroke="c.line" stroke-width="1" transform="rotate(-6 94 99)" />
      <rect x="70" y="66" width="64" height="54" rx="2" :fill="c.petal" :stroke="c.line" stroke-width="1" transform="rotate(4 102 93)" />
      <rect x="78" y="58" width="62" height="52" rx="2" :fill="c.petal" :stroke="c.line" stroke-width="1.1" />
      <path d="M88 58v52M130 58v52M78 82h62" :stroke="c.line" stroke-width="0.8" opacity="0.55" />
      <path d="M109 58v52M109 84v26" :stroke="c.accent" stroke-width="1.6" opacity="0.8" />
      <circle cx="109" cy="84" r="4" :fill="c.accent" opacity="0.8" />
    </g>

    <!-- 灵位牌 -->
    <g v-else-if="kind === 'portrait'">
      <path d="M74 128h52l-6 12H80Z" :fill="c.shade" :stroke="c.line" stroke-width="1" />
      <rect x="66" y="34" width="68" height="96" rx="3" :fill="c.petal" :stroke="c.line" stroke-width="1.4" />
      <rect x="74" y="42" width="52" height="80" rx="2" fill="none" :stroke="c.line" stroke-width="0.9" opacity="0.7" />
      <circle cx="100" cy="70" r="12" :fill="c.shade" :stroke="c.line" stroke-width="0.9" />
      <path d="M82 104c2-12 9-18 18-18s16 6 18 18Z" :fill="c.shade" :stroke="c.line" stroke-width="0.9" />
      <path d="M100 112h0" :stroke="c.accent" stroke-width="2" />
    </g>

    <!-- 服务 -->
    <g v-else>
      <rect x="58" y="46" width="84" height="72" rx="6" :fill="c.petal" :stroke="c.line" stroke-width="1.2" />
      <circle cx="100" cy="76" r="17" fill="none" :stroke="c.accent" stroke-width="2" />
      <path d="M92 76l6 6 11-12" fill="none" :stroke="c.accent" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M76 104h48M86 112h28" :stroke="c.line" stroke-width="1.2" opacity="0.7" />
      <path d="M66 128h68" :stroke="c.line" stroke-width="1" opacity="0.4" />
    </g>
  </svg>
</template>

<style scoped lang="scss">
.product-art {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
