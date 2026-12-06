import type { ScheduleBoard, ScheduleColumn, ScheduleRow, ScheduleSummaryItem, SlotState } from '@/services/types'
import dayjs from 'dayjs'

/**
 * 排班公示的演示数据。
 * 真实项目里由业务系统按日期推送，这里按「今天 / 明天 / 后天」生成稳定可复现的档期，
 * 时段内只展示状态与脱敏提示，不出现家属姓名等信息。
 */

const WEEKDAYS = [
  '周日',
  '周一',
  '周二',
  '周三',
  '周四',
  '周五',
  '周六',
]

const COLUMNS: ScheduleColumn[] = [
  { id: 's1', label: '08:00–10:00', sub: '第 1 场' },
  { id: 's2', label: '10:00–12:00', sub: '第 2 场' },
  { id: 's3', label: '13:00–15:00', sub: '第 3 场' },
  { id: 's4', label: '15:00–17:00', sub: '第 4 场' },
]

interface RowSeed {
  name: string
  meta: string
  /** B 使用中 / K 已预约 / F 空闲 / D 已结束 / M 检修 */
  patterns: [string, string, string]
}

const HALLS: RowSeed[] = [
  {
    name: '松鹤厅',
    meta: '1F · 120 座',
    patterns: ['BBKF', 'KBBF', 'FKBB'],
  },
  {
    name: '安宁厅',
    meta: '1F · 80 座',
    patterns: ['BKFK', 'BBKF', 'KBBK'],
  },
  {
    name: '追思厅',
    meta: '2F · 60 座',
    patterns: ['KBBF', 'FKBB', 'BBKF'],
  },
  {
    name: '永怀厅',
    meta: '2F · 40 座',
    patterns: ['FKBF', 'KBKF', 'KKBB'],
  },
  {
    name: '思源厅',
    meta: '3F · 30 座',
    patterns: ['BFKB', 'BFBK', 'FKBK'],
  },
  {
    name: '清和厅',
    meta: '3F · 24 座 · 维护中',
    patterns: ['MMMM', 'MMMM', 'MMMM'],
  },
]

const FURNACES: RowSeed[] = [
  {
    name: '1# 平板炉',
    meta: '火化区 A',
    patterns: ['BKFF', 'KBBF', 'FBBK'],
  },
  {
    name: '2# 平板炉',
    meta: '火化区 A',
    patterns: ['BBKF', 'BBKF', 'KBBF'],
  },
  {
    name: '3# 高档炉',
    meta: '火化区 B',
    patterns: ['KBFF', 'FKBK', 'BFKB'],
  },
  {
    name: '4# 高档炉',
    meta: '火化区 B · 检修',
    patterns: ['MMMM', 'MMMM', 'MMMM'],
  },
]

const LETTER_STATE: Record<string, SlotState> = {
  B: 'busy',
  K: 'booked',
  F: 'free',
  D: 'done',
  M: 'maintain',
}

const HALL_LABEL: Record<SlotState, string> = {
  busy: '使用中',
  booked: '已预约',
  free: '空闲',
  done: '已结束',
  maintain: '维护',
}

const HALL_NOTE: Record<SlotState, string[]> = {
  busy: ['仪式进行中', '家属告别', '追悼会'],
  booked: ['已预约', '已预约 · 待确认'],
  free: [],
  done: ['已结束'],
  maintain: ['设备维护'],
}

const CREMATION_LABEL: Record<SlotState, string> = {
  busy: '火化中',
  booked: '待火化',
  free: '空闲',
  done: '已完成',
  maintain: '检修',
}

const CREMATION_NOTE: Record<SlotState, string[]> = {
  busy: ['预计 10:40 完成', '预计 11:20 完成', '预计 14:30 完成'],
  booked: ['排队等待', '排队 2 位', '排队 3 位'],
  free: [],
  done: ['已完成'],
  maintain: ['炉体检修'],
}

