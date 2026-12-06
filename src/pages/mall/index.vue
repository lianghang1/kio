<script setup lang="ts">
import type { Product } from '@/services/types'
import { computed, nextTick, onActivated, onDeactivated, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import ProductArt from '@/components/ProductArt.vue'
import QtyStepper from '@/components/QtyStepper.vue'
import StateBlock from '@/components/StateBlock.vue'
import VirtualKeyboard from '@/components/VirtualKeyboard.vue'
import { apiErrorMessage, catalogApi } from '@/services/api'
import { useCartStore } from '@/stores/cart'
import { tenant } from '@/tenant'
import TButton from '@/ui/TButton.vue'
import { money } from '@/utils/format'

defineOptions({ name: 'MallPage' })

definePage({
  meta: {
    title: '商品服务',
    back: 'home',
    parent: '/',
    /** 页面自带结算条，不显示全局页脚 */
    hideFooter: true,
  },
})

const router = useRouter()
const cart = useCartStore()

const products = ref<Product[]>([])
const state = ref<'loading' | 'success' | 'empty' | 'error'>('loading')
const errorMsg = ref('')
const category = ref('all')
const keyword = ref('')
const searchText = ref('')
const searchOpen = ref(false)
const scrollEl = ref<HTMLElement>()
let savedScroll = 0

const categories = computed(() => tenant.value.categories)
const gridProducts = computed(() => products.value)
const cartQty = (id: string) => cart.qtyOf(id)

async function load() {
  state.value = 'loading'
  try {
    const list = await catalogApi.products(category.value, keyword.value)
    products.value = list
    state.value = list.length ? 'success' : 'empty'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

function selectCategory(id: string) {
  if (category.value === id)
    return
  category.value = id
  keyword.value = ''
  searchText.value = ''
  searchOpen.value = false
  load()
}

function openSearch() {
  searchOpen.value = true
  searchText.value = keyword.value
}

function applySearch() {
  keyword.value = searchText.value.trim()
  searchOpen.value = false
  load()
}

function clearSearch() {
  searchText.value = ''
  keyword.value = ''
  searchOpen.value = false
  load()
}

function onKey(value: string) {
  if (searchText.value.length >= 24)
    return
  searchText.value += value
}

function addToCart(product: Product) {
  cart.add(product)
}

function openProduct(id: string) {
  savedScroll = scrollEl.value?.scrollTop ?? 0
  router.push(`/mall/${id}`)
}

onMounted(load)

onDeactivated(() => {
  savedScroll = scrollEl.value?.scrollTop ?? savedScroll
})

onActivated(async () => {
  await nextTick()
  if (scrollEl.value)
    scrollEl.value.scrollTop = savedScroll
})
</script>

<template>
  <div class="mall-page">
    <div class="mall-top">
      <div class="mall-lead">
        <p class="mall-note">
          现场选购，选好后统一结算；无需登录，也不需要身份核验。
        </p>
        <span class="top-hint">
          共 <strong class="tnum">{{ gridProducts.length }}</strong> 件商品
        </span>
      </div>

      <div class="search-bar" :class="{ 'is-open': searchOpen }" @click="openSearch">
        <span class="i-lucide:search search-icon text-[24px]" />
        <span class="search-text" :class="{ 'is-placeholder': !searchText }">
          {{ searchText || '搜索商品名称，如：白菊、寿衣、骨灰盒' }}
        </span>
        <span v-if="searchText" class="search-count tnum">{{ searchText.length }} / 24</span>
        <span class="search-action">
          {{ searchOpen ? '输入中' : '点击搜索' }}
        </span>
      </div>

      <div class="category-bar scroll-x">
        <button
          v-for="item in categories"
          :key="item.id"
          type="button"
          class="cat-chip"
          :class="{ 'is-active': category === item.id }"
          @click="selectCategory(item.id)"
        >
          {{ item.name }}
        </button>
      </div>
    </div>

    <div ref="scrollEl" class="product-scroll scroll-area">
      <!-- 页内虚拟键盘：不属于弹窗，展开时压缩商品区 -->
      <div v-if="searchOpen" class="search-panel">
        <div class="search-panel-head">
          <span class="panel-title">输入商品名称</span>
          <span class="panel-hint">支持中文名称与分类关键词，输入完成后点“完成”</span>
          <button type="button" class="panel-close" @click="searchOpen = false">
            收起键盘
          </button>
        </div>
        <VirtualKeyboard
          mode="general"
          show-submit
          @key="onKey"
          @backspace="searchText = searchText.slice(0, -1)"
          @clear="searchText = ''"
          @submit="applySearch"
        />
      </div>

      <template v-if="state === 'success'">
        <div class="product-grid">
          <article v-for="product in gridProducts" :key="product.id" class="card" :class="{ 'is-soldout': product.soldOut }">
            <button type="button" class="card-art" @click="openProduct(product.id)">
              <ProductArt :kind="product.art" :tone="product.tone" />
              <span v-if="product.soldOut" class="soldout-cover">
                <span class="soldout-badge">售罄</span>
              </span>
            </button>

            <div class="card-body">
              <button type="button" class="card-name" @click="openProduct(product.id)">
                {{ product.name }}
              </button>
              <div class="card-price">
                <span class="price tnum"><i>¥</i>{{ money(product.price) }}</span>
                <span class="unit">/ {{ product.unit }}</span>
              </div>

              <div class="card-action">
                <template v-if="cartQty(product.id) > 0">
                  <QtyStepper
                    :model-value="cartQty(product.id)"
                    size="sm"
                    @update:model-value="(v: number) => cart.setQty(product.id, v)"
                    @click.stop
                  />
                </template>
                <button
                  v-else
                  type="button"
                  class="add-btn"
                  :disabled="product.soldOut"
                  @click.stop="addToCart(product)"
                >
                  <span v-if="product.soldOut">已售罄</span>
                  <template v-else>
                    <span class="i-lucide:plus text-[18px]" />
                    加入清单
                  </template>
                </button>
              </div>
            </div>
          </article>
        </div>
      </template>

      <template v-else-if="state === 'loading'">
        <div class="product-grid">
          <div v-for="n in 8" :key="n" class="card is-skeleton">
            <div class="sk-art" />
            <div class="sk-line" />
            <div class="sk-line is-short" />
          </div>
        </div>
      </template>

      <StateBlock
        v-else-if="state === 'empty'"
        icon="i-lucide:search-x"
        :title="keyword ? '未找到相关商品' : '该分类暂无商品'"
        :description="keyword
          ? `没有与“${keyword}”匹配的商品，可更换关键词或清空搜索后浏览其他分类。`
          : '该分类下暂时没有在售商品，可切换其他分类查看。'"
      >
        <TButton v-if="keyword" variant="ghost" @click="clearSearch">
          清空搜索
        </TButton>
        <TButton variant="dark" @click="selectCategory('all')">
          查看全部商品
        </TButton>
      </StateBlock>

      <StateBlock
        v-else
        icon="i-lucide:cloud-off"
        tone="danger"
        title="商品加载未成功"
        :description="errorMsg || '商品服务暂时不可用，请稍后重试。'"
      >
        <TButton @click="load">
          重新加载
        </TButton>
      </StateBlock>
    </div>

    <!-- 底部固定选购清单 -->
    <footer class="cart-bar">
      <div class="cart-left">
        <span class="cart-icon">
          <span class="i-lucide:shopping-basket text-[26px]" />
          <i v-if="cart.count > 0" class="cart-badge tnum">{{ cart.count }}</i>
        </span>
        <div class="cart-copy">
          <span class="cart-count">
            {{ cart.count > 0 ? `已选 ${cart.count} 件` : '尚未选择商品' }}
          </span>
          <span class="cart-amount tnum">
            <i>¥</i>{{ money(cart.amount) }}
          </span>
        </div>
      </div>
      <button type="button" class="cart-enter" @click="router.push('/selection')">
        查看选购清单
        <span class="i-lucide:arrow-right text-[22px]" />
      </button>
    </footer>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/panel.scss' as *;

.mall-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.mall-top {
  flex: none;
  padding: 26px 40px 14px;
}

.mall-lead {
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.mall-note {
  min-width: 0;
  font-size: 17px;
  color: var(--t-muted);
}

.top-hint {
  font-size: 19px;
  color: var(--t-muted);

  strong {
    margin: 0 4px;
    font-size: 24px;
    color: var(--t-ink);
  }
}

.search-bar {
  display: flex;
  gap: 14px;
  align-items: center;
  height: 84px;
  padding: 0 20px;
  background: var(--t-surface);
  border: 1.5px solid var(--t-line);
  border-radius: var(--t-radius);
  transition: border-color 0.16s ease;

  &.is-open {
    border-color: var(--t-brand);
  }
}

.search-icon {
  flex: none;
  color: var(--t-muted);
}

.search-text {
  flex: 1;
  overflow: hidden;
  font-size: 23px;
  color: var(--t-ink);
  text-overflow: ellipsis;
  white-space: nowrap;

  &.is-placeholder {
    color: var(--t-muted);
  }
}

.search-count {
  flex: none;
  font-size: 17px;
  color: var(--t-muted);
}

.search-action {
  flex: none;
  padding: 8px 16px;
  font-size: 18px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 20px;
}

.category-bar {
  display: flex;
  gap: 10px;
  padding-top: 14px;
  overflow-x: auto;
}

.cat-chip {
  flex: none;
  height: 62px;
  padding: 0 24px;
  font-size: 21px;
  color: var(--t-ink-2);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--t-surface) 96%, #fff) 0%,
    var(--t-surface-2) 100%
  );
  border: 1px solid var(--t-line);
  border-radius: 6px;
  box-shadow: inset 0 1px 0 var(--t-hairline);
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;

  &.is-active {
    font-weight: 600;
    color: #fff;
    background: linear-gradient(180deg, color-mix(in srgb, var(--t-brand) 44%, #fff) 0%, color-mix(in srgb, var(--t-brand) 78%, var(--t-brand-deep)) 72%);
    border-color: color-mix(in srgb, var(--t-cyan) 18%, var(--t-brand-deep));
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.16),
      0 8px 18px -12px color-mix(in srgb, var(--t-brand) 60%, transparent);
    border-color: var(--t-brand-deep);
  }

  &:active:not(.is-active) {
    background: var(--t-brand-soft);
  }
}

.product-scroll {
  flex: 1;
  min-height: 0;
  padding: 6px 40px 12px;
  overflow-y: auto;
}

.search-panel {
  padding: 18px 20px 20px;
  margin-bottom: 16px;
  @include panel;
}

.search-panel-head {
  display: flex;
  gap: 16px;
  align-items: baseline;
  margin-bottom: 14px;
}

.panel-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--t-ink);
}

.panel-hint {
  flex: 1;
  font-size: 16px;
  color: var(--t-muted);
}

.panel-close {
  flex: none;
  padding: 6px 12px;
  font-size: 17px;
  color: var(--t-muted);
  border: 1px solid var(--t-line);
  border-radius: 4px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  padding-bottom: 8px;
}

.card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  @include panel;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;

  &:active {
    border-color: color-mix(in srgb, var(--t-brand) 30%, var(--t-line));
  }
}

