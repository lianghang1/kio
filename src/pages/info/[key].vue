<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { setPageTitle } from '@/composables/usePageTitle'
import { staffApi } from '@/services/api'
import { tenant } from '@/tenant'
import { feedback } from '@/ui/feedback'
import TButton from '@/ui/TButton.vue'
import { routeParam } from '@/utils/route'

definePage({
  meta: {
    title: '服务信息',
    back: 'both',
    parent: '/',
  },
})

interface InfoConfig {
  title: string
  kicker: string
  subtitle: string
  icon: string
  summary: string
  points: string[]
  staff?: boolean
}

const PAGES: Record<string, InfoConfig> = {
  appointment: {
    title: '预约办理',
    kicker: '到馆预约',
    subtitle: '告别厅、守灵间与仪式时段的现场预约入口。',
    icon: 'i-lucide:calendar-check',
    summary: '预约需要结合厅堂档期与业务安排确认，本阶段保留首页入口，详细预约流程将在后续版本接入。',
    points: ['查看可预约的厅堂与时段', '选择时段并登记办理人信息', '预约成功后生成到馆凭证'],
  },
  progress: {
    title: '业务进度查询',
    kicker: '进度查询',
    subtitle: '凭业务单号查询办理进度。',
    icon: 'i-lucide:route',
    summary: '进度节点由业务系统实时推送，本阶段保留首页入口，详细查询页面将在后续版本接入。',
    points: ['输入业务单号查询', '查看各环节办理时间', '异常节点提示与联系方式'],
  },
  pricing: {
    title: '收费公示',
    kicker: '信息公开',
    subtitle: '殡葬服务收费项目与标准公示。',
    icon: 'i-lucide:table-2',
    summary: '收费项目与标准由价格主管部门备案后发布，本阶段不展示示例价目，待取得正式公示内容后接入。',
    points: ['基本服务收费项目', '延伸服务收费项目', '惠民减免政策说明'],
  },
  services: {
    title: '服务项目',
    kicker: '服务一览',
    subtitle: '馆内服务内容与办理方式一览。',
    icon: 'i-lucide:layers',
    summary: '服务项目清单将按馆内实际服务能力配置，本阶段保留入口，内容页待业务资料确认后补充。',
    points: ['遗体接运与冷藏', '告别仪式与礼厅服务', '火化、寄存与安放服务'],
  },
  guide: {
    title: '办事指南',
    kicker: '办理指引',
    subtitle: '办理流程与所需材料说明。',
    icon: 'i-lucide:book-open',
    summary: '办事指南需与当地殡葬管理规定保持一致，本阶段保留入口，正式内容将在资料确认后上线。',
    points: ['办理流程与所需证件', '现场办理注意事项', '常见问题说明'],
  },
  about: {
    title: '单位介绍',
    kicker: '关于我们',
    subtitle: '机构概况、馆区分布与服务承诺。',
    icon: 'i-lucide:building-2',
    summary: '机构简介、馆区分布与服务承诺将在取得正式宣传资料后接入，本阶段仅保留首页入口。',
    points: ['机构简介与服务承诺', '馆区分布与功能区域', '服务时间与联系方式'],
  },
  policy: {
    title: '政策法规',
    kicker: '政策公开',
    subtitle: '殡葬管理相关规定。',
    icon: 'i-lucide:scale',
    summary: '政策法规内容需引用正式发布文本，本阶段保留入口，待法规文本确认后接入。',
    points: ['殡葬管理条例', '惠民殡葬政策', '价格与收费管理规定'],
  },
  staff: {
    title: '人工服务',
    kicker: '现场协助',
    subtitle: '操作遇到困难时，可呼叫现场工作人员协助办理。',
    icon: 'i-lucide:headset',
    summary: '按下呼叫按钮后，服务台将收到本终端的位置与呼叫时间，工作人员会尽快到达。',
    points: ['协助完成身份核验与业务查询', '协助核对费用与支付', '协助打印凭证与发票'],
    staff: true,
  },
}

const route = useRoute()
const router = useRouter()
const calling = ref(false)
const called = ref(false)

const config = computed(() => PAGES[routeParam(route, 'key')])

/* 导航栏标题跟随信息子页切换（收费公示 / 办事指南 / 单位介绍 …） */
watch(config, (value) => {
  setPageTitle(value?.title ?? '')
}, { immediate: true })

