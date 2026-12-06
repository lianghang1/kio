import type { TenantPreset } from '../types'

/** 墨绿：偏人文、弱科技感，用于偏好亲和调性的馆 */
export const inkGreenPreset: TenantPreset = {
  id: 'ink-green',
  name: '安澜殡仪馆',
  shortName: '安澜',
  terminalNo: 'AL-B07',
  hotline: '0571-8666 3300',
  theme: {
    brand: '#1e5648',
    brandDeep: '#0b2620',
    brandSoft: '#e6efe9',
    accent: '#946f36',
    accentSoft: '#f1eadb',
    mall: '#1d6353',
    gold: '#a98a54',
    ink: '#152420',
    ink2: '#3f534c',
    muted: '#6e8079',
    line: '#d8e2dc',
    surface: '#ffffff',
    surface2: '#f4f7f5',
    canvas: '#ecf1ee',
    success: '#1f6f52',
    successSoft: '#e4f0e9',
  },
  /** 该馆未开放火化炉次公示，首页只出现「礼厅排班」 */
  features: {
    invoice: true,
    mall: true,
    hallSchedule: true,
    cremationSchedule: false,
  },
}
