<script setup lang="ts">
import { computed } from 'vue'
import { Check, X, Frame } from 'lucide-vue-next'
import type { ContainerBorderConfig, DataVElementConfig } from '@/types/schema'
import {
  clampFloatValue,
  clampIntegerValue,
  parseFloatInput,
  parseIntegerInput
} from '@/utils/numericInput'
import { isLightHexColor } from '@/utils/color'
import { useThemeMode } from '@/composables/useThemeMode'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import BoxSpacingInput from '@/components/ui/BoxSpacingInput.vue'
import Input from '@/components/ui/Input.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import type { BorderBoxConfigEditorProps } from './types'

const props = withDefaults(defineProps<BorderBoxConfigEditorProps>(), {
  title: '炫光边框',
  defaultPadding: 16
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: ContainerBorderConfig | undefined): void
  (e: 'change'): void
}>()

const { isDark } = useThemeMode()

interface BorderPresetOption {
  variant: string
  name: string
  config: DataVElementConfig
}

const BORDER_PRESETS: BorderPresetOption[] = [
  {
    variant: 'border-box-1',
    name: '科技四角 1',
    config: {
      datavType: 'border',
      variant: 'border-box-1',
      primaryColor: '#38bdf8',
      secondaryColor: '#1d4ed8',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3
    }
  },
  {
    variant: 'border-box-2',
    name: '双线圆点 2',
    config: {
      datavType: 'border',
      variant: 'border-box-2',
      primaryColor: '#22d3ee',
      secondaryColor: '#0e7490',
      backgroundColor: 'rgba(9, 9, 11, 0.5)',
      duration: 3
    }
  },
  {
    variant: 'border-box-3',
    name: '叠影折线 3',
    config: {
      datavType: 'border',
      variant: 'border-box-3',
      primaryColor: '#2862b7',
      secondaryColor: '#2862b7',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3
    }
  },
  {
    variant: 'border-box-4',
    name: '斜切双线 4',
    config: {
      datavType: 'border',
      variant: 'border-box-4',
      primaryColor: '#ef4444',
      secondaryColor: '#38bdf8',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3,
      reverse: false
    }
  },
  {
    variant: 'border-box-6',
    name: '圆点光束 6',
    config: {
      datavType: 'border',
      variant: 'border-box-6',
      primaryColor: 'rgba(255, 255, 255, 0.45)',
      secondaryColor: '#38bdf8',
      backgroundColor: 'rgba(15, 23, 42, 0.4)',
      duration: 3
    }
  },
  {
    variant: 'border-box-7',
    name: '极简高光 7',
    config: {
      datavType: 'border',
      variant: 'border-box-7',
      primaryColor: 'rgba(56, 189, 248, 0.4)',
      secondaryColor: '#38bdf8',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3
    }
  },
  {
    variant: 'border-box-8',
    name: '流光扫描 8',
    config: {
      datavType: 'border',
      variant: 'border-box-8',
      primaryColor: '#2563eb',
      secondaryColor: '#22d3ee',
      backgroundColor: 'rgba(15, 23, 42, 0.4)',
      duration: 3,
      reverse: false
    }
  },
  {
    variant: 'border-box-9',
    name: '渐变切角 9',
    config: {
      datavType: 'border',
      variant: 'border-box-9',
      primaryColor: '#11eefd',
      secondaryColor: '#0078d2',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3
    }
  },
  {
    variant: 'border-box-10',
    name: '光晕四角 10',
    config: {
      datavType: 'border',
      variant: 'border-box-10',
      primaryColor: '#1d48c4',
      secondaryColor: '#d3e1f8',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3
    }
  },
  {
    variant: 'border-box-11',
    name: '顶部标题 11',
    config: {
      datavType: 'border',
      variant: 'border-box-11',
      primaryColor: '#38bdf8',
      secondaryColor: '#1e3a8a',
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      title: '核心指标监控模块',
      titleWidth: 180,
      textColor: '#f8fafc',
      fontSize: 13,
      duration: 3
    }
  },
  {
    variant: 'border-box-12',
    name: '柔和圆角 12',
    config: {
      datavType: 'border',
      variant: 'border-box-12',
      primaryColor: '#2e6099',
      secondaryColor: '#7ce7fd',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3
    }
  },
  {
    variant: 'border-box-13',
    name: '切角面板 13',
    config: {
      datavType: 'border',
      variant: 'border-box-13',
      primaryColor: '#6586ec',
      secondaryColor: '#2cf7fe',
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      duration: 3
    }
  }
]

const activeVariant = computed(() => props.modelValue?.variant || '')

function getThumbPreviewConfig(preset: BorderPresetOption): DataVElementConfig {
  const cfg: DataVElementConfig = {
    ...preset.config,
    ...(preset.variant === 'border-box-11'
      ? { title: '标题边框', titleWidth: 96, fontSize: 11 }
      : {})
  }
  if (!isDark.value && cfg.textColor && isLightHexColor(cfg.textColor)) {
    cfg.textColor = '#0f172a'
  }
  return cfg
}

