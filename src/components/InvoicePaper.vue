<script setup lang="ts">
import type { Invoice } from '@/services/types'
import QRCode from 'qrcode'
import { onMounted, ref } from 'vue'
import { money, rmbUpper } from '@/utils/format'

const props = defineProps<{
  invoice: Invoice
}>()

const qr = ref('')

onMounted(async () => {
  qr.value = await QRCode.toDataURL(
    `https://inv.nh-memorial.example/check?code=${props.invoice.code}&no=${props.invoice.no}`,
    {
      margin: 0,
      width: 160,
      color: { dark: '#1b2a38', light: '#ffffff' },
    },
  )
})
</script>

<template>
  <article class="invoice-paper">
    <header class="inv-head">
      <div class="inv-head-left">
        <p class="inv-code tnum">
          发票代码 <span>{{ invoice.code }}</span>
        </p>
        <p class="inv-code tnum">
          发票号码 <span>{{ invoice.no }}</span>
        </p>
        <p class="inv-check tnum">
          校验码 {{ invoice.checkCode }}
        </p>
      </div>
      <div class="inv-title-wrap">
        <h1 class="inv-title">
          增值税{{ invoice.type === '电子专用发票' ? '电子专用' : '电子普通' }}发票
        </h1>
        <p class="inv-date tnum">
          开票日期：{{ invoice.date }}
        </p>
      </div>
    </header>

    <section class="party">
      <div class="party-name">
        <span class="party-label">购买方</span>
        <span class="party-value">{{ invoice.buyer.name }}</span>
      </div>
      <div class="party-grid">
        <p><i>纳税人识别号</i>{{ invoice.buyer.taxNo }}</p>
        <p><i>地址、电话</i>{{ invoice.buyer.address }}</p>
        <p class="span-2">
          <i>开户行及账号</i>{{ invoice.buyer.bank }}
        </p>
      </div>
    </section>

    <table class="inv-table">
      <thead>
        <tr>
          <th class="t-name">
            项目名称
          </th>
          <th class="t-spec">
            规格型号
          </th>
          <th class="t-qty">
            数量
          </th>
          <th class="t-price">
            单价
          </th>
          <th class="t-amount">
            金额
          </th>
          <th class="t-rate">
            税率
          </th>
          <th class="t-tax">
            税额
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in invoice.items" :key="index">
          <td>{{ item.name }}</td>
          <td>{{ item.spec }}</td>
          <td class="t-num">
            {{ item.qty }}
          </td>
          <td class="t-num">
            {{ money(item.unitPrice) }}
          </td>
          <td class="t-num">
            {{ money(item.amount) }}
          </td>
          <td class="t-num">
            {{ item.taxRate }}
          </td>
          <td class="t-num">
            {{ money(item.amount * Number.parseFloat(item.taxRate) / 100) }}
          </td>
        </tr>
        <tr v-for="n in Math.max(0, 3 - invoice.items.length)" :key="`blank-${n}`" class="is-blank">
          <td colspan="7">
            &nbsp;
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="4" class="t-label">
            合计
          </td>
          <td class="t-num">
            {{ money(invoice.amount) }}
          </td>
          <td />
          <td class="t-num">
            {{ money(invoice.tax) }}
          </td>
        </tr>
      </tfoot>
    </table>

    <section class="total-line">
      <div class="total-upper">
        <i>价税合计（大写）</i>
        <strong>{{ rmbUpper(invoice.total) }}</strong>
      </div>
      <div class="total-lower tnum">
        <i>（小写）</i>¥{{ money(invoice.total) }}
      </div>
    </section>

    <section class="party">
      <div class="party-name">
        <span class="party-label">销售方</span>
        <span class="party-value">{{ invoice.seller.name }}</span>
      </div>
      <div class="party-grid">
        <p><i>纳税人识别号</i>{{ invoice.seller.taxNo }}</p>
        <p><i>地址、电话</i>{{ invoice.seller.address }}</p>
        <p class="span-2">
          <i>开户行及账号</i>{{ invoice.seller.bank }}
        </p>
      </div>
    </section>

    <section class="remark">
      <span class="remark-label">备注</span>
      <p>{{ invoice.remark }}</p>
    </section>

    <footer class="inv-foot">
      <div class="foot-sign">
        <p>收款人：张敏</p>
        <p>复核：李娟</p>
        <p>开票人：系统自动开具</p>
      </div>
      <div class="foot-qr">
        <img v-if="qr" :src="qr" alt="发票查验二维码" width="96" height="96">
        <span>扫码查验</span>
      </div>
    </footer>

    <div class="seal" aria-hidden="true">
      <svg viewBox="0 0 200 200" width="150" height="150">
        <circle cx="100" cy="100" r="94" fill="none" stroke="#a5352c" stroke-width="3" />
        <circle cx="100" cy="100" r="84" fill="none" stroke="#a5352c" stroke-width="1" />
        <path id="seal-arc" d="M40 100a60 60 0 0 1 120 0" fill="none" />
        <text fill="#a5352c" font-size="15" letter-spacing="3">
          <textPath href="#seal-arc" startOffset="50%" text-anchor="middle">宁和殡仪馆发票专用章</textPath>
        </text>
        <path d="M100 66l7.6 23h24l-19.5 14.2 7.4 23L100 112.4 80.5 126.2l7.4-23L68.4 89h24z" fill="#a5352c" opacity="0.9" />
        <text x="100" y="152" font-size="14" letter-spacing="2" fill="#a5352c" text-anchor="middle">发票专用章</text>
      </svg>
    </div>
  </article>
