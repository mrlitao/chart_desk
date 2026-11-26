<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { Palette, X } from 'lucide-vue-next'
import Input from './Input.vue'
import type { ColorPickerProps } from './types'

const props = withDefaults(defineProps<ColorPickerProps>(), {
  modelValue: '#3b82f6',
  placeholder: '#3b82f6 或 rgba(...)'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

/**
 * 10 distinct color gamut presets (Blue, Cyan, Teal, Emerald, Lime, Yellow, Orange, Red, Pink, Violet)
 */
const GAMUT_PRESETS = [
  { name: '科技蓝 (Blue)', hex: '#3b82f6' },
  { name: '极光青 (Cyan)', hex: '#06b6d4' },
  { name: '碧玉青 (Teal)', hex: '#14b8a6' },
  { name: '翡翠绿 (Emerald)', hex: '#10b981' },
  { name: '生机柠 (Lime)', hex: '#84cc16' },
  { name: '琥珀黄 (Amber)', hex: '#eab308' },
  { name: '活力橙 (Orange)', hex: '#f97316' },
  { name: '珊瑚红 (Red)', hex: '#ef4444' },
  { name: '霓虹粉 (Pink)', hex: '#ec4899' },
  { name: '星云紫 (Violet)', hex: '#8b5cf6' }
]

const NEUTRAL_PRESETS = [
  { name: '纯白', hex: '#ffffff', alpha: 100 },
  { name: '浅灰', hex: '#e4e4e7', alpha: 100 },
  { name: '中灰', hex: '#a1a1aa', alpha: 100 },
  { name: '深灰', hex: '#3f3f46', alpha: 100 },
  { name: '暗夜黑', hex: '#18181b', alpha: 100 },
  { name: '曜石黑', hex: '#09090b', alpha: 100 },
  { name: '半透黑卡片', hex: '#18181b', alpha: 75 },
  { name: '全透明', hex: '#000000', alpha: 0 }
]

const triggerRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const popoverPos = ref({ top: 0, left: 0 })

const hexPart = ref('#3b82f6')
const alphaPercent = ref(100)

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)))
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  )
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim()
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16)
    const g = parseInt(clean[1] + clean[1], 16)
    const b = parseInt(clean[2] + clean[2], 16)
    return { r: isNaN(r) ? 59 : r, g: isNaN(g) ? 130 : g, b: isNaN(b) ? 246 : b }
  }
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return { r: isNaN(r) ? 59 : r, g: isNaN(g) ? 130 : g, b: isNaN(b) ? 246 : b }
}

function parseColorString(raw: string | undefined): { hex: string; alpha: number } {
  if (!raw || raw === 'transparent' || raw === 'none') {
    return { hex: '#000000', alpha: 0 }
  }
  const str = raw.trim()
  if (str.startsWith('#')) {
    if (str.length === 9) {
      const hex = str.slice(0, 7)
      const a = parseInt(str.slice(7, 9), 16)
      return { hex, alpha: isNaN(a) ? 100 : Math.round((a / 255) * 100) }
    }
    if (str.length === 4 || str.length === 7) {
      const { r, g, b } = hexToRgb(str)
      return { hex: rgbToHex(r, g, b), alpha: 100 }
    }
  }
  const rgbaMatch = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i)
  if (rgbaMatch) {
    const r = Number(rgbaMatch[1])
    const g = Number(rgbaMatch[2])
    const b = Number(rgbaMatch[3])
    const a = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1
    return {
      hex: rgbToHex(r, g, b),
      alpha: Math.max(0, Math.min(100, Math.round(a * 100)))
    }
  }
  return { hex: '#3b82f6', alpha: 100 }
}

watch(
  () => props.modelValue,
  (val) => {
    const parsed = parseColorString(val)
    hexPart.value = parsed.hex
    alphaPercent.value = parsed.alpha
  },
  { immediate: true }
)

