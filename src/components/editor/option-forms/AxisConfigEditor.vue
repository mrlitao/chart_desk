<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import { PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import { VISUAL_LINE_TYPE_OPTIONS } from '@/libs/visualOptions'
import { getNestedValue, setNestedValue } from '@/utils/objectPath'
import { clampNumber } from '@/utils/unit'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import type { AxisConfigEditorProps } from './types'

const props = withDefaults(defineProps<AxisConfigEditorProps>(), {
  inheritGlobal: true
})

const emit = defineEmits<{
  (e: 'change'): void
}>()

const activeAxisIndex = ref(0)

const axisArray = computed<Record<string, any>[] | null>(() => {
  const val = props.option[props.axisType]
  return Array.isArray(val) ? val : null
})

const axisCount = computed(() => (axisArray.value ? axisArray.value.length : 1))

function addAxis() {
  const cur = props.option[props.axisType]
  const firstItem =
    cur && typeof cur === 'object' && !Array.isArray(cur)
      ? { type: getNested(['type'], defaultAxisType.value), ...cur }
      : { type: defaultAxisType.value }
  const firstPos = Array.isArray(cur) ? cur[0]?.position : firstItem.position
  const oppositePos =
    props.axisType === 'yAxis'
      ? firstPos === 'right'
        ? 'left'
        : 'right'
      : firstPos === 'top'
        ? 'bottom'
        : 'top'
  const nextItem: Record<string, any> = {
    type: defaultAxisType.value,
    position: oppositePos,
    axisLine: { onZero: false }
  }
  if (Array.isArray(cur)) {
    cur.push(nextItem)
    activeAxisIndex.value = cur.length - 1
  } else {
    props.option[props.axisType] = [firstItem, nextItem]
    activeAxisIndex.value = 1
  }
  emit('change')
}

function removeAxis(idx: number) {
  const cur = props.option[props.axisType]
  if (!Array.isArray(cur) || cur.length <= 1) return
  cur.splice(idx, 1)
  if (cur.length === 1) {
    props.option[props.axisType] = cur[0]
    activeAxisIndex.value = 0
  } else if (activeAxisIndex.value >= cur.length) {
    activeAxisIndex.value = cur.length - 1
  }
  const indexField = props.axisType === 'xAxis' ? 'xAxisIndex' : 'yAxisIndex'
  if (Array.isArray(props.option.series)) {
    for (const s of props.option.series) {
      if (s && typeof s === 'object' && typeof s[indexField] === 'number') {
        if (s[indexField] === idx) {
          delete s[indexField]
        } else if (s[indexField] > idx) {
          s[indexField] -= 1
        }
      }
    }
  }
  emit('change')
}

watch(
  () => axisArray.value?.length ?? 0,
  (len) => {
    if (len === 0 || activeAxisIndex.value >= len) {
      activeAxisIndex.value = 0
    }
  }
)

const NON_INHERITED_SECONDARY_AXIS_KEYS = new Set([
  'name',
  'position',
  'offset',
  'gridIndex',
  'data',
  'min',
  'max'
])

function getNested<T>(path: string[], fallback: T): T {
  const arr = axisArray.value
  if (arr) {
    const item = arr[activeAxisIndex.value]
    const local = item ? getNestedValue<T | undefined>(item, path, undefined) : undefined
    if (local !== undefined) return local
  } else {
    const local = getNestedValue<T | undefined>(props.option, [props.axisType, ...path], undefined)
    if (local !== undefined) return local
  }
  if (props.inheritGlobal && props.globalOption) {
    if (activeAxisIndex.value > 0 && path[0] && NON_INHERITED_SECONDARY_AXIS_KEYS.has(path[0])) {
      return fallback
    }
    return getNestedValue(props.globalOption, [props.axisType, ...path], fallback)
  }
  return fallback
}

function parseAxisBoundValue(raw: string | number): number | string | undefined {
  const trimmed = String(raw).trim()
  if (trimmed === '') return undefined
  if (trimmed === 'dataMin' || trimmed === 'dataMax') return trimmed
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : undefined
}

function setNested(path: string[], value: unknown) {
  const arr = axisArray.value
  if (arr) {
    if (!arr[activeAxisIndex.value] || typeof arr[activeAxisIndex.value] !== 'object') {
      arr[activeAxisIndex.value] = {}
    }
    setNestedValue(arr[activeAxisIndex.value], path, value)
  } else {
    setNestedValue(props.option, [props.axisType, ...path], value)
  }
  emit('change')
}

const visualAxisTypeOptions = computed(() =>
  props.axisType === 'xAxis'
    ? [
        { value: 'category', label: '类目' },
        { value: 'value', label: '数值' },
        { value: 'time', label: '时间' },
        { value: 'log', label: '对数' }
      ]
    : [
        { value: 'value', label: '数值' },
        { value: 'category', label: '类目' },
        { value: 'log', label: '对数' }
      ]
)

const defaultAxisType = computed<string>(() => (props.axisType === 'xAxis' ? 'category' : 'value'))

const categoryDataText = computed({
  get() {
    const data = getNested<unknown[] | null>(['data'], null)
    if (!Array.isArray(data)) return ''
    return data
      .map((item) =>
        item && typeof item === 'object' && 'value' in item
          ? String((item as { value?: unknown }).value ?? '')
          : String(item ?? '')
      )
      .join(', ')
  },
  set(val: string) {
    const arr = val
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean)
    setNested(['data'], arr)
  }
})
</script>

