<script setup lang="ts">
import { Plus, Trash2, Clock, Sparkles } from 'lucide-vue-next'
import type { TextGradientType } from '@/core/types/schema'
import { TEXT_GRADIENT_PRESETS, type TextGradientPreset } from '@/core/elements/TextElement'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'
import { DATETIME_FORMAT_OPTIONS } from '@/libs/options'
import {
  clampFloatValue,
  clampIntegerValue,
  parseFloatInput,
  parseIntegerInput
} from '@/utils/numericInput'
import {
  VISUAL_TEXT_ALIGN_OPTIONS,
  VISUAL_FONT_WEIGHT_OPTIONS
} from '@/libs/visualOptions'
import Input from '@/components/ui/Input.vue'
import ComboInput from '@/components/ui/ComboInput.vue'
import Select from '@/components/ui/Select.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import type { TextConfigEditorProps } from './types'

const props = defineProps<TextConfigEditorProps>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

function handleToggleGradient(enabled: boolean) {
  props.element.textConfig.enableGradient = enabled
  if (
    enabled &&
    (!Array.isArray(props.element.textConfig.gradientStops) ||
      props.element.textConfig.gradientStops.length < 2)
  ) {
    applyTextGradientPreset(TEXT_GRADIENT_PRESETS[0])
    return
  }
  emit('change')
}

function applyTextGradientPreset(preset: TextGradientPreset) {
  props.element.textConfig.enableGradient = true
  props.element.textConfig.gradientPresetKey = preset.key
  props.element.textConfig.gradientType = preset.type
  props.element.textConfig.gradientAngle = preset.angle
  props.element.textConfig.gradientStops = preset.stops.map((s) => ({ ...s }))
  emit('change')
}

function addTextGradientStop() {
  if (!props.element.textConfig.gradientStops) {
    props.element.textConfig.gradientStops = []
  }
  props.element.textConfig.gradientStops.push({ color: '#38bdf8', offset: 100 })
  emit('change')
}

function removeTextGradientStop(idx: number) {
  if (!props.element.textConfig.gradientStops) return
  if (props.element.textConfig.gradientStops.length <= 2) return
  props.element.textConfig.gradientStops.splice(idx, 1)
  emit('change')
}

function handleTextIntInput(
  field: 'fontSize' | 'letterSpacing' | 'gradientAngle' | 'refreshInterval',
  raw: string | number,
  min: number,
  max: number
) {
  if (raw === '') return
  const res = parseIntegerInput(raw, min, max)
  if (!Number.isFinite(Number(raw))) return
  props.element.textConfig[field] = res.value
  if (res.valid) emit('change')
}

function normalizeTextIntField(
  field: 'fontSize' | 'letterSpacing' | 'gradientAngle' | 'refreshInterval',
  min: number,
  max: number,
  fallback: number,
  event?: Event | string | number
) {
  const next = clampIntegerValue(props.element.textConfig[field], min, max, fallback, event)
  if (props.element.textConfig[field] !== next) {
    props.element.textConfig[field] = next
    emit('change')
  }
}

function handleLineHeightInput(raw: string | number) {
  if (raw === '') return
  const res = parseFloatInput(raw, 0.8, 4)
  if (!Number.isFinite(Number(raw))) return
  props.element.textConfig.lineHeight = res.value
  if (res.valid) emit('change')
}

function normalizeLineHeight(event?: Event | string | number) {
  const next = clampFloatValue(props.element.textConfig.lineHeight, 0.8, 4, 1.4, event)
  if (props.element.textConfig.lineHeight !== next) {
    props.element.textConfig.lineHeight = next
    emit('change')
  }
}

function handleStopOffsetInput(stop: { color: string; offset: number }, raw: string | number) {
  if (raw === '') return
  const res = parseIntegerInput(raw, 0, 100)
  if (!Number.isFinite(Number(raw))) return
  stop.offset = res.value
  if (res.valid) emit('change')
}

function normalizeStopOffset(
  stop: { color: string; offset: number },
  event?: Event | string | number
) {
  const next = clampIntegerValue(stop.offset, 0, 100, 0, event)
  if (stop.offset !== next) {
    stop.offset = next
    emit('change')
  }
}
</script>