function handleTogglePreset(preset: BorderPresetOption) {
  if (activeVariant.value === preset.variant) {
    emit('update:modelValue', undefined)
    emit('change')
    return
  }

  const prev = props.modelValue
  const basePad = props.defaultPadding ?? 16
  const defaultTopPad =
    preset.variant === 'border-box-11' ? Math.max(basePad, 42) : basePad

  const next: ContainerBorderConfig = {
    variant: preset.variant,
    paddingTop: prev?.variant ? prev.paddingTop : defaultTopPad,
    paddingRight: prev?.variant ? prev.paddingRight : basePad,
    paddingBottom: prev?.variant ? prev.paddingBottom : basePad,
    paddingLeft: prev?.variant ? prev.paddingLeft : basePad,
    primaryColor: preset.config.primaryColor,
    secondaryColor: preset.config.secondaryColor,
    backgroundColor: preset.config.backgroundColor,
    title: prev?.title || preset.config.title || '核心指标监控模块',
    titleWidth: prev?.titleWidth ?? 200,
    fontSize: prev?.fontSize ?? 15,
    textColor: prev?.textColor || preset.config.textColor || '#f8fafc',
    duration: prev?.duration ?? preset.config.duration ?? 3,
    reverse: prev?.reverse ?? Boolean(preset.config.reverse)
  }

  emit('update:modelValue', next)
  emit('change')
}

function clearBorder() {
  emit('update:modelValue', undefined)
  emit('change')
}

function updateField<K extends keyof ContainerBorderConfig>(
  key: K,
  value: ContainerBorderConfig[K]
) {
  if (!props.modelValue || !props.modelValue.variant) return
  const next: ContainerBorderConfig = {
    ...props.modelValue,
    [key]: value
  }
  emit('update:modelValue', next)
  emit('change')
}
function updateAllPadding(val: number) {
  if (!props.modelValue || !props.modelValue.variant) return
  const next: ContainerBorderConfig = {
    ...props.modelValue,
    paddingTop: val,
    paddingRight: val,
    paddingBottom: val,
    paddingLeft: val
  }
  emit('update:modelValue', next)
  emit('change')
}

function handleIntInput(field: 'fontSize' | 'titleWidth', raw: string | number, min: number, max: number) {
  if (!props.modelValue || raw === '') return
  const res = parseIntegerInput(raw, min, max)
  if (!Number.isFinite(Number(raw))) return
  if (res.valid) updateField(field, res.value)
}

function normalizeIntField(
  field: 'fontSize' | 'titleWidth',
  min: number,
  max: number,
  fallback: number,
  event?: Event | string | number
) {
  if (!props.modelValue) return
  const rawVal =
    event && typeof event === 'object' && 'target' in event && event.target instanceof HTMLInputElement
      ? event.target.value
      : props.modelValue[field]
  const next = clampIntegerValue(rawVal === '' ? fallback : rawVal, min, max, fallback, event)
  if (props.modelValue[field] !== next) {
    updateField(field, next)
  }
}

function handleDurationInput(raw: string | number) {
  if (!props.modelValue || raw === '') return
  const res = parseFloatInput(raw, 0.5, 60)
  if (!Number.isFinite(Number(raw))) return
  if (res.valid) updateField('duration', res.value)
}

function normalizeDuration(event?: Event | string | number) {
  if (!props.modelValue) return
  const rawVal =
    event && typeof event === 'object' && 'target' in event && event.target instanceof HTMLInputElement
      ? event.target.value
      : props.modelValue.duration
  const next = clampFloatValue(rawVal === '' ? 3 : rawVal, 0.5, 60, 3, event)
  if (props.modelValue.duration !== next) {
    updateField('duration', next)
  }
}
</script>

