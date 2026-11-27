<script setup lang="ts">
import { computed } from 'vue'
import { Check, X, Frame } from 'lucide-vue-next'
import type { ContainerBorderConfig, DataVElementConfig } from '@/types/schema'
import { PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import { clampNumber } from '@/utils/unit'
import { isLightHexColor } from '@/utils/color'
import { useThemeMode } from '@/composables/useThemeMode'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import type { BorderBoxConfigEditorProps } from './types'

const props = withDefaults(defineProps<BorderBoxConfigEditorProps>(), {
  title: '炫光边框配置',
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
    name: '科技四角边框 1',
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
    name: '双线圆点边框 2',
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
    variant: 'border-box-8',
    name: '流光扫描边框 8',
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
    variant: 'border-box-11',
    name: '顶部标题边框 11',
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
    name: '柔和圆角发光框 12',
    config: {
      datavType: 'border',
      variant: 'border-box-12',
      primaryColor: '#2e6099',
      secondaryColor: '#7ce7fd',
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
    // Clicking the already-selected border cancels it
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
</script>

<template>
  <div class="space-y-3">
    <!-- Header with active status & Cancel button -->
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
        title="取消当前边框"
        @click="clearBorder"
      >
        <X class="h-3 w-3" />
        <span>取消边框</span>
      </Button>
      <span v-else class="text-xs text-muted-foreground">点击缩略图启用 (再次点击取消)</span>
    </div>

    <!-- 2-Column 80px-Height Thumbnail Grid -->
    <div class="grid grid-cols-2 gap-2">
      <button
        v-for="preset in BORDER_PRESETS"
        :key="preset.variant"
        type="button"
        class="group relative flex flex-col overflow-hidden rounded-md border text-left transition-all cursor-pointer"
        :class="
          activeVariant === preset.variant
            ? 'border-[#22C55E] ring-1 ring-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.2)]'
            : 'border-border hover:border-[#22C55E]/60'
        "
        :title="activeVariant === preset.variant ? `点击取消「${preset.name}」` : `选择「${preset.name}」`"
        @click="handleTogglePreset(preset)"
      >
        <!-- 80px Height Thumbnail Preview Box -->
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

    <!-- Active Border Detailed Settings: Top/Right/Bottom/Left Padding & Border Properties -->
    <div
      v-if="props.modelValue && activeVariant"
      class="space-y-2.5 rounded-md border border-border/80 bg-card/50 p-2.5"
    >
      <!-- Top / Bottom / Left / Right Inner Padding -->
      <div class="space-y-1.5">
        <label class="block text-sm font-medium inspector-label">边框内间距 (上 / 下 / 左 / 右)</label>
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">上内间距</label>
            <UnitInput
              :model-value="props.modelValue.paddingTop ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('paddingTop', clampNumber($event, 0, 300, 0))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">下内间距</label>
            <UnitInput
              :model-value="props.modelValue.paddingBottom ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('paddingBottom', clampNumber($event, 0, 300, 0))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">左内间距</label>
            <UnitInput
              :model-value="props.modelValue.paddingLeft ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('paddingLeft', clampNumber($event, 0, 300, 0))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">右内间距</label>
            <UnitInput
              :model-value="props.modelValue.paddingRight ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('paddingRight', clampNumber($event, 0, 300, 0))"
            />
          </div>
        </div>
      </div>

      <!-- Border Colors -->
      <div class="space-y-1.5 pt-1 border-t border-border/60">
        <label class="block text-sm font-medium inspector-label">边框主色调 (primaryColor)</label>
        <ColorPicker
          :model-value="props.modelValue.primaryColor"
          @update:model-value="updateField('primaryColor', $event)"
        />
      </div>

      <div class="space-y-1.5">
        <label class="block text-sm font-medium inspector-label">边框副色调 / 流光色 (secondaryColor)</label>
        <ColorPicker
          :model-value="props.modelValue.secondaryColor"
          @update:model-value="updateField('secondaryColor', $event)"
        />
      </div>

      <div class="space-y-1.5">
        <label class="block text-sm font-medium inspector-label">边框内部填充底色 (backgroundColor)</label>
        <ColorPicker
          :model-value="props.modelValue.backgroundColor"
          @update:model-value="updateField('backgroundColor', $event)"
        />
      </div>

      <!-- Border-Box-11 Title Settings -->
      <div
        v-if="activeVariant === 'border-box-11'"
        class="space-y-2 border-t border-border/60 pt-2"
      >
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">顶部标题文字</label>
          <Input
            :model-value="props.modelValue.title || ''"
            placeholder="输入边框顶部标题..."
            @update:model-value="updateField('title', String($event))"
          />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">标题字号 (px)</label>
            <Input
              type="number"
              min="10"
              max="36"
              :model-value="props.modelValue.fontSize ?? 15"
              @update:model-value="updateField('fontSize', clampNumber($event, 10, 36, 15))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">标题牌宽度 (px)</label>
            <Input
              type="number"
              min="60"
              max="600"
              :model-value="props.modelValue.titleWidth ?? 200"
              @update:model-value="updateField('titleWidth', clampNumber($event, 60, 600, 200))"
            />
          </div>
        </div>
        <div class="space-y-1">
          <label class="block text-sm font-medium inspector-label">标题文字颜色</label>
          <ColorPicker
            :model-value="props.modelValue.textColor || '#f8fafc'"
            @update:model-value="updateField('textColor', $event)"
          />
        </div>
      </div>

      <!-- Border Animation Duration & Reverse (border-box-1 / border-box-8) -->
      <div
        v-if="activeVariant === 'border-box-1' || activeVariant === 'border-box-8'"
        class="grid grid-cols-2 gap-2 border-t border-border/60 pt-2 items-center"
      >
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">动效周期 (秒)</label>
          <Input
            type="number"
            step="0.5"
            min="0.5"
            :model-value="props.modelValue.duration ?? 3"
            @update:model-value="updateField('duration', Math.max(0.5, Number($event) || 3))"
          />
        </div>
        <div
          v-if="activeVariant === 'border-box-8'"
          class="flex items-center justify-between pt-5"
        >
          <span class="text-sm font-medium inspector-label">反向扫描</span>
          <Switch
            :model-value="Boolean(props.modelValue.reverse)"
            @update:model-value="updateField('reverse', $event)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