.card-art {
  position: relative;
  display: block;
  width: 100%;
  height: 176px;
  overflow: hidden;

  /* 图区向信息区柔和过渡，避免色块硬切 */
  &::after {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 26px;
    content: '';
    background: linear-gradient(to bottom, transparent, color-mix(in srgb, var(--t-surface) 88%, transparent));
  }
}

.soldout-cover {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(244, 247, 249, 0.66);
}

.soldout-badge {
  padding: 5px 14px;
  font-size: 18px;
  color: var(--t-muted);
  letter-spacing: 0.12em;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid var(--t-line);
  border-radius: 999px;
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 12px 14px 14px;
}

.card-name {
  display: -webkit-box;
  overflow: hidden;
  font-size: 23px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--t-ink);
  text-align: left;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.is-soldout .card-name {
  color: var(--t-muted);
}

.card-price {
  display: flex;
  gap: 6px;
  align-items: baseline;
  margin-top: 8px;
}

.price {
  font-size: 29px;
  font-weight: 600;
  color: var(--t-ink);

  i {
    margin-right: 3px;
    font-size: 17px;
    font-style: normal;
    font-weight: 500;
    color: var(--t-muted);
  }
}

.unit {
  font-size: 15px;
  color: var(--t-muted);
}

.card-action {
  margin-top: 12px;
}