<template>
  <!-- Basic Typography & Font Family -->
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="font-semibold">文字排版与字体</div>
    <div v-if="!props.element.textConfig.isDateTime" class="space-y-1.5">
      <label class="text-sm font-medium inspector-label">文本内容</label>
      <Input
        :model-value="props.element.textConfig.content"
        @update:model-value="props.element.textConfig.content = String($event); emit('change')"
      />
    </div>

    <div class="space-y-1.5">
      <label class="text-sm font-medium inspector-label">字体</label>
      <Select
        :model-value="props.element.textConfig.fontFamily || props.globalFontFamily"
        :options="FONT_FAMILY_PRESETS.map((f) => ({ label: f.label, value: f.value }))"
        @update:model-value="props.element.textConfig.fontFamily = $event; emit('change')"
      />
    </div>

    <!-- Visual Typography Toolbar: Weight + Align -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">字重</label>
        <SegmentedControl
          :model-value="props.element.textConfig.fontWeight"
          :options="VISUAL_FONT_WEIGHT_OPTIONS"
          @update:model-value="props.element.textConfig.fontWeight = $event as any; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">对齐</label>
        <SegmentedControl
          :model-value="props.element.textConfig.textAlign"
          :options="VISUAL_TEXT_ALIGN_OPTIONS"
          @update:model-value="props.element.textConfig.textAlign = $event as any; emit('change')"
        />
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">字号 (px)</label>
        <Input
          type="number"
          min="8"
          max="240"
          :model-value="props.element.textConfig.fontSize"
          @update:model-value="handleTextIntInput('fontSize', $event, 8, 240)"
          @change="normalizeTextIntField('fontSize', 8, 240, 18)"
          @blur="normalizeTextIntField('fontSize', 8, 240, 18, $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">字距 (px)</label>
        <Input
          type="number"
          min="-20"
          max="100"
          :model-value="props.element.textConfig.letterSpacing"
          @update:model-value="handleTextIntInput('letterSpacing', $event, -20, 100)"
          @change="normalizeTextIntField('letterSpacing', -20, 100, 0)"
          @blur="normalizeTextIntField('letterSpacing', -20, 100, 0, $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">行高</label>
        <Input
          type="number"
          step="0.1"
          min="0.8"
          max="4"
          :model-value="props.element.textConfig.lineHeight ?? 1.4"
          @update:model-value="handleLineHeightInput"
          @change="normalizeLineHeight"
          @blur="normalizeLineHeight"
        />
      </div>
    </div>

    <div v-if="!props.element.textConfig.enableGradient" class="flex items-center justify-between pt-1">
      <label class="text-sm font-medium inspector-label">文字颜色</label>
      <ColorPicker
        :model-value="props.element.textConfig.color"
        @update:model-value="props.element.textConfig.color = $event; emit('change')"
      />
    </div>
  </div>

  <!-- Personalized Multi-Gradient Text (-webkit-background-clip: text) -->
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-1.5 font-semibold">
        <Sparkles class="h-4 w-4 text-[#22C55E]" />
        <span>渐变色文字</span>
      </div>
      <Switch
        :model-value="Boolean(props.element.textConfig.enableGradient)"
        @update:model-value="handleToggleGradient"
      />
    </div>

    <div v-if="props.element.textConfig.enableGradient" class="space-y-3 border-t border-border pt-3">
      <!-- 8 Multi-group Gradient Presets -->
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">预设渐变</label>
        <div class="grid grid-cols-2 gap-1.5">
          <button
            v-for="gp in TEXT_GRADIENT_PRESETS"
            :key="gp.key"
            type="button"
            class="flex flex-col gap-1 rounded border p-1.5 text-left text-xs transition-all hover:border-primary cursor-pointer"
            :class="
              props.element.textConfig.gradientPresetKey === gp.key
                ? 'border-primary bg-primary/10'
                : 'border-border bg-card'
            "
            @click="applyTextGradientPreset(gp)"
          >
            <span class="truncate font-medium">{{ gp.name }}</span>
            <span
              class="h-2.5 w-full rounded-sm"
              :style="{
                backgroundImage: `linear-gradient(90deg, ${gp.stops.map((s) => `${s.color} ${s.offset}%`).join(', ')})`
              }"
            />
          </button>
        </div>
      </div>

      <!-- Visual Gradient Mode Bar + Angle -->
      <div class="grid grid-cols-3 gap-2">
        <div class="col-span-2 space-y-1">
          <label class="text-sm font-medium inspector-label">渐变模式</label>
          <SegmentedControl
            :model-value="props.element.textConfig.gradientType || 'linear'"
            :options="[
              { value: 'linear', label: '线性' },
              { value: 'mirror', label: '镜像' },
              { value: 'radial', label: '径向' },
              { value: 'conic', label: '锥形' }
            ]"
            @update:model-value="
              props.element.textConfig.gradientType = $event as TextGradientType;
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">角度 (°)</label>
          <Input
            type="number"
            min="0"
            max="360"
            :model-value="props.element.textConfig.gradientAngle ?? 90"
            @update:model-value="handleTextIntInput('gradientAngle', $event, 0, 360)"
            @change="normalizeTextIntField('gradientAngle', 0, 360, 90)"
            @blur="normalizeTextIntField('gradientAngle', 0, 360, 90, $event)"
          />
        </div>
      </div>

      <!-- Multi-Stop Color List -->
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium inspector-label">色标节点 (0~100%)</label>
          <Button variant="outline" size="xs" @click="addTextGradientStop">
            <Plus class="h-3 w-3" />
            <span>色标</span>
          </Button>
        </div>
        <div
          v-for="(stop, sIdx) in props.element.textConfig.gradientStops"
          :key="sIdx"
          class="flex items-center gap-1.5"
        >
          <ColorPicker
            :model-value="stop.color"
            @update:model-value="stop.color = $event; emit('change')"
          />
          <div class="flex-1">
            <Input
              type="number"
              min="0"
              max="100"
              :model-value="stop.offset"
              title="位置百分比 (0~100%)"
              @update:model-value="handleStopOffsetInput(stop, $event)"
              @change="normalizeStopOffset(stop)"
              @blur="normalizeStopOffset(stop, $event)"
            />
          </div>
          <Button
            v-if="(props.element.textConfig.gradientStops?.length || 0) > 2"
            variant="ghost"
            size="icon"
            title="删除色标"
            aria-label="删除色标"
            @click="removeTextGradientStop(sIdx)"
          >
            <Trash2 class="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  </div>

  <!-- DateTime Live Clock Mode Configuration -->
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-1.5 font-semibold">
        <Clock class="h-4 w-4 text-[#22C55E]" />
        <span>实时时钟翻牌</span>
      </div>
      <Switch
        :model-value="Boolean(props.element.textConfig.isDateTime)"
        @update:model-value="props.element.textConfig.isDateTime = $event; emit('change')"
      />
    </div>

    <div v-if="props.element.textConfig.isDateTime" class="space-y-2.5 border-t border-border pt-3">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label" title="支持 YYYY / MM / DD / HH / mm / ss / dddd">
          时间格式
        </label>
        <ComboInput
          :model-value="props.element.textConfig.dateTimeFormat || 'YYYY-MM-DD HH:mm:ss'"
          :options="DATETIME_FORMAT_OPTIONS"
          value-type="string"
          placeholder="YYYY-MM-DD HH:mm:ss"
          @update:model-value="props.element.textConfig.dateTimeFormat = String($event); emit('change')"
        />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">前缀</label>
          <Input
            :model-value="props.element.textConfig.prefixText || ''"
            placeholder="可选"
            @update:model-value="props.element.textConfig.prefixText = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">后缀</label>
          <Input
            :model-value="props.element.textConfig.suffixText || ''"
            placeholder="可选"
            @update:model-value="props.element.textConfig.suffixText = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">周期 (ms)</label>
          <Input
            type="number"
            min="200"
            max="3600000"
            step="500"
            :model-value="props.element.textConfig.refreshInterval ?? 1000"
            @update:model-value="handleTextIntInput('refreshInterval', $event, 200, 3_600_000)"
            @change="normalizeTextIntField('refreshInterval', 200, 3_600_000, 1000)"
            @blur="normalizeTextIntField('refreshInterval', 200, 3_600_000, 1000, $event)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
