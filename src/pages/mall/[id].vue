<script setup lang="ts">
import type { Product } from '@/services/types'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductArt from '@/components/ProductArt.vue'
import QtyStepper from '@/components/QtyStepper.vue'
import StateBlock from '@/components/StateBlock.vue'
import { apiErrorMessage, catalogApi } from '@/services/api'
import { useCartStore } from '@/stores/cart'
import { feedback } from '@/ui/feedback'
import TButton from '@/ui/TButton.vue'
import { money } from '@/utils/format'
import { routeParam } from '@/utils/route'

definePage({
  meta: {
    title: '商品详情',
    back: 'both',
    parent: '/mall',
  },
})

const route = useRoute()
const router = useRouter()
const cart = useCartStore()

const product = ref<Product | null>(null)
const state = ref<'loading' | 'success' | 'error'>('loading')
const errorMsg = ref('')
const localQty = ref(1)
const view = ref(0)

const PROMISES = [
  { title: '现场取货', desc: '支付成功后凭订单号至取货处领取', icon: 'i-lucide:package' },
  { title: '价格透明', desc: '按公示价计收，确认支付前再次校验', icon: 'i-lucide:receipt-text' },
  { title: '可退可换', desc: '未取货前可到服务台办理退换', icon: 'i-lucide:rotate-ccw' },
]

const views = [
  { scale: 1, origin: '50% 50%', label: '整体' },
  { scale: 1.6, origin: '34% 30%', label: '细节' },
  { scale: 1.9, origin: '68% 66%', label: '纹理' },
]

const inCart = computed(() => (product.value
  ? cart.qtyOf(product.value.id)
  : 0))
const qty = computed(() => (inCart.value > 0
  ? inCart.value
  : localQty.value))

