<script setup lang="ts">
import type { PayOrder } from '@/services/types'
import { computed } from 'vue'
import { tenant } from '@/tenant'
import { dateTime, money } from '@/utils/format'

const props = defineProps<{
  order: PayOrder
  template: 'business' | 'mall'
  page: number
  pageCount: number
}>()

const PAGE_SIZE = 12

const allItems = computed(() => {
  if (props.template === 'business') {
    return (props.order.business?.items ?? []).map(item => ({
      name: item.name,
      qty: item.qty,
      price: item.unitPrice,
      amount: item.amount,
    }))
  }
  return (props.order.mall?.items ?? []).map(item => ({
    name: item.name,
    qty: item.qty,
    price: item.price,
    amount: item.amount,
  }))
})

const pageItems = computed(() => allItems.value.slice((props.page - 1) * PAGE_SIZE, props.page * PAGE_SIZE))
const isLast = computed(() => props.page === props.pageCount)
const isFirst = computed(() => props.page === 1)
</script>

<template>
  <article class="receipt">
    <header v-if="isFirst" class="r-head">
      <div class="r-brand">
        <span class="r-mark">
          <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
            <path d="M32 9a23 23 0 0 0 0 46" fill="none" stroke="#12212f" stroke-width="4" stroke-linecap="round" />
            <path d="M32 9a23 23 0 0 1 0 46" fill="none" stroke="#b08d4f" stroke-width="4" stroke-linecap="round" />
          </svg>
        </span>
        <span class="r-name">{{ tenant.name }}</span>
      </div>
      <h1 class="r-title">
        {{ template === 'business' ? '业务缴费凭证' : '商城订单凭证' }}
      </h1>
      <p class="r-sub">
        {{ template === 'business' ? 'FUNERAL SERVICE PAYMENT RECEIPT' : 'MALL ORDER RECEIPT' }}
      </p>
    </header>

    <div class="r-rule" />

    <dl class="r-meta">
      <template v-if="template === 'business'">
        <div class="r-row">
          <dt>业务单号</dt><dd>{{ order.business?.businessNo }}</dd>
        </div>
        <div class="r-row">
          <dt>逝者姓名</dt><dd>{{ order.business?.deceasedName }}</dd>
        </div>
        <div class="r-row">
          <dt>办理人</dt><dd>{{ order.business?.applicant }}</dd>
        </div>
        <div class="r-row">
          <dt>告别厅</dt><dd>{{ order.business?.hall }}</dd>
        </div>
      </template>
      <template v-else>
        <div class="r-row">
          <dt>订单编号</dt><dd>{{ order.orderNo }}</dd>
        </div>
        <div class="r-row">
          <dt>商品件数</dt><dd>{{ (order.mall?.items ?? []).reduce((acc, i) => acc + i.qty, 0) }} 件</dd>
        </div>
      </template>
      <div class="r-row">
        <dt>支付时间</dt><dd>{{ order.paidAt ? dateTime(order.paidAt) : '—' }}</dd>
      </div>
    </dl>

    <div class="r-rule is-dashed" />

    <table class="r-table">
      <thead>
        <tr>
          <th class="c-name">
            项目
          </th>
          <th class="c-qty">
            数量
          </th>
          <th class="c-price">
            单价
          </th>
          <th class="c-amount">
            金额
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in pageItems" :key="index">
          <td class="c-name">
            {{ item.name }}
          </td>
          <td class="c-qty">
            {{ item.qty }}
          </td>
          <td class="c-price">
            {{ money(item.price) }}
          </td>
          <td class="c-amount">
            {{ money(item.amount) }}
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="!isLast" class="r-continue">
      续下页 · 第 {{ page }} / {{ pageCount }} 页
    </p>

    <template v-if="isLast">
      <div class="r-rule is-dashed" />

      <dl class="r-totals">
        <template v-if="template === 'business'">
          <div class="r-row">
            <dt>收费合计</dt><dd>{{ money(order.business?.total ?? 0) }}</dd>
          </div>
          <div v-if="(order.business?.reductionTotal ?? 0) > 0" class="r-row">
            <dt>减免金额</dt><dd>-{{ money(order.business?.reductionTotal ?? 0) }}</dd>
          </div>
        </template>
        <div class="r-row is-strong">
          <dt>实付金额</dt><dd>¥{{ money(order.amount) }}</dd>
        </div>
      </dl>

      <div class="r-rule is-dashed" />

      <dl class="r-meta">
        <div class="r-row">
          <dt>支付方式</dt>
          <dd>{{ order.channel === 'wechat' ? '微信支付' : '支付宝' }}</dd>
        </div>
        <div class="r-row">
          <dt>支付流水号</dt>
          <dd class="is-break">
            {{ order.tradeNo || '—' }}
          </dd>
        </div>
        <div class="r-row">
          <dt>凭证编号</dt>
          <dd>PZ{{ order.orderNo.slice(-10) }}</dd>
        </div>
      </dl>

      <p class="r-note">
        本凭证为模拟演示数据，不作为正式收费依据。如需正式票据，请到服务台办理。
      </p>
      <p class="r-note">
        服务热线 {{ tenant.hotline }} · {{ tenant.hotlineTime }}
      </p>
    </template>

    <footer class="r-foot">
      <span>第 {{ page }} / {{ pageCount }} 页</span>
      <span>{{ tenant.terminalNo }}</span>
    </footer>
  </article>