<template>
  <div class="space-y-2.5">
    <!-- Top Bar: Axis Switcher Tabs + Show Switch + Add/Remove -->
    <div class="flex items-center justify-between gap-1.5 flex-wrap">
      <div class="flex items-center gap-1.5 flex-wrap">
        <button
          v-for="idx in axisCount"
          :key="idx"
          type="button"
          class="rounded border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer"
          :class="
            activeAxisIndex === idx - 1
              ? 'border-primary bg-primary/15 text-primary'
              : 'border-border bg-background text-muted-foreground hover:text-foreground'
          "
          @click="activeAxisIndex = idx - 1"
        >
          {{ props.axisType === 'xAxis' ? 'X轴' : 'Y轴' }} #{{ idx }}
        </button>
      </div>
      <div class="flex items-center gap-1.5">
        <div class="flex items-center gap-1" title="显示/隐藏当前坐标轴">
          <Switch
            :model-value="getNested(['show'], true)"
            @update:model-value="setNested(['show'], $event)"
          />
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 text-xs font-medium inspector-label hover:bg-accent cursor-pointer"
          :title="`新增${props.axisType === 'xAxis' ? 'X' : 'Y'}轴`"
          @click="addAxis"
        >
          <Plus class="h-3 w-3" />
          <span>新增</span>
        </button>
        <button
          v-if="axisCount > 1"
          type="button"
          class="inline-flex h-6 w-6 items-center justify-center rounded border border-border bg-background text-destructive hover:bg-destructive/10 cursor-pointer"
          title="删除当前坐标轴"
          @click="removeAxis(activeAxisIndex)"
        >
          <Trash2 class="h-3 w-3" />
        </button>
      </div>
    </div>

    <!-- Visual Axis Type Pills + Axis Position -->
    <div class="grid grid-cols-3 gap-2">
      <div class="col-span-2 space-y-1">
        <label class="text-sm font-medium inspector-label">类型</label>
        <SegmentedControl
          :model-value="getNested(['type'], defaultAxisType)"
          :options="visualAxisTypeOptions"
          @update:model-value="setNested(['type'], $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">位置</label>
        <SegmentedControl
          v-if="props.axisType === 'xAxis'"
          :model-value="getNested(['position'], activeAxisIndex === 0 ? 'bottom' : 'top')"
          :options="[
            { value: 'bottom', label: '底部' },
            { value: 'top', label: '顶部' }
          ]"
          @update:model-value="setNested(['position'], $event)"
        />
        <SegmentedControl
          v-else
          :model-value="getNested(['position'], activeAxisIndex === 0 ? 'left' : 'right')"
          :options="[
            { value: 'left', label: '左侧' },
            { value: 'right', label: '右侧' }
          ]"
          @update:model-value="setNested(['position'], $event)"
        />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">轴名称 (name)</label>
        <Input
          :model-value="getNested(['name'], '')"
          :placeholder="props.axisType === 'xAxis' ? '如：月份' : '如：万元'"
          @update:model-value="setNested(['name'], String($event))"
        />
      </div>

      <template v-if="props.axisType === 'xAxis'">
        <div class="grid grid-cols-2 gap-1.5">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">旋转 (°)</label>
            <Input
              type="number"
              min="-90"
              max="90"
              :model-value="getNested(['axisLabel', 'rotate'], 0)"
              @update:model-value="setNested(['axisLabel', 'rotate'], clampNumber($event, -90, 90, 0))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">字号</label>
            <UnitInput
              :model-value="getNested(['axisLabel', 'fontSize'], 12)"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="8"
              :max="72"
              @update:model-value="setNested(['axisLabel', 'fontSize'], clampNumber($event, 8, 72, 12))"
            />
          </div>
        </div>
      </template>

      <template v-else>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">分割线型</label>
          <SegmentedControl
            :model-value="getNested(['splitLine', 'lineStyle', 'type'], 'dashed')"
            :options="VISUAL_LINE_TYPE_OPTIONS"
            @update:model-value="setNested(['splitLine', 'lineStyle', 'type'], $event)"
          />
        </div>
      </template>
    </div>

    <div v-if="getNested(['type'], defaultAxisType) === 'category'" class="space-y-1">
      <label class="text-sm font-medium inspector-label">类目数据 (逗号分隔)</label>
      <Input v-model="categoryDataText" placeholder="1月, 2月, 3月, 4月, 5月, 6月" />
    </div>

    <template
      v-if="
        props.axisType === 'yAxis' ||
        getNested(['type'], defaultAxisType) === 'value' ||
        getNested(['type'], defaultAxisType) === 'log'
      "
    >
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最小值 (min)</label>
          <Input
            :model-value="getNested(['min'], '')"
            placeholder="auto / dataMin"
            @update:model-value="setNested(['min'], parseAxisBoundValue($event))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最大值 (max)</label>
          <Input
            :model-value="getNested(['max'], '')"
            placeholder="auto / dataMax"
            @update:model-value="setNested(['max'], parseAxisBoundValue($event))"
          />
        </div>
      </div>
    </template>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">网格索引 (gridIndex)</label>
        <Input
          type="number"
          min="0"
          step="1"
          placeholder="0"
          :model-value="getNested(['gridIndex'], 0)"
          @update:model-value="
            setNested(
              ['gridIndex'],
              String($event).trim() === ''
                ? undefined
                : Math.floor(clampNumber($event, 0, 99, 0))
            )
          "
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">位置偏移 (offset)</label>
        <Input
          type="number"
          placeholder="0"
          :model-value="getNested(['offset'], 0)"
          @update:model-value="
            setNested(
              ['offset'],
              String($event).trim() === ''
                ? undefined
                : Number.isFinite(Number($event))
                  ? Number($event)
                  : 0
            )
          "
        />
      </div>
    </div>

    <!-- Compact Visual Color Swatch Strip -->
    <div :class="props.axisType === 'yAxis' ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-2 gap-2.5'">
      <div class="space-y-1">
        <label class="block truncate text-sm font-medium inspector-label">轴线色</label>
        <ColorPicker
          :model-value="getNested(['axisLine', 'lineStyle', 'color'], '#52525b')"
          @update:model-value="setNested(['axisLine', 'lineStyle', 'color'], $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="block truncate text-sm font-medium inspector-label">文字色</label>
        <ColorPicker
          :model-value="getNested(['axisLabel', 'color'], '#a1a1aa')"
          @update:model-value="setNested(['axisLabel', 'color'], $event)"
        />
      </div>
      <div v-if="props.axisType === 'yAxis'" class="space-y-1">
        <label class="block truncate text-sm font-medium inspector-label">分割线色</label>
        <ColorPicker
          :model-value="getNested(['splitLine', 'lineStyle', 'color'], '#27272a')"
          @update:model-value="setNested(['splitLine', 'lineStyle', 'color'], $event)"
        />
      </div>
    </div>

    <!-- 2x2 Compact Switch Cards -->
    <div class="grid grid-cols-2 gap-2">
      <div
        class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5"
        title="轴线是否在 0 刻度上 (axisLine.onZero)"
      >
        <span class="text-sm font-medium inspector-label">零刻度对齐</span>
        <Switch
          :model-value="getNested(['axisLine', 'onZero'], true)"
          @update:model-value="setNested(['axisLine', 'onZero'], $event)"
        />
      </div>
      <div
        class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5"
        title="显示网格分割线 (splitLine.show)"
      >
        <span class="text-sm font-medium inspector-label">网格分割线</span>
        <Switch
          :model-value="Boolean(getNested(['splitLine', 'show'], props.axisType === 'yAxis'))"
          @update:model-value="setNested(['splitLine', 'show'], $event)"
        />
      </div>
      <div
        v-if="props.axisType === 'xAxis'"
        class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5"
        title="坐标轴两边留白 (boundaryGap)"
      >
        <span class="text-sm font-medium inspector-label">两侧留白</span>
        <Switch
          :model-value="getNested(['boundaryGap'], true)"
          @update:model-value="setNested(['boundaryGap'], $event)"
        />
      </div>
      <div
        v-if="props.axisType === 'xAxis'"
        class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5"
        title="显示坐标轴刻度线 (axisTick.show)"
      >
        <span class="text-sm font-medium inspector-label">刻度短线</span>
        <Switch
          :model-value="getNested(['axisTick', 'show'], true)"
          @update:model-value="setNested(['axisTick', 'show'], $event)"
        />
      </div>
    </div>
  </div>
</template>