</template>

<style scoped lang="scss">
.invoice-paper {
  position: relative;
  width: 720px;
  padding: 30px 32px 24px;
  font-family: 'Noto Serif CJK SC', 'Songti SC', 'SimSun', serif;
  color: #2a211d;
  background: #fff;
  border: 1px solid #cbb3a9;
}

.inv-head {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 12px;
}

.inv-code,
.inv-check {
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 12px;
  line-height: 1.7;
  color: #6d5a52;

  span {
    color: #2a211d;
  }
}

.inv-title-wrap {
  text-align: right;
}

.inv-title {
  font-size: 27px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #a5352c;
}

.inv-date {
  margin-top: 6px;
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 12px;
  color: #6d5a52;
}

.party {
  border: 1px solid #cbb3a9;
  border-bottom: 0;
}

.party-name {
  display: flex;
  gap: 14px;
  align-items: baseline;
  padding: 8px 10px;
  border-bottom: 1px solid #e3d6cf;
}

.party-label {
  flex: none;
  width: 64px;
  font-size: 12px;
  color: #6d5a52;
}

.party-value {
  font-size: 15px;
  font-weight: 600;
}

.party-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 18px;
  padding: 8px 10px;
}

.party-grid p {
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 11px;
  line-height: 1.6;
  color: #3d322c;

  i {
    margin-right: 8px;
    font-style: normal;
    color: #7c6a61;
  }
}

.span-2 {
  grid-column: span 2;
}

.inv-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-family: 'Noto Sans CJK SC', sans-serif;

  th,
  td {
    padding: 7px 8px;
    font-size: 11px;
    line-height: 1.5;
    text-align: left;
    border: 1px solid #cbb3a9;
  }

  th {
    font-weight: 500;
    color: #4a3c35;
    background: #f7f1ee;
  }

  tfoot td {
    font-weight: 600;
    background: #fbf7f5;
  }
}

.t-name {
  width: 28%;
}

.t-spec {
  width: 18%;
}

.t-qty {
  width: 8%;
}

.t-price {
  width: 13%;
}

.t-amount {
  width: 13%;
}

.t-rate {
  width: 8%;
}

.t-tax {
  width: 12%;
}

.t-num {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.t-label {
  text-align: right;
}

.is-blank td {
  height: 26px;
}

.total-line {
  display: flex;
  align-items: stretch;
  border: 1px solid #cbb3a9;
  border-top: 0;
}

.total-upper {
  display: flex;
  flex: 1;
  gap: 12px;
  align-items: baseline;
  padding: 9px 10px;

  i {
    flex: none;
    width: 116px;
    font-family: 'Noto Sans CJK SC', sans-serif;
    font-size: 11px;
    font-style: normal;
    color: #6d5a52;
  }

  strong {
    font-size: 13px;
    letter-spacing: 0.04em;
  }
}

.total-lower {
  display: flex;
  gap: 6px;
  align-items: baseline;
  justify-content: flex-end;
  width: 210px;
  padding: 9px 10px;
  font-size: 14px;
  font-weight: 600;
  border-left: 1px solid #cbb3a9;

  i {
    font-family: 'Noto Sans CJK SC', sans-serif;
    font-size: 11px;
    font-style: normal;
    font-weight: 400;
    color: #6d5a52;
  }
}

.remark {
  display: flex;
  gap: 12px;
  padding: 9px 10px;
  border: 1px solid #cbb3a9;
  border-top: 0;
}

.remark-label {
  flex: none;
  width: 40px;
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 11px;
  color: #6d5a52;
}

.remark p {
  font-family: 'Noto Sans CJK SC', sans-serif;
  font-size: 10px;
  line-height: 1.6;
  color: #4a3c35;
}

.inv-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 10px 4px 0;
}

.foot-sign {
  display: flex;
  gap: 26px;

  p {
    font-family: 'Noto Sans CJK SC', sans-serif;
    font-size: 11px;
    color: #4a3c35;
  }
}

.foot-qr {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  span {
    font-family: 'Noto Sans CJK SC', sans-serif;
    font-size: 9px;
    color: #7c6a61;
  }
}

.seal {
  position: absolute;
  right: 74px;
  bottom: 74px;
  opacity: 0.58;
  transform: rotate(-9deg);
  pointer-events: none;
}
</style>
