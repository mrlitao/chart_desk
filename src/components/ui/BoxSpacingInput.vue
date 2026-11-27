<script setup lang="ts">
import { ref } from 'vue'
import { Link2, Unlink2 } from 'lucide-vue-next'
import { clampNumber } from '@/utils/unit'
import Input from './Input.vue'
import type { BoxSpacingInputProps } from './types'

const props = withDefaults(defineProps<BoxSpacingInputProps>(), {
  min: 0,
  max: 300,
  centerLabel: '内距'
})

const emit = defineEmits<{
  (e: 'update:top', val: number): void
  (e: 'update:right', val: number): void
  (e: 'update:bottom', val: number): void
  (e: 'update:left', val: number): void
  (e: 'change'): void
}>()

const linked = ref(false)

function updateSide(side: 'top' | 'right' | 'bottom' | 'left', raw: string | number) {
  const val = clampNumber(raw, props.min, props.max, 0)
  if (linked.value) {
    emit('update:top', val)
    emit('update:right', val)
    emit('update:bottom', val)
    emit('update:left', val)
  } else {
    if (side === 'top') emit('update:top', val)
    else if (side === 'right') emit('update:right', val)
    else if (side === 'bottom') emit('update:bottom', val)
    else emit('update:left', val)
  }
  emit('change')
}
</script>

<template>
  <div
    class="relative flex flex-col items-center gap-1.5 rounded-lg border border-border/80 bg-muted/20 px-2.5 py-2"
  >
    <!-- Top Spacing Input -->
    <div class="w-20" title="上间距 (Top px)">
      <Input
        type="number"
        :min="props.min"
        :max="props.max"
        :clearable="false"
        :model-value="props.top"
        class="h-7 text-center font-mono text-xs"
        @update:model-value="updateSide('top', $event)"
      />
    </div>

    <!-- Middle Row: Left Input + Visual Inner Container Box + Right Input -->
    <div class="flex w-full items-center justify-between gap-2">
      <div class="w-20 shrink-0" title="左间距 (Left px)">
        <Input
          type="number"
          :min="props.min"
          :max="props.max"
          :clearable="false"
          :model-value="props.left"
          class="h-7 text-center font-mono text-xs"
          @update:model-value="updateSide('left', $event)"
        />
      </div>

      <!-- Inner Content Visual Box with Link/Unlink All Sides Toggle -->
      <button
        type="button"
        class="flex h-9 flex-1 items-center justify-center gap-1 rounded border border-dashed transition-colors cursor-pointer"
        :class="
          linked
            ? 'border-[#22C55E] bg-[#22C55E]/10 text-[#22C55E]'
            : 'border-border/90 bg-background/60 text-muted-foreground hover:border-[#22C55E]/50 hover:text-foreground'
        "
        :title="linked ? '四边已联动（点击切换为四边独立调节）' : '四边独立调节（点击开启四边同步联动）'"
        @click="linked = !linked"
      >
        <Link2 v-if="linked" class="h-3.5 w-3.5" />
        <Unlink2 v-else class="h-3.5 w-3.5 opacity-75" />
        <span class="text-[11px] font-medium">{{ props.centerLabel }}</span>
      </button>

      <div class="w-20 shrink-0" title="右间距 (Right px)">
        <Input
          type="number"
          :min="props.min"
          :max="props.max"
          :clearable="false"
          :model-value="props.right"
          class="h-7 text-center font-mono text-xs"
          @update:model-value="updateSide('right', $event)"
        />
      </div>
    </div>

    <!-- Bottom Spacing Input -->
    <div class="w-20" title="下间距 (Bottom px)">
      <Input
        type="number"
        :min="props.min"
        :max="props.max"
        :clearable="false"
        :model-value="props.bottom"
        class="h-7 text-center font-mono text-xs"
        @update:model-value="updateSide('bottom', $event)"
      />
    </div>
  </div>
</template>
