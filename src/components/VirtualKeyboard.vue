<script setup lang="ts">
import { computed, ref } from 'vue'

withDefaults(defineProps<{
  mode?: 'digit' | 'general'
  allowX?: boolean
  showSubmit?: boolean
}>(), {
  mode: 'digit',
  allowX: true,
  showSubmit: false,
})

const emit = defineEmits<{
  key: [value: string]
  backspace: []
  clear: []
  submit: []
}>()

const layer = ref<'letter' | 'symbol'>('letter')
const shift = ref(false)

const digitRows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
]

const qwerty = computed(() => {
  const rows = [
    [
      'q',
      'w',
      'e',
      'r',
      't',
      'y',
      'u',
      'i',
      'o',
      'p',
    ],
    [
      'a',
      's',
      'd',
      'f',
      'g',
      'h',
      'j',
      'k',
      'l',
    ],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  ]
  return rows.map(row => row.map(k => (shift.value
    ? k.toUpperCase()
    : k)))
})

const symbolRows = [
  [
    '-',
    '_',
    '/',
    ':',
    '.',
    '@',
    '#',
    '&',
    '*',
    '+',
  ],
  [
    '(',
    ')',
    '[',
    ']',
    '{',
    '}',
    '<',
    '>',
    '%',
    '¥',
  ],
  [
    '!',
    '?',
    ',',
    ';',
    '\'',
    '"',
    '~',
    '^',
    '=',
    '$',
  ],
]

function press(value: string) {
  emit('key', value)
}
</script>

<template>
  <div class="keyboard" :class="mode === 'digit' ? 'kbd-digit' : 'kbd-general'" @pointerdown.stop>
    <template v-if="mode === 'digit'">
      <template v-for="(row, rowIndex) in digitRows" :key="rowIndex">
        <button v-for="d in row" :key="d" type="button" class="key" @click="press(d)">
          {{ d }}
        </button>
        <button
          v-if="rowIndex === 0"
          type="button"
          class="key is-action"
          aria-label="删除"
          @click="emit('backspace')"
        >
          <span class="i-lucide:delete text-[28px]" />
        </button>
        <button
          v-else-if="rowIndex === 1"
          type="button"
          class="key is-action"
          aria-label="输入字母 X"
          :disabled="!allowX"
          @click="press('X')"
        >
          X
        </button>
        <button v-else type="button" class="key is-action is-text" @click="emit('clear')">
          清空
        </button>
      </template>
      <button type="button" class="key key-zero" @click="press('0')">
        0
      </button>
    </template>

    <template v-else>
      <template v-if="layer === 'letter'">
        <button
          v-for="d in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']"
          :key="d"
          type="button"
          class="key is-digit"
          @click="press(d)"
        >
          {{ d }}
        </button>
        <button v-for="k in qwerty[0]" :key="k" type="button" class="key is-letter" @click="press(k)">
          {{ k }}
        </button>
        <button type="button" class="key is-action" aria-label="切换大小写" @click="shift = !shift">
          <span class="i-lucide:arrow-big-up text-[22px]" />
        </button>
        <button v-for="k in qwerty[1]" :key="k" type="button" class="key is-letter" @click="press(k)">
          {{ k }}
        </button>
        <button v-for="k in qwerty[2]" :key="k" type="button" class="key is-letter" @click="press(k)">
          {{ k }}
        </button>
        <button type="button" class="key is-action span-3" aria-label="删除" @click="emit('backspace')">
          <span class="i-lucide:delete text-[26px]" />
        </button>
      </template>

      <template v-else>
        <button v-for="k in symbolRows.flat()" :key="k" type="button" class="key is-letter" @click="press(k)">
          {{ k }}
        </button>
      </template>

      <button type="button" class="key is-action is-text" @click="layer = layer === 'letter' ? 'symbol' : 'letter'">
        {{ layer === 'letter' ? '符号' : '字母' }}
      </button>
      <button type="button" class="key" :class="showSubmit ? 'key-space' : 'key-space-wide'" @click="press(' ')">
        空格
      </button>
      <button type="button" class="key is-action is-text" @click="emit('clear')">
        清空
      </button>
      <button v-if="showSubmit" type="button" class="key is-submit" @click="emit('submit')">
        完成
      </button>
    </template>
  </div>
</template>

<style scoped lang="scss">
.keyboard {
  display: grid;
  gap: 12px;
  width: 100%;
  user-select: none;
  touch-action: manipulation;
}

.kbd-digit {
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 132px;
}

.kbd-general {
  grid-template-columns: repeat(10, 1fr);
  gap: 10px;
  grid-auto-rows: 76px;
}

.key {
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-num);
  font-size: 40px;
  font-weight: 500;
  color: var(--t-ink);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--t-surface) 98%, #fff) 0%,
    color-mix(in srgb, var(--t-surface) 94%, var(--t-canvas)) 100%
  );
  border: 1px solid var(--t-line);
  border-radius: var(--t-radius-key);
  box-shadow:
    inset 0 1px 0 var(--t-hairline),
    0 2px 4px -2px rgba(9, 26, 42, 0.28);
  transition: background 0.1s ease, border-color 0.1s ease, transform 0.08s ease, box-shadow 0.08s ease;

  &:active {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--t-brand) 10%, var(--t-surface)) 0%,
      color-mix(in srgb, var(--t-brand) 18%, var(--t-surface)) 100%
    );
    border-color: color-mix(in srgb, var(--t-brand) 44%, var(--t-line));
    box-shadow: inset 0 2px 5px rgba(9, 26, 42, 0.14);
    transform: translateY(1px);
  }

  &:disabled {
    color: var(--t-muted);
    background: var(--t-surface-2);
    box-shadow: none;
  }
}

.kbd-general .key {
  font-size: 30px;
}

.key-zero {
  grid-column: span 4;
}

.span-3 {
  grid-column: span 3;
}

.is-digit {
  font-size: 28px;
  color: var(--t-ink-2);
  background: var(--t-surface-2);
}

.is-letter {
  font-size: 30px;
}

.is-action {
  font-size: 24px;
  color: var(--t-ink-2);
  background: var(--t-surface-2);
}

.is-text {
  font-size: 22px;
}

.is-submit {
  grid-column: span 2;
  font-size: 26px;
  font-weight: 600;
  color: #fff;
  background: var(--t-brand);
  border-color: var(--t-brand);
}

.key-space-wide {
  grid-column: span 8;
  font-size: 24px;
  color: var(--t-muted);
}

.key-space {
  grid-column: span 6;
  font-size: 24px;
  color: var(--t-muted);
}
</style>
