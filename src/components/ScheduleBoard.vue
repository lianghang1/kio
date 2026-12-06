<script setup lang="ts">
import type { ScheduleColumn, ScheduleRow } from '@/services/types'

withDefaults(defineProps<{
  columns: ScheduleColumn[]
  rows: ScheduleRow[]
  label?: string
}>(), {
  label: '厅堂 / 炉号',
})
</script>

<template>
  <div class="schedule-board" :style="{ '--cols': columns.length }">
    <div class="board-head">
      <span class="head-label">{{ label }}</span>
      <span v-for="col in columns" :key="col.id" class="head-col">
        <b class="tnum">{{ col.label }}</b>
        <em v-if="col.sub">{{ col.sub }}</em>
      </span>
    </div>

    <div class="board-body">
      <div v-for="row in rows" :key="row.id" class="board-row">
        <span class="row-label">
          <b>{{ row.name }}</b>
          <em>{{ row.meta }}</em>
        </span>
        <span v-for="slot in row.slots" :key="slot.id" class="board-cell">
          <span class="slot" :class="`is-${slot.state}`">
            <b>{{ slot.label }}</b>
            <em v-if="slot.note">{{ slot.note }}</em>
            <i v-if="slot.state === 'busy'" class="pulse" aria-hidden="true" />
            <span v-if="slot.progress" class="bar" aria-hidden="true">
              <i :style="{ width: `${Math.round(slot.progress * 100)}%` }" />
            </span>
          </span>
        </span>
      </div>
    </div>

    <div v-if="$slots.foot" class="board-foot">
      <slot name="foot" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.schedule-board {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.board-head,
.board-row {
  display: grid;
  grid-template-columns: 232px repeat(var(--cols), minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
}

.board-head {
  flex: none;
  padding: 18px 26px;
  background: var(--t-surface-2);
  border-bottom: 1px solid var(--t-line);
}

.head-label {
  display: flex;
  align-items: center;
  font-size: 16px;
  letter-spacing: 0.16em;
  color: var(--t-muted);
}

.head-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: flex-start;
  justify-content: center;

  b {
    font-size: 19px;
    font-weight: 600;
    letter-spacing: 0.01em;
    color: var(--t-ink);
  }

  em {
    font-size: 14px;
    font-style: normal;
    letter-spacing: 0.08em;
    color: var(--t-muted);
  }
}

.board-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 6px 26px 10px;
}

.board-row {
  flex: 1;
  min-height: 0;
  padding: 7px 0;

  & + & {
    border-top: 1px dashed color-mix(in srgb, var(--t-line) 80%, transparent);
  }
}

.row-label {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  min-width: 0;

  b {
    font-size: 25px;
    font-weight: 600;
    letter-spacing: 0.01em;
    color: var(--t-ink);
  }

  em {
    font-size: 15px;
    font-style: normal;
    color: var(--t-muted);
  }
}

.board-cell {
  display: flex;
  min-width: 0;
}

/* 时段块：状态靠填充/描边/纹理区分，不只靠颜色 */
.slot {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  padding: 10px 16px;
  overflow: hidden;
  border: 1px solid transparent;
  border-radius: 6px;

  b {
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0.01em;
  }

  em {
    overflow: hidden;
    font-size: 15px;
    font-style: normal;
    line-height: 1.35;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &.is-busy {
    color: #fff;
    background:
      radial-gradient(120% 160% at 100% 0%, color-mix(in srgb, var(--t-cyan) 34%, transparent) 0%, transparent 62%),
      linear-gradient(
        152deg,
        color-mix(in srgb, var(--t-brand) 82%, #000) 0%,
        color-mix(in srgb, var(--t-brand-deep) 92%, #000) 100%
      );
    border-color: color-mix(in srgb, var(--t-cyan) 40%, transparent);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.16),
      0 10px 24px -16px rgba(6, 22, 38, 0.9);

    em {
      color: rgba(255, 255, 255, 0.68);
    }

    &::before {
      position: absolute;
      top: 12px;
      bottom: 12px;
      left: 0;
      width: 3px;
      content: '';
      background: linear-gradient(180deg, var(--t-cyan), color-mix(in srgb, var(--t-cyan) 20%, transparent));
      border-radius: 0 3px 3px 0;
    }
  }

  &.is-booked {
    color: var(--t-brand);
    background: color-mix(in srgb, var(--t-brand-soft) 76%, var(--t-surface));
    border-color: color-mix(in srgb, var(--t-brand) 26%, transparent);
    border-style: dashed;

    em {
      color: color-mix(in srgb, var(--t-brand) 70%, var(--t-muted));
    }
  }

  &.is-free {
    color: var(--t-muted);
    background: transparent;
    border-color: color-mix(in srgb, var(--t-line) 92%, transparent);
    border-style: dashed;

    b {
      font-weight: 500;
      color: color-mix(in srgb, var(--t-muted) 86%, transparent);
    }
  }

  &.is-done {
    color: var(--t-muted);
    background: var(--t-surface-2);
    border-color: var(--t-line);

    b {
      font-weight: 500;
    }
  }

  &.is-maintain {
    color: var(--t-warn);
    background:
      repeating-linear-gradient(
        -45deg,
        color-mix(in srgb, var(--t-warn) 9%, transparent) 0 6px,
        transparent 6px 14px
      ),
      var(--t-surface);
    border-color: color-mix(in srgb, var(--t-warn) 30%, transparent);

    em {
      color: color-mix(in srgb, var(--t-warn) 72%, var(--t-muted));
    }
  }
}

.bar {
  position: absolute;
  right: 16px;
  bottom: 14px;
  left: 16px;
  height: 3px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 2px;

  i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, rgba(95, 216, 242, 0.55), #7fe4fa);
    border-radius: 2px;
  }
}

.pulse {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 7px;
  height: 7px;
  background: #5fd8f2;
  border-radius: 50%;
  box-shadow: 0 0 10px rgba(95, 216, 242, 0.9);
  animation: slot-pulse 2.6s ease-in-out infinite;
}

@keyframes slot-pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.35;
  }
}

.board-foot {
  display: flex;
  flex: none;
  gap: 24px;
  align-items: center;
  justify-content: space-between;
  padding: 16px 26px;
  border-top: 1px solid var(--t-line);
}
</style>