<template>
  <div class="space-y-2.5">
    <!-- Concise Header with Active Cancel Pill -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-1.5 font-semibold text-sm">
        <Frame class="h-4 w-4 text-[#22C55E]" />
        <span>{{ props.title }}</span>
      </div>
      <Button
        v-if="activeVariant"
        variant="outline"
        size="xs"
        class="h-6 px-2 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/50"
        title="取消边框"
        @click="clearBorder"
      >
        <X class="h-3 w-3" />
        <span>取消</span>
      </Button>
    </div>

    <!-- 2-Column 80px-Height Visual Thumbnail Grid -->
    <div class="grid grid-cols-2 gap-2">
      <button
        v-for="preset in BORDER_PRESETS"
        :key="preset.variant"
        type="button"
        :aria-pressed="activeVariant === preset.variant"
        class="group relative flex flex-col overflow-hidden rounded-md border text-left transition-all cursor-pointer"
        :class="
          activeVariant === preset.variant
            ? 'border-[#22C55E] ring-1 ring-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.2)]'
            : 'border-border hover:border-[#22C55E]/60'
        "
        :title="activeVariant === preset.variant ? `点击取消「${preset.name}」` : preset.name"
        @click="handleTogglePreset(preset)"
      >
        <div
          class="relative h-[80px] w-full overflow-hidden p-1.5 transition-colors"
          :class="isDark ? 'bg-[#070b14]' : 'bg-slate-100'"
        >
          <div class="pointer-events-none h-full w-full">
            <DataVNodeRenderer :config="getThumbPreviewConfig(preset)" />
          </div>
          <span
            v-if="activeVariant === preset.variant"
            class="absolute right-1.5 top-1.5 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#22C55E] text-white shadow"
          >
            <Check class="h-3 w-3" />
          </span>
        </div>

        <div class="flex items-center justify-between border-t border-border/70 bg-card px-2 py-1">
          <span
            class="truncate text-xs font-medium transition-colors"
            :class="activeVariant === preset.variant ? 'text-[#22C55E]' : 'text-foreground group-hover:text-[#22C55E]'"
          >
            {{ preset.name }}
          </span>
        </div>
      </button>
    </div>

    <!-- Active Border Visual Settings: Spatial Box-Model Padding & Compact Swatch Strip -->
    <div
      v-if="props.modelValue && activeVariant"
      class="space-y-2.5 rounded-md border border-border/80 bg-card/50 p-2.5"
    >
      <!-- Spatial CSS Box-Model Padding Diagram (Top / Right / Bottom / Left) -->
      <BoxSpacingInput
        :top="props.modelValue.paddingTop ?? 0"
        :right="props.modelValue.paddingRight ?? 0"
        :bottom="props.modelValue.paddingBottom ?? 0"
        :left="props.modelValue.paddingLeft ?? 0"
        center-label="内边距"
        @update:top="updateField('paddingTop', $event)"
        @update:right="updateField('paddingRight', $event)"
        @update:bottom="updateField('paddingBottom', $event)"
        @update:left="updateField('paddingLeft', $event)"
        @update:all="updateAllPadding($event)"
      />

      <!-- 3-Column Visual Color Strip (主色 / 副色 / 底色) -->
      <div class="grid grid-cols-3 gap-2 pt-1 border-t border-border/60">
        <div class="space-y-1">
          <label class="block text-sm font-medium inspector-label" title="边框主色调 (primaryColor)">主色</label>
          <ColorPicker
            :model-value="props.modelValue.primaryColor"
            @update:model-value="updateField('primaryColor', $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="block text-sm font-medium inspector-label" title="边框副色调 / 流光色 (secondaryColor)">流光</label>
          <ColorPicker
            :model-value="props.modelValue.secondaryColor"
            @update:model-value="updateField('secondaryColor', $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="block text-sm font-medium inspector-label" title="内部填充底色 (backgroundColor)">底色</label>
          <ColorPicker
            :model-value="props.modelValue.backgroundColor"
            @update:model-value="updateField('backgroundColor', $event)"
          />
        </div>
      </div>

      <!-- Border-Box-11 Compact Visual Title Row -->
      <div
        v-if="activeVariant === 'border-box-11'"
        class="space-y-2 border-t border-border/60 pt-2"
      >
        <div class="flex items-center gap-1.5">
          <Input
            class="flex-1"
            :model-value="props.modelValue.title || ''"
            placeholder="顶部标题文字..."
            @update:model-value="updateField('title', String($event))"
          />
          <ColorPicker
            :model-value="props.modelValue.textColor || '#f8fafc'"
            @update:model-value="updateField('textColor', $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">字号 (px)</label>
            <Input
              type="number"
              min="10"
              max="36"
              :model-value="props.modelValue.fontSize ?? 15"
              @update:model-value="handleIntInput('fontSize', $event, 10, 36)"
              @change="normalizeIntField('fontSize', 10, 36, 15, $event)"
              @blur="normalizeIntField('fontSize', 10, 36, 15, $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">标题宽 (px)</label>
            <Input
              type="number"
              min="60"
              max="600"
              :model-value="props.modelValue.titleWidth ?? 200"
              @update:model-value="handleIntInput('titleWidth', $event, 60, 600)"
              @change="normalizeIntField('titleWidth', 60, 600, 200, $event)"
              @blur="normalizeIntField('titleWidth', 60, 600, 200, $event)"
            />
          </div>
        </div>
      </div>

      <!-- Border Animation Duration & Reverse -->
      <div
        v-if="activeVariant === 'border-box-1' || activeVariant === 'border-box-8' || activeVariant === 'border-box-4'"
        class="grid grid-cols-2 gap-2 border-t border-border/60 pt-2 items-center"
      >
        <div v-if="activeVariant === 'border-box-1' || activeVariant === 'border-box-8'" class="space-y-1">
          <label class="text-sm font-medium inspector-label">周期 (s)</label>
          <Input
            type="number"
            step="0.5"
            min="0.5"
            max="60"
            :model-value="props.modelValue.duration ?? 3"
            @update:model-value="handleDurationInput"
            @change="normalizeDuration"
            @blur="normalizeDuration"
          />
        </div>
        <div
          v-if="activeVariant === 'border-box-8' || activeVariant === 'border-box-4'"
          class="flex items-center justify-between"
          :class="activeVariant === 'border-box-8' ? 'pt-5' : 'col-span-2'"
        >
          <span class="text-sm font-medium inspector-label">反转方向</span>
          <Switch
            :model-value="Boolean(props.modelValue.reverse)"
            @update:model-value="updateField('reverse', $event)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
