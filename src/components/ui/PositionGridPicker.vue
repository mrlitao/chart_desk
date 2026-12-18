<script setup lang="ts">
import { computed } from 'vue'
import {
  POSITION_LEFT_OPTIONS,
  POSITION_TOP_OPTIONS,
  POSITION_EDGE_OPTIONS
} from '@/libs/options'
import ComboInput from './ComboInput.vue'
import type { PositionGridPickerProps } from './types'

const props = withDefaults(defineProps<PositionGridPickerProps>(), {
  left: 'auto',
  top: 'auto',
  right: 'auto',
  bottom: 'auto'
})

const emit = defineEmits<{
  (e: 'update:left', value: string | number): void
  (e: 'update:top', value: string | number): void
  (e: 'update:right', value: string | number): void
  (e: 'update:bottom', value: string | number): void
  (e: 'change'): void
}>()

interface AnchorCell {
  key: string
  title: string
  h: 'left' | 'center' | 'right'
  v: 'top' | 'middle' | 'bottom'
}

const ANCHOR_CELLS: AnchorCell[] = [
  { key: 'tl', title: '左上 (left + top)', h: 'left', v: 'top' },
  { key: 'tc', title: '顶部居中 (center + top)', h: 'center', v: 'top' },
  { key: 'tr', title: '右上 (right + top)', h: 'right', v: 'top' },
  { key: 'ml', title: '左中 (left + middle)', h: 'left', v: 'middle' },
  { key: 'mc', title: '正中 (center + middle)', h: 'center', v: 'middle' },
  { key: 'mr', title: '右中 (right + middle)', h: 'right', v: 'middle' },
  { key: 'bl', title: '左下 (left + bottom)', h: 'left', v: 'bottom' },
  { key: 'bc', title: '底部居中 (center + bottom)', h: 'center', v: 'bottom' },
  { key: 'br', title: '右下 (right + bottom)', h: 'right', v: 'bottom' }
]

const activeAnchorKey = computed(() => {
  const l = String(props.left ?? 'auto')
  const t = String(props.top ?? 'auto')
  const r = String(props.right ?? 'auto')
  const b = String(props.bottom ?? 'auto')

  let h: 'left' | 'center' | 'right' | null = null
  if (l === 'left' || (l !== 'auto' && l !== 'center' && l !== 'right' && r === 'auto')) h = 'left'
  else if (l === 'center') h = 'center'
  else if (l === 'right' || (r !== 'auto' && l === 'auto')) h = 'right'

  let v: 'top' | 'middle' | 'bottom' | null = null
  if (t === 'top' || (t !== 'auto' && t !== 'middle' && t !== 'bottom' && b === 'auto')) v = 'top'
  else if (t === 'middle') v = 'middle'
  else if (t === 'bottom' || (b !== 'auto' && t === 'auto')) v = 'bottom'

  if (!h || !v) return ''
  return ANCHOR_CELLS.find((c) => c.h === h && c.v === v)?.key || ''
})

function selectAnchor(cell: AnchorCell) {
  if (activeAnchorKey.value === cell.key && props.left === cell.h && props.top === cell.v) {
    emit('update:left', 'auto')
    emit('update:top', 'auto')
    emit('update:right', 'auto')
    emit('update:bottom', 'auto')
    emit('change')
    return
  }
  emit('update:left', cell.h)
  emit('update:top', cell.v)
  emit('update:right', 'auto')
  emit('update:bottom', 'auto')
  emit('change')
}
</script>

<template>
  <div class="flex items-center gap-2.5 rounded-lg border border-border/80 bg-muted/20 p-2">
    <!-- Left: 3x3 Visual Anchor Matrix -->
    <div
      class="grid h-[68px] w-[68px] shrink-0 grid-cols-3 grid-rows-3 gap-1 rounded-md border border-border bg-background p-1.5 shadow-2xs"
      title="九宫格快捷方位锚点（再次点击已激活锚点重置 auto）"
    >
      <button
        v-for="cell in ANCHOR_CELLS"
        :key="cell.key"
        type="button"
        :title="cell.title"
        :aria-label="cell.title"
        :aria-pressed="activeAnchorKey === cell.key"
        class="flex items-center justify-center rounded-xs transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
        :class="
          activeAnchorKey === cell.key
            ? 'bg-[#22C55E] shadow-[0_0_6px_rgba(34,197,94,0.6)]'
            : 'bg-muted hover:bg-[#22C55E]/40'
        "
        @click="selectAnchor(cell)"
      >
        <span
          class="h-1.5 w-1.5 rounded-full"
          :class="activeAnchorKey === cell.key ? 'bg-white' : 'bg-muted-foreground/60'"
        />
      </button>
    </div>

    <!-- Right: Compact 2x2 Edge Offsets (L / T / R / B) -->
    <div class="grid flex-1 grid-cols-2 gap-1.5 min-w-0">
      <div class="flex items-center gap-1 min-w-0" title="左偏移 (left)">
        <span class="w-3 shrink-0 font-mono text-[11px] font-semibold text-muted-foreground">L</span>
        <ComboInput
          :model-value="props.left ?? 'auto'"
          :options="POSITION_LEFT_OPTIONS"
          value-type="auto"
          placeholder="auto"
          @update:model-value="emit('update:left', $event === '' ? 'auto' : $event); emit('change')"
        />
      </div>
      <div class="flex items-center gap-1 min-w-0" title="上偏移 (top)">
        <span class="w-3 shrink-0 font-mono text-[11px] font-semibold text-muted-foreground">T</span>
        <ComboInput
          :model-value="props.top ?? 'auto'"
          :options="POSITION_TOP_OPTIONS"
          value-type="auto"
          placeholder="auto"
          @update:model-value="emit('update:top', $event === '' ? 'auto' : $event); emit('change')"
        />
      </div>
      <div class="flex items-center gap-1 min-w-0" title="右偏移 (right)">
        <span class="w-3 shrink-0 font-mono text-[11px] font-semibold text-muted-foreground">R</span>
        <ComboInput
          :model-value="props.right ?? 'auto'"
          :options="POSITION_EDGE_OPTIONS"
          value-type="auto"
          placeholder="auto"
          @update:model-value="emit('update:right', $event === '' ? 'auto' : $event); emit('change')"
        />
      </div>
      <div class="flex items-center gap-1 min-w-0" title="下偏移 (bottom)">
        <span class="w-3 shrink-0 font-mono text-[11px] font-semibold text-muted-foreground">B</span>
        <ComboInput
          :model-value="props.bottom ?? 'auto'"
          :options="POSITION_EDGE_OPTIONS"
          value-type="auto"
          placeholder="auto"
          @update:model-value="emit('update:bottom', $event === '' ? 'auto' : $event); emit('change')"
        />
      </div>
    </div>
  </div>
</template>
