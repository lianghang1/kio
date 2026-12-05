import type { DemoDeviceCase } from '@/mock/demo'
import { reactive } from 'vue'

export type SimChannel = 'card' | 'scan'

interface SimEvent {
  channel: SimChannel
  result: DemoDeviceCase
  at: number
}

/** 演示台 → 身份识别页的设备事件通道 */
export const simState = reactive<{ event: SimEvent | null }>({ event: null })

export function simulateDevice(channel: SimChannel, result: DemoDeviceCase) {
  simState.event = {
    channel,
    result,
    at: Date.now(),
  }
}
