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
    title: '礼厅排班',
    back: 'both',
    parent: '/',
  },
})

const router = useRouter()
const enabled = computed(() => tenant.value.features.hallSchedule)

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
    board.value = await scheduleApi.hall(date.value)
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
        {{ enabled ? '告别厅、守灵间当日时段占用情况，具体仪式安排以业务受理单为准。' : '该馆暂未开放厅堂档期数据。' }}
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
        title="本馆未开通礼厅排班"
        description="该馆暂未开放厅堂档期数据。如需了解厅堂使用安排，请前往服务台咨询现场工作人员。"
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
      <section class="summary">
        <div v-for="item in board?.summary ?? []" :key="item.label" class="stat" :class="`tone-${item.tone}`">
          <span class="stat-label">{{ item.label }}</span>
          <span class="stat-value tnum">
            {{ item.value }}<em>{{ item.unit }}</em>
          </span>
        </div>
        <div class="stat tone-time">
          <span class="stat-label">数据更新</span>
          <span class="stat-value tnum">
            {{ board?.updatedAt ?? '--:--' }}<em>今日</em>
          </span>
        </div>
      </section>

      <section class="board-panel panel">
        <div v-if="state === 'loading'" class="board-skeleton">
          <i v-for="n in 6" :key="n" class="sk-row" />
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
          label="厅堂 / 位置"
        >
          <template #foot>
            <div class="legend">
              <span><i class="dot is-busy" />使用中</span>
              <span><i class="dot is-booked" />已预约</span>
              <span><i class="dot is-free" />空闲</span>
              <span><i class="dot is-maintain" />维护</span>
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
@include sched.stat-strip(5);
@include sched.board-skeleton;
@include sched.legend;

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