function buildColorOutput(hex: string, alpha: number): string {
  if (alpha <= 0) return 'transparent'
  if (alpha >= 100) return hex
  const { r, g, b } = hexToRgb(hex)
  const a = Number((alpha / 100).toFixed(2))
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function emitCurrent(hex: string, alpha: number) {
  hexPart.value = hex
  alphaPercent.value = alpha
  const out = buildColorOutput(hex, alpha)
  emit('update:modelValue', out)
  emit('change', out)
}

function onNativeColorInput(event: Event) {
  const nextHex = (event.target as HTMLInputElement).value
  const nextAlpha = alphaPercent.value === 0 ? 100 : alphaPercent.value
  emitCurrent(nextHex, nextAlpha)
}

function onAlphaInput(event: Event) {
  const nextAlpha = Math.max(0, Math.min(100, Number((event.target as HTMLInputElement).value)))
  emitCurrent(hexPart.value, nextAlpha)
}

function selectGamutPreset(hex: string) {
  const nextAlpha = alphaPercent.value === 0 ? 100 : alphaPercent.value
  emitCurrent(hex, nextAlpha)
}

function selectNeutralPreset(hex: string, alpha: number) {
  emitCurrent(hex, alpha)
}

function onTextInput(val: string | number) {
  const str = String(val)
  emit('update:modelValue', str)
  emit('change', str)
}

function togglePopover() {
  if (isOpen.value) {
    isOpen.value = false
    return
  }
  if (triggerRef.value) {
    const rect = triggerRef.value.getBoundingClientRect()
    const popW = 296
    const popH = 320
    const left = Math.min(window.innerWidth - popW - 12, Math.max(12, rect.left))
    const top =
      rect.bottom + popH + 12 > window.innerHeight
        ? Math.max(12, rect.top - popH - 6)
        : rect.bottom + 6
    popoverPos.value = { top, left }
  }
  isOpen.value = true
}

const previewStyle = computed(() => {
  return {
    backgroundColor: props.modelValue || 'transparent'
  }
})

onKeyStroke('Escape', () => {
  if (isOpen.value) isOpen.value = false
})

onBeforeUnmount(() => {
  isOpen.value = false
})
</script>

<template>
  <div class="flex items-center">
    <!-- Fixed 60px Swatch Trigger with Checkerboard Transparency Preview -->
    <button
      ref="triggerRef"
      type="button"
      class="relative h-8 w-[60px] shrink-0 overflow-hidden rounded-md border border-border shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
      :title="`当前颜色: ${props.modelValue || 'transparent'}（点击打开调色板与色值编辑）`"
      @click="togglePopover"
    >
      <span
        class="absolute inset-0"
        style="
          background-image: linear-gradient(45deg, #52525b 25%, transparent 25%),
            linear-gradient(-45deg, #52525b 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #52525b 75%),
            linear-gradient(-45deg, transparent 75%, #52525b 75%);
          background-size: 8px 8px;
          background-position: 0 0, 0 4px, 4px -4px, -4px 0;
        "
      />
      <span class="absolute inset-0" :style="previewStyle" />
    </button>

    <!-- Floating Color & Alpha & 10-Gamut Popover -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50"
        @mousedown="isOpen = false"
      >
        <div
          class="fixed z-50 w-[296px] rounded-lg border border-border bg-popover p-3 text-sm text-popover-foreground shadow-2xl space-y-3"
          :style="{ top: `${popoverPos.top}px`, left: `${popoverPos.left}px` }"
          @mousedown.stop
        >
          <!-- Header -->
          <div class="flex items-center justify-between border-b border-border pb-2">
            <span class="flex items-center gap-1.5 font-semibold text-xs">
              <Palette class="h-3.5 w-3.5 text-primary" />
              <span>颜色与透明度选择器</span>
            </span>
            <button
              type="button"
              class="rounded p-0.5 text-muted-foreground hover:text-foreground"
              @click="isOpen = false"
            >
              <X class="h-3.5 w-3.5" />
            </button>
          </div>

          <!-- Native RGB Picker (60x30px) + Direct Color String Input on Same Row -->
          <div class="flex items-center gap-2">
            <label class="flex items-center gap-1.5 cursor-pointer text-xs text-muted-foreground shrink-0">
              <input
                type="color"
                class="h-[30px] w-[60px] cursor-pointer rounded border border-border bg-transparent p-0"
                :value="hexPart"
                @input="onNativeColorInput"
              />
              <span>自定义取色</span>
            </label>
            <Input
              class="h-[30px] flex-1 min-w-0 font-mono text-xs"
              :model-value="props.modelValue || ''"
              :placeholder="props.placeholder"
              @update:model-value="onTextInput"
            />
          </div>

          <!-- Alpha / Opacity Slider (0% ~ 100%) -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="text-muted-foreground">不透明度 (Alpha)</span>
              <span class="font-mono font-medium">{{ alphaPercent }}%</span>
            </div>
            <div class="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                :value="alphaPercent"
                class="h-2 flex-1 cursor-pointer accent-primary"
                @input="onAlphaInput"
              />
              <Input
                type="number"
                :min="0"
                :max="100"
                :model-value="alphaPercent"
                :clearable="false"
                class="h-7 w-16 px-1.5 text-center font-mono text-xs"
                @update:model-value="
                  emitCurrent(hexPart, Math.max(0, Math.min(100, Number($event) || 0)))
                "
              />
            </div>
          </div>

          <!-- 10 Distinct Color Gamut Swatches -->
          <div class="space-y-1.5">
            <div class="text-xs text-muted-foreground">10 色域标准备选色</div>
            <div class="grid grid-cols-5 gap-1.5">
              <button
                v-for="item in GAMUT_PRESETS"
                :key="item.hex"
                type="button"
                class="h-6 w-full rounded border border-border shadow-sm transition-transform hover:scale-105"
                :class="hexPart.toLowerCase() === item.hex ? 'ring-2 ring-primary ring-offset-1 ring-offset-background' : ''"
                :style="{ backgroundColor: item.hex }"
                :title="item.name"
                @click="selectGamutPreset(item.hex)"
              />
            </div>
          </div>

          <!-- Neutral & Transparent Quick Presets -->
          <div class="space-y-1.5 pt-0.5">
            <div class="text-xs text-muted-foreground">中性色与透明快捷值</div>
            <div class="grid grid-cols-8 gap-1">
              <button
                v-for="(n, idx) in NEUTRAL_PRESETS"
                :key="idx"
                type="button"
                class="relative h-5 w-full overflow-hidden rounded border border-border transition-transform hover:scale-105"
                :title="`${n.name} (${n.alpha}%)`"
                @click="selectNeutralPreset(n.hex, n.alpha)"
              >
                <span
                  class="absolute inset-0"
                  style="
                    background-image: linear-gradient(45deg, #52525b 25%, transparent 25%),
                      linear-gradient(-45deg, #52525b 25%, transparent 25%),
                      linear-gradient(45deg, transparent 75%, #52525b 75%),
                      linear-gradient(-45deg, transparent 75%, #52525b 75%);
                    background-size: 6px 6px;
                  "
                />
                <span
                  class="absolute inset-0"
                  :style="{
                    backgroundColor: n.alpha === 0 ? 'transparent' : n.hex,
                    opacity: n.alpha / 100
                  }"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
