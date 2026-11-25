<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { SeriesLabelLineConfig, SeriesLineStyleConfig } from '@/types/schema'
import { LABEL_LINE_SMOOTH_OPTIONS, PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import SeriesLineStyleEditor from './SeriesLineStyleEditor.vue'
import type { SeriesLabelLineEditorProps } from './types'

const props = defineProps<SeriesLabelLineEditorProps>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: SeriesLabelLineConfig | undefined): void
  (e: 'change'): void
}>()

const hasLabelLine = computed(() => {
  return Boolean(props.modelValue && typeof props.modelValue === 'object')
})

const smoothSelectValue = computed(() => {
  const s = props.modelValue?.smooth
  if (s === true) return 'true'
  if (s === false || s === undefined) return 'false'
  return String(s)
})

function updateField<K extends keyof SeriesLabelLineConfig>(
  key: K,
  value: SeriesLabelLineConfig[K]
) {
  const next: SeriesLabelLineConfig = { ...(props.modelValue || {}) }
  if (value === undefined) {
    delete next[key]
  } else {
    next[key] = value
  }
  emit('update:modelValue', next)
  emit('change')
}

function handleSmoothChange(val: string) {
  if (val === 'true') {
    updateField('smooth', true)
  } else if (val === 'false') {
    updateField('smooth', false)
  } else {
    updateField('smooth', Number(val) || 0)
  }
}

function handleInnerLineStyleUpdate(val: SeriesLineStyleConfig | undefined) {
  const next: SeriesLabelLineConfig = { ...(props.modelValue || {}) }
  if (val === undefined) {
    delete next.lineStyle
  } else {
    next.lineStyle = val
  }
  emit('update:modelValue', next)
  emit('change')
}

function addLabelLine() {
  emit('update:modelValue', { show: true, length2: 15 })
  emit('change')
}

function clearLabelLine() {
  emit('update:modelValue', undefined)
  emit('change')
}
</script>

<template>
  <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold text-sky-600 dark:text-sky-400">
        视觉引导线 (labelLine)
      </span>
      <div class="flex items-center gap-1.5">
        <Switch
          v-if="hasLabelLine"
          :model-value="Boolean(props.modelValue?.show)"
          @update:model-value="updateField('show', $event)"
        />
        <Button
          v-if="hasLabelLine"
          variant="outline"
          size="icon"
          class="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
          title="删除 labelLine 配置"
          @click="clearLabelLine"
        >
          <SvgIcon :icon="Trash2" class="text-sm" />
        </Button>
        <Button
          v-else
          variant="outline"
          size="xs"
          class="h-7 px-2.5 text-xs"
          title="添加 labelLine 配置"
          @click="addLabelLine"
        >
          <SvgIcon :icon="Plus" class="mr-1 text-xs" />
          <span>添加</span>
        </Button>
      </div>
    </div>

    <CollapseTransition>
      <div v-if="hasLabelLine && props.modelValue?.show !== false" class="space-y-2.5 pt-1">
        <!-- Row 1: 显示在图形上方 + 平滑过渡 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
            <label class="text-xs font-medium text-foreground/85" title="是否显示在图形上方 (labelLine.showAbove)">
              图形上方显示
            </label>
            <Switch
              :model-value="Boolean(props.modelValue?.showAbove)"
              @update:model-value="updateField('showAbove', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="是否平滑视觉引导线 (labelLine.smooth)">
              引导线平滑
            </label>
            <Select
              :model-value="smoothSelectValue"
              :options="LABEL_LINE_SMOOTH_OPTIONS"
              @update:model-value="handleSmoothChange(String($event))"
            />
          </div>
        </div>

        <!-- Row 2: 第一段长度 + 第二段长度 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="第一段引导线长度 (labelLine.length)">
              第一段长度
            </label>
            <UnitInput
              :model-value="props.modelValue?.length ?? 15"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('length', Math.max(0, Number($event) || 0))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="第二段引导线长度 (labelLine.length2)">
              第二段长度
            </label>
            <UnitInput
              :model-value="props.modelValue?.length2 ?? 15"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('length2', Math.max(0, Number($event) || 0))"
            />
          </div>
        </div>

        <!-- Row 3: 最小夹角 + 最大表面夹角 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="引导线两端最小夹角 (labelLine.minTurnAngle, 0~180°)">
              最小夹角 (°)
            </label>
            <Input
              type="number"
              min="0"
              max="180"
              placeholder="默认 (0~180)"
              :model-value="props.modelValue?.minTurnAngle ?? ''"
              @update:model-value="
                updateField(
                  'minTurnAngle',
                  String($event).trim() === ''
                    ? undefined
                    : Math.min(180, Math.max(0, Number($event) || 0))
                )
              "
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="与扇区法线最大夹角 (labelLine.maxSurfaceAngle, 0~180°)">
              最大法线夹角 (°)
            </label>
            <Input
              type="number"
              min="0"
              max="180"
              placeholder="默认 (0~180)"
              :model-value="props.modelValue?.maxSurfaceAngle ?? ''"
              @update:model-value="
                updateField(
                  'maxSurfaceAngle',
                  String($event).trim() === ''
                    ? undefined
                    : Math.min(180, Math.max(0, Number($event) || 0))
                )
              "
            />
          </div>
        </div>

        <!-- 复用线条样式子组件配置 labelLine.lineStyle -->
        <SeriesLineStyleEditor
          :model-value="props.modelValue?.lineStyle"
          :series-index="props.seriesIndex"
          title="引导线样式 (lineStyle)"
          @update:model-value="handleInnerLineStyleUpdate"
          @change="emit('change')"
        />
      </div>
    </CollapseTransition>
  </div>
</template>