async function callStaff() {
  if (calling.value || called.value)
    return
  calling.value = true
  try {
    await staffApi.call()
    called.value = true
    feedback.success('已通知现场工作人员', '请在终端前稍候，工作人员将尽快到达')
  }
  catch {
    feedback.error('呼叫未成功', `请直接前往服务台，或拨打服务热线 ${tenant.value.hotline}`)
  }
  finally {
    calling.value = false
  }
}
</script>

<template>
  <div v-if="config" class="info-page">
    <p class="info-note">
      {{ config.subtitle }}
    </p>

    <section class="info-card">
      <div class="info-head">
        <span class="info-icon">
          <span :class="config.icon" class="text-[34px]" />
        </span>
        <div class="info-head-copy">
          <h2 class="info-title">
            {{ config.title }}
          </h2>
          <span class="info-tag">本阶段未展开详细页面</span>
        </div>
      </div>

      <p class="info-summary">
        {{ config.summary }}
      </p>

      <div class="points">
        <p class="points-label">
          后续将提供
        </p>
        <ul>
          <li v-for="point in config.points" :key="point">
            <span class="i-lucide:dot text-[26px]" />
            {{ point }}
          </li>
        </ul>
      </div>

      <div v-if="config.staff" class="staff-block">
        <div class="hotline">
          <span class="hotline-label">服务热线</span>
          <span class="hotline-value tnum">{{ tenant.hotline }}</span>
          <span class="hotline-time">{{ tenant.hotlineTime }} · {{ tenant.address }}</span>
        </div>
        <TButton size="lg" :loading="calling" :disabled="called" class="call-btn" @click="callStaff">
          <span class="i-lucide:bell-ring text-[24px]" />
          {{ called ? '已呼叫，请稍候' : '呼叫现场工作人员' }}
        </TButton>
      </div>

      <div class="info-actions">
        <TButton variant="ghost" size="lg" @click="router.back()">
          返回上一级
        </TButton>
        <TButton variant="dark" size="lg" @click="router.push('/')">
          返回首页
        </TButton>
      </div>
    </section>
  </div>

  <div v-else class="info-page">
    <section class="info-card is-missing">
      <h2 class="info-title">
        页面不存在
      </h2>
      <p class="info-summary">
        未找到对应的功能入口，请返回首页重新选择。
      </p>
      <TButton variant="dark" size="lg" @click="router.push('/')">
        返回首页
      </TButton>
    </section>
  </div>
</template>

<style scoped lang="scss">
.info-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 28px 40px 32px;
}

.info-note {
  flex: none;
  font-size: 17px;
  color: var(--t-muted);
}

.info-card {
  display: flex;
  flex: none;
  flex-direction: column;
  max-width: 100%;
  padding: 40px 44px;
  background: var(--t-surface);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);

  &.is-missing {
    flex: none;
    align-items: flex-start;
    gap: 18px;
    margin-top: 40px;
  }
}

.info-head {
  display: flex;
  gap: 20px;
  align-items: center;
}

.info-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  color: var(--t-brand);
  background: var(--t-brand-soft);
  border-radius: 8px;
}

.info-head-copy {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-title {
  font-size: 38px;
  font-weight: 600;
  color: var(--t-ink);
}

.info-tag {
  align-self: flex-start;
  padding: 3px 12px;
  font-size: 16px;
  color: var(--t-warn);
  letter-spacing: 0.04em;
  background: color-mix(in srgb, var(--t-warn) 10%, transparent);
  border-radius: 4px;
}

.info-summary {
  max-width: 820px;
  margin-top: 24px;
  font-size: 22px;
  line-height: 1.75;
  color: var(--t-ink-2);
}

.points {
  margin-top: 30px;
  padding-top: 26px;
  border-top: 1px solid var(--t-line);
}

.points-label {
  font-size: 16px;
  letter-spacing: 0.14em;
  color: var(--t-muted);
}

.points ul {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}

.points li {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 21px;
  color: var(--t-ink-2);
}

.staff-block {
  display: flex;
  gap: 32px;
  align-items: center;
  justify-content: space-between;
  padding: 26px 30px;
  margin-top: 30px;
  background: var(--t-surface-2);
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius);
}

.hotline {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hotline-label {
  font-size: 16px;
  letter-spacing: 0.12em;
  color: var(--t-muted);
}

.hotline-value {
  font-size: 44px;
  font-weight: 600;
  line-height: 1.15;
  color: var(--t-brand-deep);
}

.hotline-time {
  font-size: 16px;
  color: var(--t-muted);
}

.call-btn {
  flex: none;
  min-width: 360px;
}

.info-actions {
  display: flex;
  gap: 14px;
  padding-top: 36px;
}
</style>
