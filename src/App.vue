<script setup lang="ts">
import TerminalShell from '@/components/TerminalShell.vue'
</script>

<template>
  <TerminalShell>
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in">
        <KeepAlive :include="['MallPage']">
          <component :is="Component" :key="route.path" />
        </KeepAlive>
      </Transition>
    </RouterView>
  </TerminalShell>
</template>

<style lang="scss">
.page-enter-active,
.page-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* 高频交互的按压反馈统一在全局，避免每页重复写 */
.tap-scale {
  transition: transform 0.09s ease;
}

.tap-scale:active {
  transform: scale(0.988);
}
</style>
