<script setup lang="ts">
import type { ScheduleBoard } from '@/services/types'
import dayjs from 'dayjs'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import ScheduleBoardView from '@/components/ScheduleBoard.vue'
import StateBlock from '@/components/StateBlock.vue'
import { apiErrorMessage, scheduleApi } from '@/services/api'
import { tenant } from '@/tenant'
import TButton from '@/ui/TButton.vue'

definePage({
  meta: {
    title: '火化排班',
    back: 'both',
    parent: '/',
  },
})

const router = useRouter()
const enabled = computed(() => tenant.value.features.cremationSchedule)

const DATE_OPTIONS = ['今天', '明天', '后天'].map((label, index) => {
  const d = dayjs().add(index, 'day')
  return {
    id: d.format('YYYY-MM-DD'),
    label,
    sub: d.format('MM-DD'),
  }
})

const date = ref(DATE_OPTIONS[0].id)
const board = ref<ScheduleBoard>()
const state = ref<'loading' | 'success' | 'error'>('loading')
const errorMsg = ref('')

async function load() {
  state.value = 'loading'
  errorMsg.value = ''
  try {
    board.value = await scheduleApi.cremation(date.value)
    state.value = 'success'
  }
  catch (error) {
    errorMsg.value = apiErrorMessage(error)
    state.value = 'error'
  }
}

function pickDate(id: string) {
  if (date.value === id)
    return
  date.value = id
  load()
}

onMounted(() => {
  if (enabled.value)
    load()
})
</script>

<template>
  <div class="schedule-page">
    <div class="lead-row">
      <p class="lead-note">
        {{ enabled ? '火化炉当日炉次与叫号进度，炉次安排以业务受理单与现场叫号为准。' : '该馆暂未开放火化炉次数据。' }}
      </p>
      <div v-if="enabled" class="date-switch">
        <button
          v-for="opt in DATE_OPTIONS"
          :key="opt.id"
          type="button"
          class="date-btn"
          :class="{ 'is-active': date === opt.id }"
          @click="pickDate(opt.id)"
        >
          <b>{{ opt.label }}</b>
          <em class="tnum">{{ opt.sub }}</em>
        </button>
      </div>
    </div>

    <section v-if="!enabled" class="is-off panel">
      <StateBlock
        icon="i-lucide:calendar-off"
        title="本馆未开通火化排班"
        description="该馆暂未开放火化炉次数据。如需了解炉次与叫号安排，请前往服务台咨询现场工作人员。"
      >
        <TButton variant="ghost" @click="router.push('/')">
          返回首页
        </TButton>
        <TButton @click="router.push('/info/staff')">
          联系现场工作人员
        </TButton>
      </StateBlock>
    </section>

    <template v-else>
      <section v-if="board?.queue" class="queue">
        <span class="queue-mesh" aria-hidden="true" />
        <div class="queue-main">
          <span class="queue-label">当前叫号</span>
          <strong class="queue-no tnum">{{ board.queue.current }}</strong>
          <span class="queue-sub">请到 3 号火化区候场</span>
        </div>

        <div class="queue-stat">
          <span>待火化</span>
          <b class="tnum">{{ board.queue.waiting }}<em>例</em></b>
        </div>
        <div class="queue-stat">
          <span>预计等待</span>
          <b class="tnum">{{ board.queue.estimateMinutes }}<em>分钟</em></b>
        </div>

        <p class="queue-note">
          {{ board.queue.note }}
        </p>
      </section>

      <section class="summary">
        <div v-for="item in board?.summary ?? []" :key="item.label" class="stat" :class="`tone-${item.tone}`">
          <span class="stat-label">{{ item.label }}</span>
          <span class="stat-value tnum">
            {{ item.value }}<em>{{ item.unit }}</em>
          </span>
        </div>
      </section>

      <section class="board-panel panel">
        <div v-if="state === 'loading'" class="board-skeleton">
          <i v-for="n in 4" :key="n" class="sk-row" />
        </div>

        <StateBlock
          v-else-if="state === 'error'"
          icon="i-lucide:cloud-off"
          tone="danger"
          title="排班数据读取失败"
          :description="errorMsg || '排班服务暂时不可用，请稍后重试。'"
        >
          <TButton variant="ghost" @click="router.push('/')">
            返回首页
          </TButton>
          <TButton @click="load">
            重新加载
          </TButton>
        </StateBlock>

        <ScheduleBoardView
          v-else-if="board"
          :columns="board.columns"
          :rows="board.rows"
          label="火化炉 / 区域"
        >
          <template #foot>
            <div class="legend">
              <span><i class="dot is-busy" />火化中</span>
              <span><i class="dot is-booked" />待火化</span>
              <span><i class="dot is-free" />空闲</span>
              <span><i class="dot is-maintain" />检修</span>
            </div>
            <span class="foot-note">
              {{ board.dateLabel }} · 数据由业务系统同步，仅供现场参考
            </span>
          </template>
        </ScheduleBoardView>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/panel.scss' as *;
@use '@/styles/schedule.scss' as sched;

.schedule-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 28px 40px 32px;
}

.lead-row {
  display: flex;
  flex: none;
  gap: 24px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.lead-note {
  min-width: 0;
  font-size: 17px;
  line-height: 1.5;
  color: var(--t-muted);
}

@include sched.date-switch;
@include sched.stat-strip(4);
@include sched.board-skeleton;
@include sched.legend;

.queue {
  position: relative;
  display: grid;
  flex: none;
  grid-template-columns: 300px 168px 186px minmax(0, 1fr);
  gap: 24px;
  align-items: center;
  padding: 24px 32px;
  margin-bottom: 20px;
  overflow: hidden;
  color: #fff;
  background:
    radial-gradient(60% 120% at 0% 0%, color-mix(in srgb, var(--t-cyan) 26%, transparent) 0%, transparent 60%),
    linear-gradient(140deg, color-mix(in srgb, var(--t-brand-deep) 92%, #000) 0%, var(--t-brand-deep) 62%, color-mix(in srgb, var(--t-brand) 70%, #000) 100%);
  border: 1px solid color-mix(in srgb, var(--t-cyan) 26%, transparent);
  border-radius: var(--t-radius);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 22px 44px -30px rgba(6, 22, 38, 0.95);
}

.queue-mesh {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(122, 216, 242, 0.1) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(122, 216, 242, 0.1) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(90% 120% at 100% 0%, #000 0%, transparent 68%);
}

.queue-main {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.queue-label {
  font-size: 16px;
  letter-spacing: 0.18em;
  color: rgba(255, 255, 255, 0.56);
}

.queue-no {
  font-size: 78px;
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: 0.02em;
  color: #fff;
  text-shadow: 0 0 28px rgba(95, 216, 242, 0.55);
}

.queue-sub {
  font-size: 17px;
  color: rgba(255, 255, 255, 0.6);
}

.queue-stat {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 26px;
  border-left: 1px solid rgba(255, 255, 255, 0.14);

  span {
    font-size: 16px;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.56);
  }

  b {
    font-size: 46px;
    font-weight: 600;
    line-height: 1;
    color: #fff;
  }

  em {
    margin-left: 6px;
    font-family: var(--font-sans);
    font-size: 16px;
    font-style: normal;
    font-weight: 400;
    color: rgba(255, 255, 255, 0.55);
  }
}

.queue-note {
  position: relative;
  padding-left: 26px;
  font-size: 16px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.58);
  border-left: 1px solid rgba(255, 255, 255, 0.14);
}

.panel.is-off {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
}

.board-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  @include panel;
}
</style>