function dayOffset(date: string): number {
  const diff = dayjs(date).startOf('day').diff(dayjs().startOf('day'), 'day')
  if (!Number.isFinite(diff))
    return 0
  return Math.min(2, Math.max(0, diff))
}

function buildRows(seeds: RowSeed[], offset: number, kind: 'hall' | 'cremation'): ScheduleRow[] {
  const label = kind === 'hall'
    ? HALL_LABEL
    : CREMATION_LABEL
  const notes = kind === 'hall'
    ? HALL_NOTE
    : CREMATION_NOTE
  return seeds.map((seed, rowIndex) => {
    const pattern = seed.patterns[offset]
    return {
      id: `${kind}-${rowIndex}`,
      name: seed.name,
      meta: seed.meta,
      slots: pattern.split('').map((letter, colIndex) => {
        const state = LETTER_STATE[letter] ?? 'free'
        const pool = notes[state]
        return {
          id: `${kind}-${rowIndex}-${colIndex}`,
          state,
          label: label[state],
          note: pool.length > 0
            ? pool[(rowIndex + colIndex + offset) % pool.length]
            : undefined,
          progress: state === 'busy'
            ? [0.62, 0.38, 0.74, 0.48][(rowIndex + colIndex) % 4]
            : undefined,
        }
      }),
    }
  })
}

function countSlots(rows: ScheduleRow[], state: SlotState): number {
  return rows.reduce(
    (acc, row) => acc + row.slots.filter(slot => slot.state === state).length,
    0,
  )
}

function dateContext(date: string) {
  const d = dayjs(date)
  return {
    date: d.format('YYYY-MM-DD'),
    dateLabel: `${d.format('M月D日')} ${WEEKDAYS[d.day()]}`,
    updatedAt: dayjs().format('HH:mm'),
  }
}

export function hallScheduleBoard(date: string): ScheduleBoard {
  const offset = dayOffset(date)
  const rows = buildRows(HALLS, offset, 'hall')
  const busy = countSlots(rows, 'busy')
  const booked = countSlots(rows, 'booked')
  const free = countSlots(rows, 'free')
  const summary: ScheduleSummaryItem[] = [
    {
      label: '今日场次',
      value: String(busy + booked),
      unit: '场',
      tone: 'brand',
    },
    {
      label: '使用中',
      value: String(busy),
      unit: '场',
      tone: 'accent',
    },
    {
      label: '空闲时段',
      value: String(free),
      unit: '个',
      tone: 'muted',
    },
    {
      label: '维护厅堂',
      value: '1',
      unit: '间',
      tone: 'warn',
    },
  ]
  return {
    ...dateContext(date),
    summary,
    columns: COLUMNS,
    rows,
  }
}

export function cremationScheduleBoard(date: string): ScheduleBoard {
  const offset = dayOffset(date)
  const rows = buildRows(FURNACES, offset, 'cremation')
  const busy = countSlots(rows, 'busy')
  const booked = countSlots(rows, 'booked')
  const summary: ScheduleSummaryItem[] = [
    {
      label: '今日炉次',
      value: String(busy + booked + 8),
      unit: '例',
      tone: 'brand',
    },
    {
      label: '进行中',
      value: String(busy),
      unit: '炉',
      tone: 'accent',
    },
    {
      label: '已完成',
      value: '8',
      unit: '例',
      tone: 'muted',
    },
    {
      label: '检修',
      value: '1',
      unit: '台',
      tone: 'warn',
    },
  ]
  return {
    ...dateContext(date),
    summary,
    columns: COLUMNS,
    rows,
    queue: {
      current: offset === 0
        ? 'A018'
        : 'A021',
      waiting: offset === 0
        ? 5
        : 7,
      estimateMinutes: offset === 0
        ? 35
        : 50,
      note: '请留意叫号屏与广播，过号需重新排队',
    },
  }
}