async function load() {
  state.value = 'loading'
  try {
    product.value = await catalogApi.product(routeParam(route, 'id'))
    state.value = 'success'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

function updateQty(value: number) {
  if (!product.value)
    return
  if (inCart.value > 0) {
    cart.setQty(product.value.id, value)
    return
  }
  localQty.value = value
}

function add() {
  if (!product.value)
    return
  cart.add(product.value, localQty.value)
  feedback.success('已加入选购清单', `${product.value.name} × ${localQty.value}`)
}

onMounted(load)
</script>

<template>
  <div class="detail-page">
    <div class="detail-lead">
      <p class="lead-note">
        查看商品信息后可加入选购清单；不加购也可以直接返回商城继续浏览。
      </p>
      <button type="button" class="back-mall" @click="router.push('/mall')">
        <span class="i-lucide:arrow-left text-[18px]" />
        返回商城
      </button>
    </div>

    <div v-if="state === 'success' && product" class="detail-body">
      <section class="gallery">
        <div class="main-art">
          <ProductArt
            :kind="product.art"
            :tone="product.tone"
            fit="contain"
            :style="{ transform: `scale(${views[view].scale})`, transformOrigin: views[view].origin }"
          />
          <span v-if="product.soldOut" class="soldout-tag">售罄</span>
        </div>
        <div class="thumbs">
          <button
            v-for="(item, index) in views"
            :key="index"
            type="button"
            class="thumb"
            :class="{ 'is-active': view === index }"
            @click="view = index"
          >
            <ProductArt
              :kind="product.art"
              :tone="product.tone"
              fit="contain"
              :style="{ transform: `scale(${item.scale})`, transformOrigin: item.origin }"
            />
            <span class="thumb-label">{{ item.label }}</span>
          </button>
        </div>
      </section>

      <section class="info">
        <span class="info-cat">{{ product.categoryId === 'service' ? '服务项目' : '商品' }} · {{ product.summary }}</span>
        <h1 class="info-name">
          {{ product.name }}
        </h1>
        <div class="info-price">
          <span class="price tnum"><i>¥</i>{{ money(product.price) }}</span>
          <span class="unit">/ {{ product.unit }}</span>
          <span v-if="inCart > 0" class="in-cart">清单中已有 {{ inCart }} {{ product.unit }}</span>
        </div>

        <div class="intro">
          <p v-for="(line, index) in product.intro" :key="index">
            {{ line }}
          </p>
        </div>

        <ul class="promise">
          <li v-for="item in PROMISES" :key="item.title">
            <span class="promise-icon" :class="item.icon" />
            <span class="promise-copy">
              <strong>{{ item.title }}</strong>
              <em>{{ item.desc }}</em>
            </span>
          </li>
        </ul>
      </section>
    </div>

    <footer v-if="state === 'success' && product" class="action-bar">
      <div class="qty-row">
        <span class="qty-label">选购数量</span>
        <QtyStepper :model-value="qty" :max="99" @update:model-value="updateQty" />
      </div>
      <div class="sum-block">
        <span class="sum-label">小计</span>
        <span class="sum-value tnum">
          <i>¥</i>{{ money(Number(product.price) * qty) }}
        </span>
      </div>
      <div class="action-buttons">
        <template v-if="inCart > 0">
          <TButton variant="ghost" size="lg" class="list-btn" @click="router.push('/selection')">
            查看选购清单
          </TButton>
        </template>
        <template v-else>
          <TButton size="lg" class="add-btn" :disabled="product.soldOut" @click="add">
            {{ product.soldOut ? '该商品已售罄' : '加入选购清单' }}
          </TButton>
        </template>
      </div>
    </footer>

    <div v-else-if="state === 'loading'" class="loading-body">
      <div class="sk-art" />
      <div class="sk-info">
        <div class="sk-line" />
        <div class="sk-line is-short" />
      </div>
    </div>

    <div v-else class="error-body">
      <StateBlock
        icon="i-lucide:package-x"
        tone="danger"
        title="商品信息加载失败"
        :description="errorMsg || '该商品可能已下架，请返回商城浏览其他商品。'"
      >
        <TButton variant="ghost" @click="router.push('/mall')">
          返回商城
        </TButton>
        <TButton @click="load">
          重新加载
        </TButton>
      </StateBlock>
    </div>
  </div>
</template>

<style scoped lang="scss">
.detail-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 26px 40px 30px;
}

.detail-lead {
  display: flex;
  flex: none;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.lead-note {
  min-width: 0;
  font-size: 17px;
  color: var(--t-muted);
}

.back-mall {
  display: flex;
  gap: 8px;
  align-items: center;
  height: 56px;
  padding: 0 18px;
  font-size: 19px;
  color: var(--t-ink-2);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);

  &:active {
    background: var(--t-surface-2);
  }
}

.detail-body {
  display: grid;
  flex: 1;
  grid-template-columns: 520px 1fr;
  gap: 34px;
  min-height: 0;
}

.gallery {
  display: flex;
  flex-direction: column;
  gap: 14px;
  justify-content: flex-start;
}

.main-art {
  position: relative;
  height: 480px;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.soldout-tag {
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 6px 16px;
  font-size: 18px;
  color: var(--t-ink-2);
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid var(--t-line);
  border-radius: 999px;
}

.thumbs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.thumb {
  position: relative;
  height: 140px;
  overflow: hidden;
  background: var(--t-surface);
  border: 1.5px solid var(--t-line);
  border-radius: 6px;

  &.is-active {
    border-color: var(--t-brand);
  }
}

.thumb-label {
  position: absolute;
  bottom: 6px;
  left: 8px;
  padding: 1px 7px;
  font-size: 14px;
  color: var(--t-ink-2);
  background: rgba(255, 255, 255, 0.86);
  border-radius: 3px;
}

.info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 10px 0 0;
}

.info-cat {
  font-size: 17px;
  letter-spacing: 0.08em;
  color: var(--t-muted);
}

.info-name {
  margin-top: 10px;
  font-size: 46px;
  font-weight: 600;
  line-height: 1.25;
  color: var(--t-ink);
}

.info-price {
  display: flex;
  gap: 8px;
  align-items: baseline;
  padding: 18px 0;
  margin-top: 16px;
  border-top: 1px solid var(--t-line);
  border-bottom: 1px solid var(--t-line);
}

.price {
  font-size: 52px;
  font-weight: 600;
  color: var(--t-ink);

  i {
    margin-right: 4px;
    font-size: 24px;
    font-style: normal;
    font-weight: 500;
    color: var(--t-muted);
  }
}

.unit {
  font-size: 20px;
  color: var(--t-muted);
}

.in-cart {
  margin-left: auto;
  font-size: 17px;
  color: var(--t-accent);
}

.intro {
  padding: 18px 0;
  font-size: 21px;
  line-height: 1.7;
  color: var(--t-ink-2);

  p + p {
    margin-top: 8px;
  }
}

.promise {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 0 0;
  margin: auto 0 0;
  list-style: none;
  border-top: 1px solid var(--t-line);

  li {
    display: flex;
    gap: 14px;
    align-items: center;
  }
}

.promise-icon {
  flex: none;
  width: 34px;
  height: 34px;
  font-size: 20px;
  color: var(--t-brand);
}

.promise-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;

  strong {
    font-size: 19px;
    font-weight: 500;
    color: var(--t-ink);
  }

  em {
    font-size: 16px;
    font-style: normal;
    color: var(--t-muted);
  }
}

.action-bar {
  display: grid;
  flex: none;
  grid-template-columns: auto minmax(0, 1fr) 380px;
  gap: 28px;
  align-items: center;
  padding: 20px 26px;
  margin-top: 18px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.qty-row {
  display: flex;
  gap: 18px;
  align-items: center;
}

.qty-label {
  flex: none;
  font-size: 19px;
  color: var(--t-muted);
}

.qty-row :deep(.stepper) {
  width: 210px;
}

.sum-block {
  display: flex;
  gap: 10px;
  align-items: baseline;
}

.sum-label {
  font-size: 17px;
  color: var(--t-muted);
}

.sum-value {
  font-size: 38px;
  font-weight: 600;
  color: var(--t-ink);

  i {
    margin-right: 3px;
    font-size: 19px;
    font-style: normal;
    font-weight: 500;
    color: var(--t-muted);
  }
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.add-btn,
.list-btn {
  width: 100%;
}

.loading-body {
  display: grid;
  flex: 1;
  grid-template-columns: 520px 1fr;
  gap: 34px;
}

.sk-art,
.sk-line {
  background: linear-gradient(90deg, #f4f7fa 0%, #e7eef4 50%, #f4f7fa 100%);
  background-size: 200% 100%;
  border-radius: var(--t-radius);
  animation: shimmer 1.4s ease-in-out infinite;
}

.sk-art {
  height: 430px;
}

.sk-info {
  padding-top: 20px;
}

.sk-line {
  height: 40px;
  margin-bottom: 18px;

  &.is-short {
    width: 45%;
  }
}

.error-body {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

@keyframes shimmer {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}
</style>
