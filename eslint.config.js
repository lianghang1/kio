import antfu from '@antfu/eslint-config'

export default antfu(
  {
    vue: true,
    typescript: true,
    unocss: true,
    jsonc: true,
    yaml: false,
    markdown: false,
    ignores: [
      'dist/**',
      'node_modules/**',
      'src/types/auto/**',
      'src/types/api/**',
    ],
  },
  {
    rules: {
      'no-console': [
        'warn',
        {
          allow: ['warn', 'error', 'info'],
        },
      ],
      'ts/no-explicit-any': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/html-self-closing': 'off',
      'style/max-statements-per-line': 'off',
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/component-name-in-template-casing': [
        'error',
        'PascalCase',
        {
          registeredComponentsOnly: false,
        },
      ],
    },
  },
)