</template>

<style scoped lang="scss">
.receipt {
  width: 348px;
  padding: 18px 18px 14px;
  font-family: 'Noto Sans CJK SC', 'PingFang SC', sans-serif;
  color: #1b2a38;
  background: #fff;
}

.r-brand {
  display: flex;
  gap: 8px;
  align-items: center;
}

.r-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #d8e0e7;
  border-radius: 6px;
}

.r-name {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.r-title {
  margin-top: 8px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-align: center;
}

.r-sub {
  margin-top: 2px;
  font-size: 7px;
  letter-spacing: 0.16em;
  color: #8a99a6;
  text-align: center;
}

.r-rule {
  height: 1px;
  margin: 10px 0;
  background: #1b2a38;
  opacity: 0.35;

  &.is-dashed {
    height: 0;
    background: none;
    border-top: 1px dashed #b9c4ce;
  }
}

.r-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
}

.r-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 11px;
  line-height: 1.5;

  dt {
    flex: none;
    color: #6b7c8a;
  }

  dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  &.is-strong {
    font-size: 15px;
    font-weight: 600;
  }
}

.is-break {
  max-width: 210px;
  overflow-wrap: anywhere;
}

.r-table {
  width: 100%;
  table-layout: fixed;
  border-top: 1px solid #1b2a38;

  th {
    padding: 5px 2px;
    font-size: 9px;
    font-weight: 500;
    color: #5d6f7d;
    text-align: left;
    border-bottom: 1px solid #c8d2da;
  }

  td {
    padding: 5px 2px;
    font-size: 10px;
    line-height: 1.4;
    border-bottom: 1px dotted #d5dde4;
  }
}

.c-name {
  width: 50%;
}

.c-qty {
  width: 12%;
  text-align: right;
}

.c-price {
  width: 19%;
  text-align: right;
}

.c-amount {
  width: 19%;
  text-align: right;
}

.r-totals {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 0;
}

.r-continue {
  margin-top: 8px;
  font-size: 9px;
  color: #8a99a6;
  text-align: right;
}

.r-note {
  margin-top: 8px;
  font-size: 8px;
  line-height: 1.6;
  color: #7b8b98;
}

.r-foot {
  display: flex;
  justify-content: space-between;
  padding-top: 8px;
  margin-top: 10px;
  font-size: 8px;
  color: #8a99a6;
  border-top: 1px solid #e2e8ed;
}
</style>
