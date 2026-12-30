<script setup lang="ts">
import { ref, watch } from 'vue'
import { Upload, Film } from 'lucide-vue-next'
import type { ElementStyle } from '@/core/types/schema'
import { BG_SIZE_OPTIONS, PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import { VISUAL_ELEMENT_LAYOUT_OPTIONS } from '@/libs/visualOptions'
import { clampNumber } from '@/utils/unit'
import { clampFloatValue, parseFloatInput } from '@/utils/numericInput'
import { readImageFileAsDataUrl, readVideoFileAsUrl } from '@/utils/file'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import BorderBoxConfigEditor from './BorderBoxConfigEditor.vue'
import type { ElementStyleEditorProps } from './types'

const props = defineProps<ElementStyleEditorProps>()
const emit = defineEmits<{
  (e: 'change'): void
}>()

function updateStyle<K extends keyof ElementStyle>(key: K, value: ElementStyle[K]) {
  props.modelValue[key] = value
  emit('change')
}

const bgMediaMode = ref<'image' | 'video'>(
  props.modelValue.backgroundVideo ? 'video' : 'image'
)

watch(
  () => props.modelValue,
  (style) => {
    bgMediaMode.value = style.backgroundVideo ? 'video' : 'image'
  }
)

function handleBgUpload(event: Event) {
  readImageFileAsDataUrl(event, (dataUrl) => {
    updateStyle('backgroundImage', dataUrl)
  })
}

function handleBgVideoUpload(event: Event) {
  readVideoFileAsUrl(event, (url) => {
    props.modelValue.backgroundVideo = url
    if (!props.modelValue.backgroundVideoFit) {
      props.modelValue.backgroundVideoFit = 'cover'
    }
    if (props.modelValue.backgroundVideoOpacity === undefined) {
      props.modelValue.backgroundVideoOpacity = 1
    }
    emit('change')
  })
}

function handleBgVideoOpacityInput(raw: string | number) {
  if (raw === '') return
  const res = parseFloatInput(raw, 0, 1)
  if (!Number.isFinite(Number(raw))) return
  if (res.valid) updateStyle('backgroundVideoOpacity', res.value)
}

function normalizeBgVideoOpacity(event?: Event | string | number) {
  const rawVal =
    event && typeof event === 'object' && 'target' in event && event.target instanceof HTMLInputElement
      ? event.target.value
      : props.modelValue.backgroundVideoOpacity
  const next = clampFloatValue(rawVal === '' ? 1 : rawVal, 0, 1, 1, event)
  if (props.modelValue.backgroundVideoOpacity !== next) {
    updateStyle('backgroundVideoOpacity', next)
  }
}

function handleOpacityInput(raw: string | number) {
  if (raw === '') return
  const res = parseFloatInput(raw, 0, 1)
  if (!Number.isFinite(Number(raw))) return
  if (res.valid) updateStyle('opacity', res.value)
}

function normalizeOpacity(event?: Event | string | number) {
  const rawVal =
    event && typeof event === 'object' && 'target' in event && event.target instanceof HTMLInputElement
      ? event.target.value
      : props.modelValue.opacity
  const next = clampFloatValue(rawVal === '' ? 1 : rawVal, 0, 1, 1, event)
  if (props.modelValue.opacity !== next) {
    updateStyle('opacity', next)
  }
}
</script>

<template>
  <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
    <div class="font-semibold">容器布局与背景外观</div>

    <!-- Visual 4-Way Container Layout Diagram Picker -->
    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">内容排布</label>
      <SegmentedControl
        :model-value="props.modelValue.layoutMode"
        :options="VISUAL_ELEMENT_LAYOUT_OPTIONS"
        @update:model-value="updateStyle('layoutMode', $event as ElementStyle['layoutMode'])"
      />
    </div>

    <!-- Compact Visual Row: Background Color + Border Color + Opacity -->
    <div class="grid grid-cols-3 gap-2">
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">背景色</label>
        <ColorPicker
          :model-value="props.modelValue.backgroundColor"
          @update:model-value="updateStyle('backgroundColor', $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">线框色</label>
        <ColorPicker
          :model-value="props.modelValue.borderColor"
          @update:model-value="updateStyle('borderColor', $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">透明度</label>
        <Input
          type="number"
          step="0.05"
          min="0"
          max="1"
          :model-value="props.modelValue.opacity ?? 1"
          @update:model-value="handleOpacityInput"
          @change="normalizeOpacity"
          @blur="normalizeOpacity"
        />
      </div>
    </div>

    <!-- Compact Visual Row: Padding + Radius + Border Width -->
    <div class="grid grid-cols-3 gap-2">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">内边距</label>
        <UnitInput
          :model-value="props.modelValue.padding"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          :max="200"
          @update:model-value="updateStyle('padding', clampNumber($event, 0, 200, 0))"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">圆角</label>
        <UnitInput
          :model-value="props.modelValue.borderRadius"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          :max="200"
          @update:model-value="updateStyle('borderRadius', clampNumber($event, 0, 200, 0))"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">线宽</label>
        <UnitInput
          :model-value="props.modelValue.borderWidth"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          :max="50"
          @update:model-value="updateStyle('borderWidth', clampNumber($event, 0, 50, 0))"
        />
      </div>
    </div>

    <!-- Background Media: Image OR Video URL + Upload -->
    <div class="space-y-2 border-t border-border/60 pt-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <label class="text-sm font-medium inspector-label">背景媒体</label>
          <SegmentedControl
            :block="false"
            size="xs"
            :model-value="bgMediaMode"
            :options="[
              { value: 'image', label: '图片' },
              { value: 'video', label: '视频' }
            ]"
            @update:model-value="bgMediaMode = $event as 'image' | 'video'"
          />
        </div>
        <label
          v-if="bgMediaMode === 'image'"
          class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
        >
          <Upload class="h-3.5 w-3.5" />
          <span>上传图片</span>
          <input type="file" accept="image/*" class="sr-only" @change="handleBgUpload" />
        </label>
        <label
          v-else
          class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
        >
          <Film class="h-3.5 w-3.5" />
          <span>上传视频</span>
          <input type="file" accept="video/mp4,video/webm,video/ogg,video/*" class="sr-only" @change="handleBgVideoUpload" />
        </label>
      </div>

      <div v-if="bgMediaMode === 'image'" class="flex items-center gap-1.5">
        <Input
          class="flex-1"
          :model-value="props.modelValue.backgroundImage"
          placeholder="图片 URL..."
          @update:model-value="updateStyle('backgroundImage', String($event))"
        />
        <div v-if="props.modelValue.backgroundImage" class="w-28 shrink-0">
          <Select
            :model-value="props.modelValue.backgroundSize"
            :options="BG_SIZE_OPTIONS"
            @update:model-value="updateStyle('backgroundSize', $event as ElementStyle['backgroundSize'])"
          />
        </div>
      </div>

      <div v-else class="space-y-2">
        <div class="flex items-center gap-1.5">
          <Input
            class="flex-1"
            :model-value="props.modelValue.backgroundVideo || ''"
            placeholder="背景视频 URL (MP4/WebM) 或点击上传..."
            @update:model-value="updateStyle('backgroundVideo', String($event))"
          />
          <Button
            v-if="props.modelValue.backgroundVideo"
            variant="outline"
            size="xs"
            @click="updateStyle('backgroundVideo', '')"
          >
            清除
          </Button>
        </div>
        <div v-if="props.modelValue.backgroundVideo" class="grid grid-cols-3 gap-2 items-end">
          <div class="col-span-2 space-y-1">
            <label class="text-xs font-medium text-muted-foreground">填充模式</label>
            <SegmentedControl
              size="xs"
              :model-value="props.modelValue.backgroundVideoFit || 'cover'"
              :options="[
                { value: 'cover', label: '裁切铺满' },
                { value: 'contain', label: '等比' },
                { value: 'fill', label: '拉伸' }
              ]"
              @update:model-value="updateStyle('backgroundVideoFit', $event as ElementStyle['backgroundVideoFit'])"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-muted-foreground">透明度</label>
            <Input
              type="number"
              step="0.05"
              min="0"
              max="1"
              class="h-7 text-xs"
              :model-value="props.modelValue.backgroundVideoOpacity ?? 1"
              @update:model-value="handleBgVideoOpacityInput"
              @change="normalizeBgVideoOpacity"
              @blur="normalizeBgVideoOpacity"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Element Border Configurator at the bottom of 容器布局与背景外观 -->
    <div class="border-t border-border pt-3">
      <BorderBoxConfigEditor
        :model-value="props.modelValue.borderConfig"
        title="组件边框配置"
        :default-padding="props.modelValue.padding ?? 16"
        @update:model-value="updateStyle('borderConfig', $event)"
      />
    </div>
  </div>
</template>