.add-btn {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 56px;
  font-size: 20px;
  font-weight: 500;
  color: var(--t-brand);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--t-brand) 5%, #fff) 0%,
    color-mix(in srgb, var(--t-brand) 10%, var(--t-surface)) 100%
  );
  border: 1px solid color-mix(in srgb, var(--t-brand) 30%, var(--t-line));
  border-radius: var(--t-radius-key);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: background 0.14s ease, border-color 0.14s ease;

  &:active:not(:disabled) {
    background: var(--t-brand-soft);
    border-color: var(--t-brand);
  }

  &:disabled {
    color: var(--t-muted);
    background: var(--t-surface-2);
    border-color: var(--t-line);
  }
}

.is-skeleton {
  height: 340px;
  padding: 12px;
  border: 1px solid var(--t-line);
}

.sk-art,
.sk-line {
  background: linear-gradient(90deg, #f4f7fa 0%, #e7eef4 50%, #f4f7fa 100%);
  background-size: 200% 100%;
  border-radius: 4px;
  animation: shimmer 1.4s ease-in-out infinite;
}

.sk-art {
  height: 170px;
  margin-bottom: 14px;
}

.sk-line {
  height: 20px;
  margin-bottom: 10px;

  &.is-short {
    width: 60%;
  }
}

.cart-bar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 176px;
  padding: 0 40px;
  color: #fff;
  background:
    radial-gradient(80% 120% at 100% 0%, rgba(255, 255, 255, 0.1) 0%, transparent 60%),
    var(--t-brand-deep);
}

.cart-left {
  display: flex;
  gap: 20px;
  align-items: center;
}

.cart-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  color: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 50%;
}

.cart-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  font-size: 16px;
  font-weight: 600;
  color: var(--t-brand-deep);
  background: var(--t-gold);
  border-radius: 999px;
}

.cart-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cart-count {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.62);
}

.cart-amount {
  font-size: 42px;
  font-weight: 600;
  line-height: 1.15;

  i {
    margin-right: 5px;
    font-size: 22px;
    font-style: normal;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.6);
  }
}

.cart-enter {
  display: flex;
  gap: 12px;
  align-items: center;
  height: 92px;
  padding: 0 34px;
  font-size: 26px;
  font-weight: 600;
  color: var(--t-brand-deep);
  background: #fff;
  border-radius: 6px;

  &:active {
    background: #e9eff4;
  }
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
