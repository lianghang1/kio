import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import RekaUiResolver from 'reka-ui/resolver'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'
import VueRouter from 'vue-router/vite'

export default defineConfig({
  base: './',
  plugins: [
    // 文件夹式路由：src/pages 即路由表
    VueRouter({
      routesFolder: 'src/pages',
      dts: 'src/types/auto/typed-router.d.ts',
      importMode: 'async',
      exclude: ['**/components/**'],
      // 路径大小写敏感（下一大版本的默认值，显式声明以免告警）
      caseSensitive: true,
    }),
    vue(),
    UnoCSS(),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'pinia',
        {
          '@vueuse/core': [
            'useIntervalFn',
            'useEventListener',
            'useTimeoutFn',
            'useNow',
            'useDebounceFn',
            'useElementSize',
          ],
        },
      ],
      dts: 'src/types/auto/auto-imports.d.ts',
      vueTemplate: true,
    }),
    Components({
      dirs: ['src/ui', 'src/components'],
      resolvers: [
        RekaUiResolver(),
      ],
      dts: 'src/types/auto/components.d.ts',
      deep: true,
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2022',
    cssCodeSplit: false,
  },
})
