import type { TenantPreset } from '../types'

/** 夜间模式：低照度环境下的深色终端（如 24 小时值守厅） */
export const nightPreset: TenantPreset = {
  id: 'night',
  name: '宁和殡仪馆',
  shortName: '宁和',
  theme: {
    brand: '#2a7fa8',
    brandDeep: '#071219',
    brandSoft: '#122935',
    accent: '#37a08c',
    accentSoft: '#122e2a',
    mall: '#226f60',
    gold: '#c2a268',
    ink: '#e9f1f6',
    ink2: '#b6c6d2',
    muted: '#8197a6',
    line: '#25343f',
    surface: '#111f29',
    surface2: '#16262f',
    canvas: '#0a151c',
    danger: '#d4705f',
    dangerSoft: '#2a1a18',
    success: '#4bb392',
    successSoft: '#102a24',
    warn: '#d0a05a',
  },
  features: {
    invoice: true,
    mall: true,
    hallSchedule: true,
    cremationSchedule: true,
  },
}
