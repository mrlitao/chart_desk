<script setup lang="ts">
import { computed } from 'vue'
import {
  SERIES_TYPE_OPTIONS,
  COORDINATE_SYSTEM_OPTIONS,
  CHORD_LINE_COLOR_OPTIONS
} from '@/libs/options'
import { getNestedValue, setNestedValue } from '@/utils/objectPath'
import { clampNumber } from '@/utils/unit'
import { parseRelaxedObject, stringifyJsObject } from '@/utils/jsObjectCodec'
import {
  VISUAL_LINE_TYPE_OPTIONS,
  VISUAL_LINE_STEP_OPTIONS,
  VISUAL_PIE_ROSE_OPTIONS,
  VISUAL_SYMBOL_OPTIONS,
  VISUAL_TEXT_ALIGN_OPTIONS,
  VISUAL_ORIENT_OPTIONS
} from '@/libs/visualOptions'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import SeriesItemStyleEditor from './SeriesItemStyleEditor.vue'
import SeriesLabelEditor from './SeriesLabelEditor.vue'
import SeriesLabelLayoutEditor from './SeriesLabelLayoutEditor.vue'
import SeriesLabelLineEditor from './SeriesLabelLineEditor.vue'
import SeriesLineStyleEditor from './SeriesLineStyleEditor.vue'
import type {
  SeriesItemStyleConfig,
  SeriesLabelConfig,
  SeriesLabelLayoutConfig,
  SeriesLabelLineConfig,
  SeriesLineStyleConfig
} from '@/types/schema'
import type { SeriesItemEditorProps } from './types'

const props = defineProps<SeriesItemEditorProps>()
const emit = defineEmits<{
  (e: 'change'): void
}>()

const seriesTypeOptions = SERIES_TYPE_OPTIONS
const coordinateSystemOptions = COORDINATE_SYSTEM_OPTIONS
const chordLineColorOptions = CHORD_LINE_COLOR_OPTIONS

function getTupleField(key: string, idx: 0 | 1, defaults: [string, string]): string {
  const val = props.seriesItem[key]
  if (Array.isArray(val)) return String(val[idx] ?? defaults[idx])
  return defaults[idx]
}

function parseFiniteOrString(raw: string, fallback?: string): number | string {
  const trimmed = raw.trim()
  if (trimmed === '') return fallback ?? ''
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : trimmed
}

function updateBarWidth(raw: string | number) {
  const trimmed = String(raw).trim()
  if (trimmed === '') {
    delete props.seriesItem.barWidth
  } else {
    props.seriesItem.barWidth = parseFiniteOrString(trimmed)
  }
  emit('change')
}

function setTupleField(key: string, idx: 0 | 1, val: string, defaults: [string, string]) {
  const current = Array.isArray(props.seriesItem[key])
    ? [...props.seriesItem[key]]
    : [...defaults]
  current[idx] = parseFiniteOrString(val, defaults[idx])
  props.seriesItem[key] = current
  emit('change')
}

function getNested(path: string[], fallback: any = undefined) {
  return getNestedValue(props.seriesItem, path, fallback)
}

function setNested(path: string[], value: any) {
  setNestedValue(props.seriesItem, path, value)
  emit('change')
}

const hasAreaStyle = computed(() => {
  return Boolean(props.seriesItem.areaStyle && typeof props.seriesItem.areaStyle === 'object')
})

function toggleAreaStyle(enabled: boolean) {
  if (enabled) {
    props.seriesItem.areaStyle = { opacity: 0.25 }
  } else {
    delete props.seriesItem.areaStyle
  }
  emit('change')
}

function handleItemStyleUpdate(val: SeriesItemStyleConfig | undefined) {
  if (val === undefined) {
    delete props.seriesItem.itemStyle
  } else {
    props.seriesItem.itemStyle = val
  }
}

function handleLabelUpdate(val: SeriesLabelConfig | undefined) {
  if (val === undefined) {
    delete props.seriesItem.label
  } else {
    props.seriesItem.label = val
  }
}

function handleLineStyleUpdate(val: SeriesLineStyleConfig | undefined) {
  if (val === undefined) {
    delete props.seriesItem.lineStyle
  } else {
    props.seriesItem.lineStyle = val
  }
}

function handleLabelLineUpdate(val: SeriesLabelLineConfig | undefined) {
  if (val === undefined) {
    delete props.seriesItem.labelLine
  } else {
    props.seriesItem.labelLine = val
  }
}

function handleLabelLayoutUpdate(val: SeriesLabelLayoutConfig | undefined) {
  if (val === undefined) {
    delete props.seriesItem.labelLayout
  } else {
    props.seriesItem.labelLayout = val
  }
}

const pieInnerRadius = computed({
  get() {
    const r = props.seriesItem.radius
    if (Array.isArray(r)) return String(r[0] ?? '0%')
    return '0%'
  },
  set(val: string) {
    const r = Array.isArray(props.seriesItem.radius)
      ? [...props.seriesItem.radius]
      : ['0%', props.seriesItem.radius || '70%']
    r[0] = parseFiniteOrString(val, '0%')
    props.seriesItem.radius = r
    emit('change')
  }
})

const pieOuterRadius = computed({
  get() {
    const r = props.seriesItem.radius
    if (Array.isArray(r)) return String(r[1] ?? '70%')
    return String(r ?? '70%')
  },
  set(val: string) {
    const r = Array.isArray(props.seriesItem.radius)
      ? [...props.seriesItem.radius]
      : ['0%', '70%']
    r[1] = parseFiniteOrString(val, '70%')
    props.seriesItem.radius = r
    emit('change')
  }
})

const seriesDataJson = computed({
  get() {
    return stringifyJsObject(props.seriesItem.data ?? [], 2)
  },
  set(val: string) {
    try {
      const parsed = parseRelaxedObject(val)
      if (Array.isArray(parsed)) {
        props.seriesItem.data = parsed
        emit('change')
      }
    } catch {
      // ignore invalid object/json
    }
  }
})
</script>

