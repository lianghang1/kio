import {
  defineConfig,
  presetIcons,
  presetWind3,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss'

export default defineConfig({
  presets: [
    presetWind3({ preflight: false }),
    presetIcons({
      scale: 1,
      warn: false,
      extraProperties: {
        'display': 'inline-block',
        'vertical-align': 'middle',
      },
    }),
  ],
  transformers: [
    transformerDirectives(),
    transformerVariantGroup(),
  ],
  theme: {
    colors: {
      // 全部指向租户主题变量，换皮无需重建样式
      'brand': 'var(--t-brand)',
      'brand-deep': 'var(--t-brand-deep)',
      'brand-soft': 'var(--t-brand-soft)',
      'accent': 'var(--t-accent)',
      'accent-soft': 'var(--t-accent-soft)',
      'gold': 'var(--t-gold)',
      'ink': 'var(--t-ink)',
      'ink-2': 'var(--t-ink-2)',
      'muted': 'var(--t-muted)',
      'line': 'var(--t-line)',
      'surface': 'var(--t-surface)',
      'surface-2': 'var(--t-surface-2)',
      'canvas': 'var(--t-canvas)',
      'danger': 'var(--t-danger)',
      'danger-soft': 'var(--t-danger-soft)',
      'success': 'var(--t-success)',
      'success-soft': 'var(--t-success-soft)',
      'warn': 'var(--t-warn)',
    },
    borderRadius: {
      panel: 'var(--t-radius)',
      key: 'var(--t-radius-key)',
    },
    fontSize: {
      'micro': ['18px', '26px'],
      'caption': ['20px', '30px'],
      'small': ['22px', '32px'],
      'body-sm': ['24px', '36px'],
      'body': ['28px', '42px'],
      'lead': ['32px', '46px'],
      'title-sm': ['36px', '46px'],
      'title': ['40px', '52px'],
      'headline': ['52px', '64px'],
      'display': ['68px', '80px'],
      'hero': ['84px', '96px'],
      'huge': ['108px', '112px'],
    },
    spacing: {
      22: '88px',
      26: '104px',
      34: '136px',
    },
  },
  shortcuts: {
    // 触控热区下限 88px，终端全站复用
    'hotzone': 'min-h-22 flex items-center select-none',
    'panel': 'bg-surface rounded-panel border border-line/70',
    'num': 'tabular-nums text-right',
    'kicker': 'text-micro tracking-[0.18em] font-600 text-muted',
    'focus-ring': 'outline-none focus-visible:ring-4 focus-visible:ring-brand/25',
    'press': 'transition-transform duration-100 active:scale-[0.985]',
  },
  safelist: [
    'i-lucide:chevron-right',
    'i-lucide:arrow-right',
    'i-lucide:check',
  ],
})
