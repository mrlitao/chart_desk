<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { SeriesItemStyleConfig } from '@/types/schema'
import { LINE_TYPE_OPTIONS, PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import type { SeriesItemStyleEditorProps } from './types'

const props = defineProps<SeriesItemStyleEditorProps>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: SeriesItemStyleConfig | undefined): void
  (e: 'change'): void
}>()

const hasItemStyle = computed(() => {
  return Boolean(props.modelValue && typeof props.modelValue === 'object')
})

function updateField<K extends keyof SeriesItemStyleConfig>(
  key: K,
  value: SeriesItemStyleConfig[K]
) {
  const next: SeriesItemStyleConfig = { ...(props.modelValue || {}) }
  if (value === undefined || value === '') {
    delete next[key]
  } else {
    next[key] = value
  }
  emit('update:modelValue', next)
  emit('change')
}

function addItemStyle() {
  emit('update:modelValue', {})
  emit('change')
}

function clearItemStyle() {
  emit('update:modelValue', undefined)
  emit('change')
}

const customItemStyleCode = computed({
  get() {
    return String(props.modelValue?.__customStyleCode ?? '')
  },
  set(val: string) {
    if (!val.trim()) {
      if (props.modelValue && '__customStyleCode' in props.modelValue) {
        const next = { ...props.modelValue }
        delete next.__customStyleCode
        emit('update:modelValue', next)
        emit('change')
      }
      return
    }
    updateField('__customStyleCode', val)
  }
})
</script>

<template>
  <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold text-sky-600 dark:text-sky-400">图形样式 (itemStyle)</span>
      <Button
        v-if="hasItemStyle"
        variant="outline"
        size="icon"
        class="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
        title="删除 itemStyle 配置"
        @click="clearItemStyle"
      >
        <SvgIcon :icon="Trash2" class="text-sm" />
      </Button>
      <Button
        v-else
        variant="outline"
        size="xs"
        class="h-7 px-2.5 text-xs"
        title="添加 itemStyle 配置"
        @click="addItemStyle"
      >
        <SvgIcon :icon="Plus" class="mr-1 text-xs" />
        <span>添加</span>
      </Button>
    </div>

    <CollapseTransition>
      <div v-if="hasItemStyle" class="space-y-2.5 pt-1">
        <!-- Row 1: 图形颜色 + 描边颜色 -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="图形颜色 (itemStyle.color)">
          图形颜色
        </label>
        <ColorPicker
          :model-value="props.modelValue?.color || ''"
          placeholder="默认跟随调色板"
          @update:model-value="updateField('color', $event)"
        />
      </div>
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="描边颜色 (itemStyle.borderColor)">
          描边颜色
        </label>
        <ColorPicker
          :model-value="props.modelValue?.borderColor || '#000000'"
          @update:model-value="updateField('borderColor', $event)"
        />
      </div>
    </div>

    <!-- Row 2: 描边宽 + 描边线型 -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="描边宽 (itemStyle.borderWidth)">
          描边宽
        </label>
        <UnitInput
          :model-value="props.modelValue?.borderWidth ?? 0"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          :step="0.5"
          @update:model-value="updateField('borderWidth', Math.max(0, Number($event) || 0))"
        />
      </div>
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="描边线型 (itemStyle.borderType)">
          描边线型
        </label>
        <Select
          :model-value="String(props.modelValue?.borderType || 'solid')"
          :options="LINE_TYPE_OPTIONS"
          @update:model-value="updateField('borderType', $event as SeriesItemStyleConfig['borderType'])"
        />
      </div>
    </div>

    <!-- Row 3: 圆角 + 不透明度 -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="圆角 (itemStyle.borderRadius)">
          圆角
        </label>
        <UnitInput
          :model-value="typeof props.modelValue?.borderRadius === 'number' ? props.modelValue.borderRadius : 0"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          @update:model-value="updateField('borderRadius', Math.max(0, Number($event) || 0))"
        />
      </div>
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="不透明度 (itemStyle.opacity 0~1)">
          不透明度
        </label>
        <Input
          type="number"
          step="0.05"
          min="0"
          max="1"
          :model-value="props.modelValue?.opacity ?? 1"
          @update:model-value="updateField('opacity', Math.min(1, Math.max(0, Number($event))))"
        />
      </div>
    </div>

    <!-- Row 4: 阴影颜色 + 阴影模糊 -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="阴影颜色 (itemStyle.shadowColor)">
          阴影颜色
        </label>
        <ColorPicker
          :model-value="props.modelValue?.shadowColor || 'rgba(0,0,0,0)'"
          @update:model-value="updateField('shadowColor', $event)"
        />
      </div>
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="阴影模糊 (itemStyle.shadowBlur)">
          阴影模糊
        </label>
        <Input
          type="number"
          min="0"
          :model-value="props.modelValue?.shadowBlur ?? 0"
          @update:model-value="updateField('shadowBlur', Math.max(0, Number($event) || 0))"
        />
      </div>
    </div>

    <!-- Row 5: 阴影 X 偏移 + 阴影 Y 偏移 -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="阴影 X 偏移 (itemStyle.shadowOffsetX)">
          阴影 X 偏移
        </label>
        <UnitInput
          :model-value="props.modelValue?.shadowOffsetX ?? 0"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          @update:model-value="updateField('shadowOffsetX', Number($event) || 0)"
        />
      </div>
      <div class="space-y-1 min-w-0">
        <label class="block truncate text-sm font-medium inspector-label" title="阴影 Y 偏移 (itemStyle.shadowOffsetY)">
          阴影 Y 偏移
        </label>
        <UnitInput
          :model-value="props.modelValue?.shadowOffsetY ?? 0"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          @update:model-value="updateField('shadowOffsetY', Number($event) || 0)"
        />
      </div>
    </div>

    <!-- Custom JS Code Callback for itemStyle(itemData, itemIndex) -->
    <div class="space-y-1.5 pt-1 border-t border-border/60">
      <div class="flex items-center justify-between gap-2">
        <label class="text-sm font-medium inspector-label">
          编码自定义图形样式 (接收: itemData, itemIndex, 返回 series.itemStyle)
        </label>
        <button
          v-if="customItemStyleCode"
          type="button"
          class="shrink-0 text-[11px] text-destructive hover:underline"
          @click="customItemStyleCode = ''"
        >
          清空代码
        </button>
      </div>
      <MonacoCodeEditor
        v-model="customItemStyleCode"
        language="javascript"
        height="92px"
        :title="`自定义 series[${props.seriesIndex}].itemStyle (参数: itemData, itemIndex)`"
      />
      <pre class="rounded bg-muted/60 p-2 font-mono text-[11px] text-muted-foreground overflow-x-auto leading-relaxed">function callback (item, index) {
  // 返回 series.itemStyle
  return index % 2 === 0 ? { color: "#fff" } : { color: "red" }
}</pre>
    </div>
      </div>
    </CollapseTransition>
  </div>
</template>