<template>
  <div class="space-y-3 text-sm">
    <!-- 1. Basic Series Metadata -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">系列名称 (series.name)</label>
        <Input
          :model-value="props.seriesItem.name || ''"
          placeholder="如：营收额"
          @update:model-value="props.seriesItem.name = String($event); emit('change')"
        />
      </div>
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">图表类型 (series.type)</label>
        <Select
          :model-value="props.seriesItem.type || 'bar'"
          :options="seriesTypeOptions"
          @update:model-value="props.seriesItem.type = $event; emit('change')"
        />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">取色策略</label>
        <SegmentedControl
          :model-value="props.seriesItem.colorBy || 'series'"
          :options="[
            { value: 'series', label: '按系列', title: '按系列取色 (series)' },
            { value: 'data', label: '按数据项', title: '按数据项取色 (data)' }
          ]"
          @update:model-value="props.seriesItem.colorBy = $event; emit('change')"
        />
      </div>
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">高亮聚焦</label>
        <SegmentedControl
          :model-value="getNested(['emphasis', 'focus'], 'none')"
          :options="[
            { value: 'none', label: '无' },
            { value: 'series', label: '系列' },
            { value: 'self', label: '自身' }
          ]"
          @update:model-value="setNested(['emphasis', 'focus'], $event)"
        />
      </div>
    </div>

    <div
      v-if="
        ['bar', 'line', 'scatter', 'effectScatter', 'candlestick', 'boxplot', 'heatmap', 'pictorialBar'].includes(
          props.seriesItem.type
        ) &&
        (!props.seriesItem.coordinateSystem || props.seriesItem.coordinateSystem === 'cartesian2d')
      "
      class="grid grid-cols-2 gap-2.5"
    >
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">X 轴索引 (xAxisIndex)</label>
        <Input
          type="number"
          min="0"
          step="1"
          placeholder="0"
          :model-value="props.seriesItem.xAxisIndex ?? 0"
          @update:model-value="
            if (String($event).trim() === '') {
              delete props.seriesItem.xAxisIndex;
            } else {
              props.seriesItem.xAxisIndex = Math.floor(clampNumber($event, 0, 99, 0));
            }
            emit('change')
          "
        />
      </div>
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">Y 轴索引 (yAxisIndex)</label>
        <Input
          type="number"
          min="0"
          step="1"
          placeholder="0"
          :model-value="props.seriesItem.yAxisIndex ?? 0"
          @update:model-value="
            if (String($event).trim() === '') {
              delete props.seriesItem.yAxisIndex;
            } else {
              props.seriesItem.yAxisIndex = Math.floor(clampNumber($event, 0, 99, 0));
            }
            emit('change')
          "
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2A. BAR CHART SPECIFIC OPTIONS (type === 'bar')            -->
    <!-- ========================================================= -->
    <div
      v-if="props.seriesItem.type === 'bar'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">柱状图专属参数 (series-bar)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">柱条宽度 (barWidth)</label>
          <Input
            :model-value="props.seriesItem.barWidth ?? '42%'"
            placeholder="默认自适应 / 42% / 24"
            @update:model-value="updateBarWidth($event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">堆叠分组 (stack)</label>
          <Input
            :model-value="props.seriesItem.stack ?? ''"
            placeholder="留空不堆叠，如 total"
            @update:model-value="
              if (String($event).trim() === '') {
                delete props.seriesItem.stack;
              } else {
                props.seriesItem.stack = String($event).trim();
              }
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">柱间距离 (barGap)</label>
          <Input
            :model-value="props.seriesItem.barGap ?? '20%'"
            placeholder="20% 或 -100%"
            @update:model-value="
              if (String($event).trim() === '') {
                delete props.seriesItem.barGap;
              } else {
                props.seriesItem.barGap = String($event).trim();
              }
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最大柱宽 (barMaxWidth)</label>
          <Input
            type="number"
            placeholder="60"
            :model-value="props.seriesItem.barMaxWidth ?? 60"
            @update:model-value="
              if (String($event).trim() === '' || Number($event) <= 0) {
                delete props.seriesItem.barMaxWidth;
              } else {
                props.seriesItem.barMaxWidth = Number($event);
              }
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最小柱高 (barMinHeight)</label>
          <Input
            type="number"
            min="0"
            placeholder="0"
            :model-value="props.seriesItem.barMinHeight ?? 0"
            @update:model-value="
              if (String($event).trim() === '') {
                delete props.seriesItem.barMinHeight;
              } else {
                props.seriesItem.barMinHeight = clampNumber($event, 0, 500, 0);
              }
              emit('change')
            "
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-sm font-medium inspector-label">动态排序 (realtimeSort)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.realtimeSort)"
            @update:model-value="props.seriesItem.realtimeSort = $event; emit('change')"
          />
        </div>
      </div>

      <div class="flex items-center justify-between pt-1">
        <span class="text-sm font-medium inspector-label">显示柱条背景槽 (showBackground)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.showBackground)"
          @update:model-value="props.seriesItem.showBackground = $event; emit('change')"
        />
      </div>
      <div v-if="props.seriesItem.showBackground" class="space-y-1">
        <label class="text-sm font-medium inspector-label">背景槽颜色 (backgroundStyle.color)</label>
        <ColorPicker
          :model-value="getNested(['backgroundStyle', 'color'], 'rgba(161, 161, 170, 0.1)')"
          @update:model-value="setNested(['backgroundStyle', 'color'], $event)"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2B. LINE CHART SPECIFIC OPTIONS (type === 'line')          -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'line'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">折线图专属参数 (series-line)</div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">平滑曲线 (smooth)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.smooth)"
          @update:model-value="props.seriesItem.smooth = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">显示数据拐点标记 (showSymbol)</span>
        <Switch
          :model-value="props.seriesItem.showSymbol !== false"
          @update:model-value="props.seriesItem.showSymbol = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">连接空数据点 (connectNulls)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.connectNulls)"
          @update:model-value="props.seriesItem.connectNulls = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">堆叠分组 (stack，留空不堆叠)</label>
        <Input
          :model-value="props.seriesItem.stack ?? ''"
          placeholder="如：total"
          @update:model-value="props.seriesItem.stack = String($event) || undefined; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">拐点形状</label>
        <SegmentedControl
          :model-value="props.seriesItem.symbol || 'circle'"
          :options="VISUAL_SYMBOL_OPTIONS"
          @update:model-value="props.seriesItem.symbol = $event; emit('change')"
        />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">拐点大小</label>
          <Input
            type="number"
            min="0"
            max="100"
            :model-value="props.seriesItem.symbolSize ?? 6"
            @update:model-value="props.seriesItem.symbolSize = clampNumber($event, 0, 100, 6); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">线宽</label>
          <Input
            type="number"
            min="0"
            max="30"
            step="0.5"
            :model-value="getNested(['lineStyle', 'width'], 2.5)"
            @update:model-value="setNested(['lineStyle', 'width'], clampNumber($event, 0, 30, 2.5))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">线型</label>
          <SegmentedControl
            :model-value="getNested(['lineStyle', 'type'], 'solid')"
            :options="VISUAL_LINE_TYPE_OPTIONS"
            @update:model-value="setNested(['lineStyle', 'type'], $event)"
          />
        </div>
      </div>

      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">阶梯线模式</label>
        <SegmentedControl
          :model-value="String(props.seriesItem.step || 'false')"
          :options="VISUAL_LINE_STEP_OPTIONS"
          @update:model-value="
            props.seriesItem.step = $event === 'false' ? false : $event;
            emit('change')
          "
        />
      </div>

      <!-- Area Style Toggle -->
      <div class="flex items-center justify-between pt-1">
        <span class="text-sm font-medium inspector-label">启用面积填充 (areaStyle)</span>
        <Switch :model-value="hasAreaStyle" @update:model-value="toggleAreaStyle" />
      </div>
      <div v-if="hasAreaStyle" class="space-y-2 pt-1">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">面积填充色 (areaStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['areaStyle', 'color'], '')"
            placeholder="默认跟随系列色"
            @update:model-value="setNested(['areaStyle', 'color'], String($event).trim() === '' ? undefined : $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">面积透明度 (areaStyle.opacity 0~1)</label>
          <Input
            type="number"
            step="0.05"
            min="0"
            max="1"
            :model-value="getNested(['areaStyle', 'opacity'], 0.3)"
            @update:model-value="setNested(['areaStyle', 'opacity'], clampNumber($event, 0, 1, 0.3))"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C. PIE CHART SPECIFIC OPTIONS (type === 'pie')            -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'pie'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">饼图/环形/玫瑰图专属参数 (series-pie)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">内半径 (radius[0])</label>
          <Input v-model="pieInnerRadius" placeholder="0% 或 42%" />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">外半径 (radius[1])</label>
          <Input v-model="pieOuterRadius" placeholder="70%" />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">圆心 X (center[0])</label>
          <Input
            :model-value="getTupleField('center', 0, ['50%', '50%'])"
            placeholder="50%"
            @update:model-value="setTupleField('center', 0, String($event), ['50%', '50%'])"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">圆心 Y (center[1])</label>
          <Input
            :model-value="getTupleField('center', 1, ['50%', '50%'])"
            placeholder="50%"
            @update:model-value="setTupleField('center', 1, String($event), ['50%', '50%'])"
          />
        </div>
        <div class="col-span-2 space-y-1">
          <label class="text-sm font-medium inspector-label">形态模式</label>
          <SegmentedControl
            :model-value="String(props.seriesItem.roseType || 'false')"
            :options="VISUAL_PIE_ROSE_OPTIONS"
            @update:model-value="
              props.seriesItem.roseType = $event === 'false' ? false : $event;
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">扇区间隙角 (padAngle)</label>
          <Input
            type="number"
            min="0"
            max="20"
            :model-value="props.seriesItem.padAngle ?? 0"
            @update:model-value="props.seriesItem.padAngle = clampNumber($event, 0, 20, 0); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">起始角度 (startAngle)</label>
          <Input
            type="number"
            min="-360"
            max="360"
            :model-value="props.seriesItem.startAngle ?? 90"
            @update:model-value="props.seriesItem.startAngle = clampNumber($event, -360, 360, 90); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">视觉引导线</span>
          <Switch
            :model-value="getNested(['labelLine', 'show'], true)"
            @update:model-value="setNested(['labelLine', 'show'], $event)"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">顺时针排布</span>
          <Switch
            :model-value="props.seriesItem.clockwise ?? true"
            @update:model-value="props.seriesItem.clockwise = $event; emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-2. SCATTER / EFFECT SCATTER (scatter / effectScatter)  -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'scatter' || props.seriesItem.type === 'effectScatter'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">散点图专属参数 (series-{{ props.seriesItem.type }})</div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">点形状</label>
        <SegmentedControl
          :model-value="props.seriesItem.symbol || 'circle'"
          :options="VISUAL_SYMBOL_OPTIONS"
          @update:model-value="props.seriesItem.symbol = $event; emit('change')"
        />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">点大小 (symbolSize)</label>
          <Input
            type="number"
            min="2"
            max="120"
            :model-value="typeof props.seriesItem.symbolSize === 'number' ? props.seriesItem.symbolSize : 10"
            @update:model-value="props.seriesItem.symbolSize = clampNumber($event, 2, 120, 10); emit('change')"
          />
        </div>
        <div v-if="props.seriesItem.type === 'effectScatter'" class="space-y-1">
          <label class="text-sm font-medium inspector-label">波纹缩放</label>
          <Input
            type="number"
            step="0.5"
            min="1"
            max="20"
            :model-value="getNested(['rippleEffect', 'scale'], 2.5)"
            @update:model-value="setNested(['rippleEffect', 'scale'], clampNumber($event, 1, 20, 2.5))"
          />
        </div>
      </div>
      <div v-if="props.seriesItem.type === 'effectScatter'" class="space-y-1">
        <label class="text-sm font-medium inspector-label">波纹绘制</label>
        <SegmentedControl
          :model-value="getNested(['rippleEffect', 'brushType'], 'stroke')"
          :options="[
            { value: 'stroke', label: '空心波纹' },
            { value: 'fill', label: '实心填充' }
          ]"
          @update:model-value="setNested(['rippleEffect', 'brushType'], $event)"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-3. FUNNEL CHART SPECIFIC OPTIONS (type === 'funnel')   -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'funnel'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">漏斗图专属参数 (series-funnel)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">排序</label>
          <SegmentedControl
            :model-value="props.seriesItem.sort || 'descending'"
            :options="[
              { value: 'descending', label: '降序' },
              { value: 'ascending', label: '升序' },
              { value: 'none', label: '原序' }
            ]"
            @update:model-value="props.seriesItem.sort = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">水平对齐</label>
          <SegmentedControl
            :model-value="props.seriesItem.funnelAlign || 'center'"
            :options="VISUAL_TEXT_ALIGN_OPTIONS"
            @update:model-value="props.seriesItem.funnelAlign = $event; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">间距 (gap)</label>
          <Input
            type="number"
            min="0"
            max="100"
            :model-value="props.seriesItem.gap ?? 2"
            @update:model-value="props.seriesItem.gap = clampNumber($event, 0, 100, 2); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最小宽</label>
          <Input
            :model-value="props.seriesItem.minSize ?? '0%'"
            placeholder="0%"
            @update:model-value="
              if (String($event).trim() === '') {
                delete props.seriesItem.minSize;
              } else {
                props.seriesItem.minSize = String($event).trim();
              }
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最大宽</label>
          <Input
            :model-value="props.seriesItem.maxSize ?? '100%'"
            placeholder="100%"
            @update:model-value="
              if (String($event).trim() === '') {
                delete props.seriesItem.maxSize;
              } else {
                props.seriesItem.maxSize = String($event).trim();
              }
              emit('change')
            "
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-4A. GRAPH (关系图)                                      -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'graph'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">关系图专属参数 (series-graph)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">布局方式</label>
          <SegmentedControl
            :model-value="props.seriesItem.layout || 'none'"
            :options="[
              { value: 'none', label: '定点' },
              { value: 'circular', label: '环形' },
              { value: 'force', label: '力导' }
            ]"
            @update:model-value="props.seriesItem.layout = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">节点大小 (symbolSize)</label>
          <Input
            type="number"
            min="4"
            :model-value="typeof props.seriesItem.symbolSize === 'number' ? props.seriesItem.symbolSize : 20"
            @update:model-value="props.seriesItem.symbolSize = clampNumber($event, 4, 200, 20); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">缩放拖拽 (roam)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.roam)"
            @update:model-value="props.seriesItem.roam = $event; emit('change')"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">节点可拖拽 (draggable)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.draggable)"
            @update:model-value="props.seriesItem.draggable = $event; emit('change')"
          />
        </div>
      </div>
      <div v-if="props.seriesItem.layout === 'force'" class="grid grid-cols-3 gap-2 pt-1 border-t border-border/50">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">斥力 (repulsion)</label>
          <Input
            type="number"
            min="0"
            :model-value="getNested(['force', 'repulsion'], 50)"
            @update:model-value="setNested(['force', 'repulsion'], clampNumber($event, 0, 5000, 50))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">边长 (edgeLength)</label>
          <Input
            type="number"
            min="10"
            :model-value="getNested(['force', 'edgeLength'], 30)"
            @update:model-value="setNested(['force', 'edgeLength'], clampNumber($event, 10, 1000, 30))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">向心力 (gravity)</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['force', 'gravity'], 0.1)"
            @update:model-value="setNested(['force', 'gravity'], clampNumber($event, 0, 1, 0.1))"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">边曲度 (curveness)</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['lineStyle', 'curveness'], 0)"
            @update:model-value="setNested(['lineStyle', 'curveness'], clampNumber($event, 0, 1, 0))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">边线宽 (lineStyle.width)</label>
          <Input
            type="number"
            min="0.5"
            step="0.5"
            :model-value="getNested(['lineStyle', 'width'], 1)"
            @update:model-value="setNested(['lineStyle', 'width'], clampNumber($event, 0.5, 30, 1))"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-4B. SANKEY (桑基图)                                     -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'sankey'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">桑基图专属参数 (series-sankey)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">方向</label>
          <SegmentedControl
            :model-value="props.seriesItem.orient || 'horizontal'"
            :options="VISUAL_ORIENT_OPTIONS"
            @update:model-value="props.seriesItem.orient = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">节点对齐</label>
          <SegmentedControl
            :model-value="props.seriesItem.nodeAlign || 'justify'"
            :options="[
              { value: 'justify', label: '两端' },
              { value: 'left', label: '左/上' },
              { value: 'right', label: '右/下' }
            ]"
            @update:model-value="props.seriesItem.nodeAlign = $event; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">节点宽度 (nodeWidth)</label>
          <Input
            type="number"
            min="4"
            :model-value="props.seriesItem.nodeWidth ?? 20"
            @update:model-value="props.seriesItem.nodeWidth = clampNumber($event, 4, 200, 20); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">节点间距 (nodeGap)</label>
          <Input
            type="number"
            min="0"
            :model-value="props.seriesItem.nodeGap ?? 8"
            @update:model-value="props.seriesItem.nodeGap = clampNumber($event, 0, 200, 8); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">流向颜色</label>
          <Select
            :model-value="String(getNested(['lineStyle', 'color'], 'gradient'))"
            :options="chordLineColorOptions"
            @update:model-value="setNested(['lineStyle', 'color'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">边曲度</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['lineStyle', 'curveness'], 0.5)"
            @update:model-value="setNested(['lineStyle', 'curveness'], clampNumber($event, 0, 1, 0.5))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">边透明度</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['lineStyle', 'opacity'], 0.25)"
            @update:model-value="setNested(['lineStyle', 'opacity'], clampNumber($event, 0, 1, 0.25))"
          />
        </div>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">允许节点拖拽 (draggable)</span>
        <Switch
          :model-value="props.seriesItem.draggable !== false"
          @update:model-value="props.seriesItem.draggable = $event; emit('change')"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-4C. TREE (树图)                                        -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'tree'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">树图专属参数 (series-tree)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">布局方式</label>
          <SegmentedControl
            :model-value="props.seriesItem.layout || 'orthogonal'"
            :options="[
              { value: 'orthogonal', label: '正交' },
              { value: 'radial', label: '径向' }
            ]"
            @update:model-value="props.seriesItem.layout = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">展开方向</label>
          <SegmentedControl
            :model-value="props.seriesItem.orient || 'LR'"
            :options="[
              { value: 'LR', label: '→', title: '从左到右 (LR)' },
              { value: 'RL', label: '←', title: '从右到左 (RL)' },
              { value: 'TB', label: '↓', title: '从上到下 (TB)' },
              { value: 'BT', label: '↑', title: '从下到上 (BT)' }
            ]"
            @update:model-value="props.seriesItem.orient = $event; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">连线形状</label>
          <SegmentedControl
            :model-value="props.seriesItem.edgeShape || 'curve'"
            :options="[
              { value: 'curve', label: '曲线' },
              { value: 'polyline', label: '正交折线' }
            ]"
            @update:model-value="props.seriesItem.edgeShape = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">初始展开层</label>
          <Input
            type="number"
            min="-1"
            max="20"
            :model-value="props.seriesItem.initialTreeDepth ?? 2"
            @update:model-value="props.seriesItem.initialTreeDepth = Math.floor(clampNumber($event, -1, 20, 2)); emit('change')"
          />
        </div>
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">节点图形</label>
        <SegmentedControl
          :model-value="props.seriesItem.symbol || 'emptyCircle'"
          :options="VISUAL_SYMBOL_OPTIONS"
          @update:model-value="props.seriesItem.symbol = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">节点大小 (symbolSize)</label>
        <Input
          type="number"
          min="2"
          :model-value="typeof props.seriesItem.symbolSize === 'number' ? props.seriesItem.symbolSize : 7"
          @update:model-value="props.seriesItem.symbolSize = clampNumber($event, 2, 200, 7); emit('change')"
        />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">缩放拖拽 (roam)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.roam)"
            @update:model-value="props.seriesItem.roam = $event; emit('change')"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">点击折叠 (expandAndCollapse)</span>
          <Switch
            :model-value="props.seriesItem.expandAndCollapse !== false"
            @update:model-value="props.seriesItem.expandAndCollapse = $event; emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-4D. TREEMAP (矩形树图)                                  -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'treemap'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">矩形树图专属参数 (series-treemap)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">点击交互</label>
          <SegmentedControl
            :model-value="String(props.seriesItem.nodeClick ?? 'zoomToNode')"
            :options="[
              { value: 'zoomToNode', label: '下钻' },
              { value: 'link', label: '链接' },
              { value: 'false', label: '无' }
            ]"
            @update:model-value="props.seriesItem.nodeClick = $event === 'false' ? false : $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">展示层级 (leafDepth)</label>
          <Input
            type="number"
            min="1"
            :model-value="props.seriesItem.leafDepth ?? ''"
            placeholder="全部"
            @update:model-value="
              if (String($event).trim() === '' || Number($event) <= 0) {
                delete props.seriesItem.leafDepth;
              } else {
                props.seriesItem.leafDepth = Math.floor(clampNumber($event, 1, 20, 1));
              }
              emit('change')
            "
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">缩放拖拽 (roam)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.roam)"
            @update:model-value="props.seriesItem.roam = $event; emit('change')"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">面包屑导航 (breadcrumb)</span>
          <Switch
            :model-value="getNested(['breadcrumb', 'show'], true)"
            @update:model-value="setNested(['breadcrumb', 'show'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-4E. SUNBURST (旭日图)                                  -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'sunburst'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">旭日图专属参数 (series-sunburst)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">内半径 (radius[0])</label>
          <Input
            :model-value="getTupleField('radius', 0, ['0%', '90%'])"
            @update:model-value="setTupleField('radius', 0, String($event), ['0%', '90%'])"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">外半径 (radius[1])</label>
          <Input
            :model-value="getTupleField('radius', 1, ['0%', '90%'])"
            @update:model-value="setTupleField('radius', 1, String($event), ['0%', '90%'])"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">扇区排序</label>
          <SegmentedControl
            :model-value="String(props.seriesItem.sort ?? 'desc')"
            :options="[
              { value: 'desc', label: '降序' },
              { value: 'asc', label: '升序' },
              { value: 'null', label: '原序' }
            ]"
            @update:model-value="props.seriesItem.sort = $event === 'null' ? null : $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">点击交互</label>
          <SegmentedControl
            :model-value="String(props.seriesItem.nodeClick ?? 'rootToNode')"
            :options="[
              { value: 'rootToNode', label: '下钻' },
              { value: 'link', label: '链接' },
              { value: 'false', label: '无' }
            ]"
            @update:model-value="props.seriesItem.nodeClick = $event === 'false' ? false : $event; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5 items-center">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">起始角度 (startAngle)</label>
          <Input
            type="number"
            min="-360"
            max="360"
            :model-value="props.seriesItem.startAngle ?? 90"
            @update:model-value="props.seriesItem.startAngle = clampNumber($event, -360, 360, 90); emit('change')"
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-sm font-medium inspector-label">顺时针 (clockwise)</span>
          <Switch
            :model-value="props.seriesItem.clockwise !== false"
            @update:model-value="props.seriesItem.clockwise = $event; emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-5. RADAR & PICTORIAL BAR SPECIFIC OPTIONS              -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'radar'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">雷达图专属参数 (series-radar)</div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">拐点形状</label>
        <SegmentedControl
          :model-value="props.seriesItem.symbol || 'circle'"
          :options="VISUAL_SYMBOL_OPTIONS"
          @update:model-value="props.seriesItem.symbol = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">线条宽度 (lineStyle.width)</label>
        <Input
          type="number"
          min="0"
          max="30"
          step="0.5"
          :model-value="getNested(['lineStyle', 'width'], 2)"
          @update:model-value="setNested(['lineStyle', 'width'], clampNumber($event, 0, 30, 2))"
        />
      </div>
      <div class="flex items-center justify-between pt-1">
        <span class="text-sm font-medium inspector-label">启用雷达区域填充 (areaStyle)</span>
        <Switch :model-value="hasAreaStyle" @update:model-value="toggleAreaStyle" />
      </div>
      <div v-if="hasAreaStyle" class="space-y-1 pt-1">
        <label class="text-sm font-medium inspector-label">区域填充透明度 (areaStyle.opacity 0~1)</label>
        <Input
          type="number"
          step="0.05"
          min="0"
          max="1"
          :model-value="getNested(['areaStyle', 'opacity'], 0.25)"
          @update:model-value="setNested(['areaStyle', 'opacity'], clampNumber($event, 0, 1, 0.25))"
        />
      </div>
    </div>

    <div
      v-else-if="props.seriesItem.type === 'pictorialBar'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">象形柱图专属参数 (series-pictorialBar)</div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">图形形状</label>
        <SegmentedControl
          :model-value="props.seriesItem.symbol || 'roundRect'"
          :options="VISUAL_SYMBOL_OPTIONS"
          @update:model-value="props.seriesItem.symbol = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">图形间隔 (symbolMargin)</label>
        <Input
          type="number"
          min="-50"
          max="100"
          :model-value="props.seriesItem.symbolMargin ?? 2"
          @update:model-value="props.seriesItem.symbolMargin = clampNumber($event, -50, 100, 2); emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">重复平铺图形 (symbolRepeat)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.symbolRepeat)"
          @update:model-value="props.seriesItem.symbolRepeat = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">裁剪图形填充 (symbolClip)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.symbolClip)"
          @update:model-value="props.seriesItem.symbolClip = $event; emit('change')"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2D. GAUGE CHART SPECIFIC OPTIONS (type === 'gauge')        -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'gauge'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">仪表盘专属参数 (series-gauge)</div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最小值 (min)</label>
          <Input
            type="number"
            :model-value="props.seriesItem.min ?? 0"
            @update:model-value="$event !== '' && Number.isFinite(Number($event)) && ((props.seriesItem.min = Number($event)), emit('change'))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最大值 (max)</label>
          <Input
            type="number"
            :model-value="props.seriesItem.max ?? 100"
            @update:model-value="$event !== '' && Number.isFinite(Number($event)) && ((props.seriesItem.max = Number($event)), emit('change'))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">刻度段数</label>
          <Input
            type="number"
            min="1"
            :model-value="props.seriesItem.splitNumber ?? 10"
            @update:model-value="props.seriesItem.splitNumber = Math.floor(clampNumber($event, 1, 50, 10)); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">环宽 (progress.width)</label>
          <Input
            type="number"
            min="1"
            :model-value="getNested(['progress', 'width'], 10)"
            @update:model-value="
              setNested(['progress', 'width'], clampNumber($event, 1, 100, 10));
              setNested(['axisLine', 'lineStyle', 'width'], clampNumber($event, 1, 100, 10))
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">详情格式 (detail.formatter)</label>
          <Input
            :model-value="getNested(['detail', 'formatter'], '{value}%')"
            @update:model-value="setNested(['detail', 'formatter'], String($event))"
          />
        </div>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">半径 (radius)</label>
          <Input
            :model-value="String(props.seriesItem.radius ?? '75%')"
            placeholder="75%"
            @update:model-value="
              if (String($event).trim() === '') {
                delete props.seriesItem.radius;
              } else {
                props.seriesItem.radius = String($event).trim();
              }
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">起始角 (startAngle)</label>
          <Input
            type="number"
            min="-360"
            max="360"
            :model-value="props.seriesItem.startAngle ?? 225"
            @update:model-value="props.seriesItem.startAngle = clampNumber($event, -360, 360, 225); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">结束角 (endAngle)</label>
          <Input
            type="number"
            min="-360"
            max="360"
            :model-value="props.seriesItem.endAngle ?? -45"
            @update:model-value="props.seriesItem.endAngle = clampNumber($event, -360, 360, -45); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">显示指针 (pointer)</span>
          <Switch
            :model-value="getNested(['pointer', 'show'], true)"
            @update:model-value="setNested(['pointer', 'show'], $event)"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium inspector-label">显示进度条 (progress)</span>
          <Switch
            :model-value="Boolean(getNested(['progress', 'show'], false))"
            @update:model-value="setNested(['progress', 'show'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.9 CANDLESTICK (K线图)                                    -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'candlestick'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">K 线图专属参数 (series-candlestick)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">排布方向</label>
          <SegmentedControl
            :model-value="props.seriesItem.layout || 'horizontal'"
            :options="VISUAL_ORIENT_OPTIONS"
            @update:model-value="props.seriesItem.layout = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">柱宽 (barWidth)</label>
          <Input
            :model-value="props.seriesItem.barWidth ?? ''"
            placeholder="自动"
            @update:model-value="updateBarWidth($event)"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">阳线填充 (color)</label>
          <ColorPicker
            :model-value="getNested(['itemStyle', 'color'], '#ef4444')"
            @update:model-value="setNested(['itemStyle', 'color'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">阴线填充 (color0)</label>
          <ColorPicker
            :model-value="getNested(['itemStyle', 'color0'], '#10b981')"
            @update:model-value="setNested(['itemStyle', 'color0'], $event)"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">阳线描边 (borderColor)</label>
          <ColorPicker
            :model-value="getNested(['itemStyle', 'borderColor'], '#ef4444')"
            @update:model-value="setNested(['itemStyle', 'borderColor'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">阴线描边 (borderColor0)</label>
          <ColorPicker
            :model-value="getNested(['itemStyle', 'borderColor0'], '#10b981')"
            @update:model-value="setNested(['itemStyle', 'borderColor0'], $event)"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最小柱宽 (barMinWidth)</label>
          <Input
            type="number"
            min="1"
            :model-value="props.seriesItem.barMinWidth ?? ''"
            placeholder="默认"
            @update:model-value="
              if (String($event).trim() === '' || Number($event) <= 0) {
                delete props.seriesItem.barMinWidth;
              } else {
                props.seriesItem.barMinWidth = Number($event);
              }
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最大柱宽 (barMaxWidth)</label>
          <Input
            type="number"
            min="1"
            :model-value="props.seriesItem.barMaxWidth ?? ''"
            placeholder="默认"
            @update:model-value="
              if (String($event).trim() === '' || Number($event) <= 0) {
                delete props.seriesItem.barMaxWidth;
              } else {
                props.seriesItem.barMaxWidth = Number($event);
              }
              emit('change')
            "
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.10 HEATMAP (热力图)                                     -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'heatmap'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">热力图专属参数 (series-heatmap)</div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">坐标系 (coordinateSystem)</label>
        <Select
          :model-value="props.seriesItem.coordinateSystem || 'cartesian2d'"
          :options="coordinateSystemOptions"
          @update:model-value="props.seriesItem.coordinateSystem = $event; emit('change')"
        />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">点大小 (pointSize)</label>
          <Input
            type="number"
            min="1"
            :model-value="props.seriesItem.pointSize ?? 20"
            @update:model-value="props.seriesItem.pointSize = clampNumber($event, 1, 200, 20); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">模糊大小 (blurSize)</label>
          <Input
            type="number"
            min="1"
            :model-value="props.seriesItem.blurSize ?? 20"
            @update:model-value="props.seriesItem.blurSize = clampNumber($event, 1, 200, 20); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最小透明度 (minOpacity)</label>
          <Input
            type="number"
            step="0.05"
            min="0"
            max="1"
            :model-value="props.seriesItem.minOpacity ?? 0"
            @update:model-value="props.seriesItem.minOpacity = clampNumber($event, 0, 1, 0); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最大透明度 (maxOpacity)</label>
          <Input
            type="number"
            step="0.05"
            min="0"
            max="1"
            :model-value="props.seriesItem.maxOpacity ?? 1"
            @update:model-value="props.seriesItem.maxOpacity = clampNumber($event, 0, 1, 1); emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.11 BOXPLOT (盒须图)                                     -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'boxplot'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">盒须图专属参数 (series-boxplot)</div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">排布方向</label>
        <SegmentedControl
          :model-value="props.seriesItem.layout || 'horizontal'"
          :options="VISUAL_ORIENT_OPTIONS"
          @update:model-value="props.seriesItem.layout = $event; emit('change')"
        />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最小盒宽 (boxWidth[0])</label>
          <Input
            :model-value="getTupleField('boxWidth', 0, ['7', '50'])"
            placeholder="7 或 20%"
            @update:model-value="setTupleField('boxWidth', 0, String($event), ['7', '50'])"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">最大盒宽 (boxWidth[1])</label>
          <Input
            :model-value="getTupleField('boxWidth', 1, ['7', '50'])"
            placeholder="50 或 60%"
            @update:model-value="setTupleField('boxWidth', 1, String($event), ['7', '50'])"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.12 LINES (路径图)                                       -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'lines'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">路径图专属参数 (series-lines)</div>
      <div class="grid grid-cols-2 gap-2.5 items-center">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">坐标系 (coordinateSystem)</label>
          <Select
            :model-value="props.seriesItem.coordinateSystem || 'cartesian2d'"
            :options="coordinateSystemOptions"
            @update:model-value="props.seriesItem.coordinateSystem = $event; emit('change')"
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-sm font-medium inspector-label">多段线 (polyline)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.polyline)"
            @update:model-value="props.seriesItem.polyline = $event; emit('change')"
          />
        </div>
      </div>
      <div class="flex items-center justify-between pt-1 border-t border-border/50">
        <span class="text-sm font-medium inspector-label">线特效 (effect.show)</span>
        <Switch
          :model-value="Boolean(getNested(['effect', 'show'], false))"
          @update:model-value="setNested(['effect', 'show'], $event)"
        />
      </div>
      <div v-if="getNested(['effect', 'show'], false)" class="space-y-2">
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">动画周期 (period s)</label>
            <Input
              type="number"
              min="0.5"
              step="0.5"
              :model-value="getNested(['effect', 'period'], 4)"
              @update:model-value="setNested(['effect', 'period'], clampNumber($event, 0.1, 60, 4))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">拖尾长度 (trailLength)</label>
            <Input
              type="number"
              min="0"
              max="1"
              step="0.05"
              :model-value="getNested(['effect', 'trailLength'], 0.2)"
              @update:model-value="setNested(['effect', 'trailLength'], clampNumber($event, 0, 1, 0.25))"
            />
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">特效图形</label>
          <SegmentedControl
            :model-value="getNested(['effect', 'symbol'], 'circle')"
            :options="VISUAL_SYMBOL_OPTIONS"
            @update:model-value="setNested(['effect', 'symbol'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">特效大小 (symbolSize)</label>
            <Input
              type="number"
              min="1"
              :model-value="getNested(['effect', 'symbolSize'], 6)"
              @update:model-value="setNested(['effect', 'symbolSize'], clampNumber($event, 1, 100, 6))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">特效颜色</label>
            <ColorPicker
              :model-value="getNested(['effect', 'color'], '#3b82f6')"
              @update:model-value="setNested(['effect', 'color'], $event)"
            />
          </div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-2 pt-1 border-t border-border/50">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">线宽</label>
          <Input
            type="number"
            min="0"
            step="0.5"
            :model-value="getNested(['lineStyle', 'width'], 1)"
            @update:model-value="setNested(['lineStyle', 'width'], clampNumber($event, 0, 30, 1))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">透明度</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['lineStyle', 'opacity'], 0.6)"
            @update:model-value="setNested(['lineStyle', 'opacity'], clampNumber($event, 0, 1, 0.6))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">曲度</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['lineStyle', 'curveness'], 0)"
            @update:model-value="setNested(['lineStyle', 'curveness'], clampNumber($event, 0, 1, 0))"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.13 PARALLEL (平行坐标系)                                -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'parallel'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">平行坐标专属参数 (series-parallel)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">未选中透明度 (inactiveOpacity)</label>
          <Input
            type="number"
            step="0.05"
            min="0"
            max="1"
            :model-value="props.seriesItem.inactiveOpacity ?? 0.05"
            @update:model-value="props.seriesItem.inactiveOpacity = clampNumber($event, 0, 1, 0.05); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">选中透明度 (activeOpacity)</label>
          <Input
            type="number"
            step="0.05"
            min="0"
            max="1"
            :model-value="props.seriesItem.activeOpacity ?? 1"
            @update:model-value="props.seriesItem.activeOpacity = clampNumber($event, 0, 1, 1); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5 items-center">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">线宽 (lineStyle.width)</label>
          <Input
            type="number"
            min="0.5"
            step="0.5"
            :model-value="getNested(['lineStyle', 'width'], 2)"
            @update:model-value="setNested(['lineStyle', 'width'], clampNumber($event, 0.5, 30, 2))"
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-sm font-medium inspector-label">平滑曲线 (smooth)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.smooth)"
            @update:model-value="props.seriesItem.smooth = $event; emit('change')"
          />
        </div>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">实时刷新框选 (realtime)</span>
        <Switch
          :model-value="props.seriesItem.realtime !== false"
          @update:model-value="props.seriesItem.realtime = $event; emit('change')"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.14 THEMERIVER (主题河流图)                              -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'themeRiver'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">主题河流专属参数 (series-themeRiver)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">上留白 (boundaryGap[0])</label>
          <Input
            :model-value="getTupleField('boundaryGap', 0, ['10%', '10%'])"
            placeholder="10%"
            @update:model-value="setTupleField('boundaryGap', 0, String($event), ['10%', '10%'])"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">下留白 (boundaryGap[1])</label>
          <Input
            :model-value="getTupleField('boundaryGap', 1, ['10%', '10%'])"
            placeholder="10%"
            @update:model-value="setTupleField('boundaryGap', 1, String($event), ['10%', '10%'])"
          />
        </div>
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">单轴索引 (singleAxisIndex)</label>
        <Input
          type="number"
          min="0"
          :model-value="props.seriesItem.singleAxisIndex ?? 0"
          @update:model-value="props.seriesItem.singleAxisIndex = Math.floor(clampNumber($event, 0, 99, 0)); emit('change')"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.15 CHORD (和弦图)                                       -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'chord'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">和弦图专属参数 (series-chord)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">中心 X (center[0])</label>
          <Input
            :model-value="getTupleField('center', 0, ['50%', '50%'])"
            @update:model-value="setTupleField('center', 0, String($event), ['50%', '50%'])"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">中心 Y (center[1])</label>
          <Input
            :model-value="getTupleField('center', 1, ['50%', '50%'])"
            @update:model-value="setTupleField('center', 1, String($event), ['50%', '50%'])"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">内半径 (radius[0])</label>
          <Input
            :model-value="getTupleField('radius', 0, ['55%', '70%'])"
            @update:model-value="setTupleField('radius', 0, String($event), ['55%', '70%'])"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">外半径 (radius[1])</label>
          <Input
            :model-value="getTupleField('radius', 1, ['55%', '70%'])"
            @update:model-value="setTupleField('radius', 1, String($event), ['55%', '70%'])"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">起始角度 (startAngle)</label>
          <Input
            type="number"
            min="-360"
            max="360"
            :model-value="props.seriesItem.startAngle ?? 90"
            @update:model-value="props.seriesItem.startAngle = clampNumber($event, -360, 360, 90); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">扇区间距 (padAngle)</label>
          <Input
            type="number"
            min="0"
            step="0.5"
            :model-value="props.seriesItem.padAngle ?? 2"
            @update:model-value="props.seriesItem.padAngle = clampNumber($event, 0, 90, 0); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">弦线颜色 (lineStyle.color)</label>
          <Select
            :model-value="String(getNested(['lineStyle', 'color'], 'gradient'))"
            :options="chordLineColorOptions"
            @update:model-value="setNested(['lineStyle', 'color'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">弦线透明度 (opacity)</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['lineStyle', 'opacity'], 0.5)"
            @update:model-value="setNested(['lineStyle', 'opacity'], clampNumber($event, 0, 1, 0.5))"
          />
        </div>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">顺时针排布 (clockwise)</span>
        <Switch
          :model-value="props.seriesItem.clockwise !== false"
          @update:model-value="props.seriesItem.clockwise = $event; emit('change')"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2.16 3D SERIES (bar3D / scatter3D / map3D / lines3D)      -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'bar3D'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">3D 柱状图专属参数 (series-bar3D)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">着色效果</label>
          <SegmentedControl
            :model-value="props.seriesItem.shading || 'lambert'"
            :options="[
              { value: 'color', label: '纯色' },
              { value: 'lambert', label: '光照' },
              { value: 'realistic', label: '真实' }
            ]"
            @update:model-value="props.seriesItem.shading = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">堆叠分组 (stack)</label>
          <Input
            :model-value="props.seriesItem.stack ?? ''"
            placeholder="留空不堆叠"
            @update:model-value="props.seriesItem.stack = String($event) || undefined; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">倒角尺寸 (bevelSize)</label>
          <Input
            type="number"
            min="0"
            step="0.1"
            :model-value="props.seriesItem.bevelSize ?? 0"
            @update:model-value="props.seriesItem.bevelSize = clampNumber($event, 0, 10, 0); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">倒角光滑度 (bevelSmoothness)</label>
          <Input
            type="number"
            min="0"
            :model-value="props.seriesItem.bevelSmoothness ?? 2"
            @update:model-value="props.seriesItem.bevelSmoothness = Math.floor(clampNumber($event, 0, 16, 2)); emit('change')"
          />
        </div>
      </div>
    </div>

    <div
      v-else-if="props.seriesItem.type === 'scatter3D'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">3D 散点图专属参数 (series-scatter3D)</div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">点形状</label>
        <SegmentedControl
          :model-value="props.seriesItem.symbol || 'circle'"
          :options="VISUAL_SYMBOL_OPTIONS"
          @update:model-value="props.seriesItem.symbol = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">点大小 (symbolSize)</label>
        <Input
          type="number"
          min="1"
          :model-value="typeof props.seriesItem.symbolSize === 'number' ? props.seriesItem.symbolSize : 10"
          @update:model-value="props.seriesItem.symbolSize = clampNumber($event, 1, 200, 10); emit('change')"
        />
      </div>
    </div>

    <div
      v-else-if="props.seriesItem.type === 'map3D'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">3D 地图专属参数 (series-map3D)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">着色效果</label>
          <SegmentedControl
            :model-value="props.seriesItem.shading || 'lambert'"
            :options="[
              { value: 'color', label: '纯色' },
              { value: 'lambert', label: '光照' },
              { value: 'realistic', label: '真实' }
            ]"
            @update:model-value="props.seriesItem.shading = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">区域高度 (regionHeight)</label>
          <Input
            type="number"
            min="0.5"
            step="0.5"
            :model-value="props.seriesItem.regionHeight ?? 3"
            @update:model-value="props.seriesItem.regionHeight = clampNumber($event, 0.5, 50, 3); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5 items-center">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">视角距离 (distance)</label>
          <Input
            type="number"
            min="20"
            :model-value="getNested(['viewControl', 'distance'], 100)"
            @update:model-value="setNested(['viewControl', 'distance'], clampNumber($event, 20, 2000, 100))"
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-sm font-medium inspector-label">自动旋转 (autoRotate)</span>
          <Switch
            :model-value="Boolean(getNested(['viewControl', 'autoRotate'], false))"
            @update:model-value="setNested(['viewControl', 'autoRotate'], $event)"
          />
        </div>
      </div>
    </div>

    <div
      v-else-if="props.seriesItem.type === 'lines3D'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">3D 航线专属参数 (series-lines3D)</div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">飞线尾迹特效 (effect.show)</span>
        <Switch
          :model-value="Boolean(getNested(['effect', 'show'], false))"
          @update:model-value="setNested(['effect', 'show'], $event)"
        />
      </div>
      <div v-if="getNested(['effect', 'show'], false)" class="space-y-2">
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">动画周期 (period)</label>
            <Input
              type="number"
              min="0.5"
              step="0.5"
              :model-value="getNested(['effect', 'period'], 4)"
              @update:model-value="setNested(['effect', 'period'], clampNumber($event, 0.5, 60, 4))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">尾迹宽度 (trailWidth)</label>
            <Input
              type="number"
              min="1"
              step="0.5"
              :model-value="getNested(['effect', 'trailWidth'], 2)"
              @update:model-value="setNested(['effect', 'trailWidth'], clampNumber($event, 1, 50, 2))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">尾迹长度 (trailLength 0~1)</label>
            <Input
              type="number"
              min="0"
              max="1"
              step="0.05"
              :model-value="getNested(['effect', 'trailLength'], 0.25)"
              @update:model-value="setNested(['effect', 'trailLength'], clampNumber($event, 0, 1, 0.25))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">尾迹颜色 (trailColor)</label>
            <ColorPicker
              :model-value="getNested(['effect', 'trailColor'], '#22C55E')"
              @update:model-value="setNested(['effect', 'trailColor'], $event)"
            />
          </div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">航线宽度 (lineStyle.width)</label>
          <Input
            type="number"
            min="0.5"
            step="0.5"
            :model-value="getNested(['lineStyle', 'width'], 1)"
            @update:model-value="setNested(['lineStyle', 'width'], clampNumber($event, 0.5, 30, 1))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">透明度 (lineStyle.opacity)</label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="getNested(['lineStyle', 'opacity'], 0.4)"
            @update:model-value="setNested(['lineStyle', 'opacity'], clampNumber($event, 0, 1, 0.4))"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 3. COMMON LABEL, MARKERS & ITEM STYLE SETTINGS            -->
    <!-- ========================================================= -->
    <div
      v-if="['bar', 'line', 'scatter', 'effectScatter', 'candlestick'].includes(props.seriesItem.type)"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2"
    >
      <div class="text-xs font-semibold text-foreground">标注点与标线 (markPoint & markLine)</div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">显示最大/最小值标注点 (markPoint)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.markPoint)"
          @update:model-value="
            if ($event) {
              props.seriesItem.markPoint = { data: [{ type: 'max', name: '最大值' }, { type: 'min', name: '最小值' }] };
            } else {
              delete props.seriesItem.markPoint;
            }
            emit('change')
          "
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium inspector-label">显示平均值标线 (markLine)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.markLine)"
          @update:model-value="
            if ($event) {
              props.seriesItem.markLine = { data: [{ type: 'average', name: '平均值' }] };
            } else {
              delete props.seriesItem.markLine;
            }
            emit('change')
          "
        />
      </div>
    </div>

    <SeriesLabelEditor
      :model-value="props.seriesItem.label"
      :series-index="props.index"
      @update:model-value="handleLabelUpdate"
      @change="emit('change')"
    />

    <SeriesLabelLineEditor
      :model-value="props.seriesItem.labelLine"
      :series-index="props.index"
      @update:model-value="handleLabelLineUpdate"
      @change="emit('change')"
    />

    <SeriesLabelLayoutEditor
      :model-value="props.seriesItem.labelLayout"
      :series-index="props.index"
      @update:model-value="handleLabelLayoutUpdate"
      @change="emit('change')"
    />

    <SeriesLineStyleEditor
      v-if="['line', 'radar', 'graph', 'sankey', 'chord', 'parallel', 'lines', 'lines3D', 'tree'].includes(props.seriesItem.type)"
      :model-value="props.seriesItem.lineStyle"
      :series-index="props.index"
      :show-curveness="['graph', 'sankey', 'lines', 'chord'].includes(props.seriesItem.type)"
      @update:model-value="handleLineStyleUpdate"
      @change="emit('change')"
    />

    <SeriesItemStyleEditor
      :model-value="props.seriesItem.itemStyle"
      :series-index="props.index"
      @update:model-value="handleItemStyleUpdate"
      @change="emit('change')"
    />

    <!-- ========================================================= -->
    <!-- 4. SERIES DATA ARRAY (Hover Mask -> Click Modal Monaco)   -->
    <!-- ========================================================= -->
    <div class="space-y-1.5">
      <label class="text-sm font-medium inspector-label">
        系列数据 (data)
      </label>
      <MonacoCodeEditor
        v-model="seriesDataJson"
        language="json"
        height="110px"
        :title="`编辑系列 #${props.index + 1} (${props.seriesItem.name || props.seriesItem.type}) 的 data 数组`"
      />
    </div>
  </div>
</template>
