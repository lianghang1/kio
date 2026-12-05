<script setup lang="ts">
import type { FeeLine } from '@/services/types'
import { computed } from 'vue'
import { money, pad2 } from '@/utils/format'

const props = withDefaults(defineProps<{
  items: FeeLine[]
  columns?: 1 | 2
}>(), {
  columns: 2,
})

const splitItems = computed(() => {
  if (props.columns === 1) {
    return [
      { items: props.items, offset: 0 },
    ]
  }
  const half = Math.ceil(props.items.length / 2)
  return [
    {
      items: props.items.slice(0, half),
      offset: 0,
    },
    {
      items: props.items.slice(half),
      offset: half,
    },
  ]
})
</script>

<template>
  <div class="fee-table" :class="columns === 1 ? 'is-single' : 'is-double'">
    <div v-for="(column, colIndex) in splitItems" :key="colIndex" class="fee-col">
      <table>
        <thead>
          <tr>
            <th class="col-no">
              序号
            </th>
            <th class="col-name">
              项目
            </th>
            <th class="col-qty">
              数量
            </th>
            <th class="col-price">
              单价
            </th>
            <th class="col-amount">
              金额
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in column.items" :key="item.id + index">
            <td class="col-no tnum">
              {{ pad2(column.offset + index + 1) }}
            </td>
            <td class="col-name">
              {{ item.name }}
            </td>
            <td class="col-qty tnum">
              {{ item.qty }}
            </td>
            <td class="col-price tnum">
              {{ money(item.unitPrice) }}
            </td>
            <td class="col-amount tnum">
              {{ money(item.amount) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped lang="scss">
.fee-table {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 28px;

  &.is-single {
    grid-template-columns: 1fr;
  }
}

.fee-col {
  min-width: 0;

  & + .fee-col {
    position: relative;

    &::before {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -14px;
      width: 1px;
      content: '';
      background: var(--t-line);
    }
  }
}

table {
  table-layout: fixed;
}

th {
  position: sticky;
  top: 0;
  z-index: 2;
  padding: 12px 8px;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: var(--t-muted);
  text-align: left;
  white-space: nowrap;
  background: var(--t-surface-2);
  border-bottom: 1px solid var(--t-line);
}

td {
  padding: 14px 8px;
  font-size: 22px;
  line-height: 1.3;
  color: var(--t-ink-2);
  border-bottom: 1px solid color-mix(in srgb, var(--t-line) 65%, transparent);
}

/* 双列排版时收紧字号与列宽，保证名称可完整显示 */
.is-double {
  th {
    padding: 11px 6px;
    font-size: 16px;
  }

  td {
    padding: 17px 6px;
    font-size: 19px;
  }

  .col-no {
    width: 40px;
    font-size: 15px;
  }

  .col-qty {
    width: 52px;
  }

  .col-price {
    width: 84px;
  }

  .col-amount {
    width: 96px;
  }
}

tbody tr:last-child td {
  border-bottom: 0;
}

.col-no {
  width: 54px;
  font-size: 17px;
  color: var(--t-muted);
}

.col-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--t-ink);
}

.col-qty {
  width: 54px;
  text-align: right;
}

.col-price {
  width: 96px;
  text-align: right;
}

.col-amount {
  width: 104px;
  font-weight: 600;
  text-align: right;
  color: var(--t-ink);
}

th.col-qty,
th.col-price,
th.col-amount {
  text-align: right;
}
</style>
