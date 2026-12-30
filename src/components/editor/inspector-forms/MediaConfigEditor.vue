<script setup lang="ts">
import { ref } from 'vue'
import { Upload, Image as ImageIcon, Film } from 'lucide-vue-next'
import type { MediaObjectFit, VideoElementConfig } from '@/types/schema'
import { ImageElement } from '@/core/elements/ImageElement'
import { VideoElement } from '@/core/elements/VideoElement'
import { readImageFileAsDataUrl, readVideoFileAsUrl } from '@/utils/file'
import { clampFloatValue, parseFloatInput } from '@/utils/numericInput'
import Input from '@/components/ui/Input.vue'
import Switch from '@/components/ui/Switch.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'

const props = defineProps<{
  element: ImageElement | VideoElement
}>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

const uploadHint = ref('')

function handleImageUpload(event: Event) {
  if (!(props.element instanceof ImageElement)) return
  readImageFileAsDataUrl(event, (dataUrl) => {
    if (props.element instanceof ImageElement) {
      props.element.imageConfig.src = dataUrl
      uploadHint.value = '已加载本地图片'
      emit('change')
    }
  })
}

function handleVideoUpload(event: Event) {
  if (!(props.element instanceof VideoElement)) return
  readVideoFileAsUrl(event, (url, meta) => {
    if (props.element instanceof VideoElement) {
      props.element.videoConfig.src = url
      uploadHint.value = meta.isObjectUrl
        ? `已加载本地视频「${meta.name}」（大文件使用临时 Object URL，导出 JSON 建议改用公网地址）`
        : `已内联本地视频「${meta.name}」`
      emit('change')
    }
  })
}

function handlePosterUpload(event: Event) {
  if (!(props.element instanceof VideoElement)) return
  readImageFileAsDataUrl(event, (dataUrl) => {
    if (props.element instanceof VideoElement) {
      props.element.videoConfig.poster = dataUrl
      emit('change')
    }
  })
}

function handleRateInput(raw: string | number) {
  if (!(props.element instanceof VideoElement) || raw === '') return
  const res = parseFloatInput(raw, 0.25, 4)
  if (!Number.isFinite(Number(raw))) return
  props.element.videoConfig.playbackRate = res.value
  if (res.valid) emit('change')
}

function normalizeRate(event?: Event | string | number) {
  if (!(props.element instanceof VideoElement)) return
  const next = clampFloatValue(props.element.videoConfig.playbackRate, 0.25, 4, 1, event)
  if (props.element.videoConfig.playbackRate !== next) {
    props.element.videoConfig.playbackRate = next
    emit('change')
  }
}
</script>

<template>
  <!-- Image Element Config -->
  <div
    v-if="props.element instanceof ImageElement"
    class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-1.5 font-semibold">
        <ImageIcon class="h-4 w-4 text-[#22C55E]" />
        <span>图片展示配置</span>
      </div>
      <label class="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-emerald-700 dark:text-[#22C55E] hover:underline">
        <Upload class="h-3.5 w-3.5" />
        <span>上传本地图片</span>
        <input type="file" accept="image/*" class="sr-only" @change="handleImageUpload" />
      </label>
    </div>

    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">图片地址 (URL / Base64)</label>
      <Input
        :model-value="props.element.imageConfig.src"
        placeholder="https://example.com/banner.png 或点击右上角上传"
        @update:model-value="props.element.imageConfig.src = String($event); emit('change')"
      />
    </div>

    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">缩放填充模式 (object-fit)</label>
      <SegmentedControl
        :model-value="props.element.imageConfig.fit"
        :options="[
          { value: 'cover', label: '裁切铺满' },
          { value: 'contain', label: '完整等比' },
          { value: 'fill', label: '拉伸填满' },
          { value: 'none', label: '原尺寸' }
        ]"
        @update:model-value="props.element.imageConfig.fit = $event as MediaObjectFit; emit('change')"
      />
    </div>

    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">图片描述 (alt)</label>
      <Input
        :model-value="props.element.imageConfig.alt || ''"
        placeholder="图片替代说明"
        @update:model-value="props.element.imageConfig.alt = String($event); emit('change')"
      />
    </div>

    <p v-if="uploadHint" class="text-xs text-muted-foreground">{{ uploadHint }}</p>
  </div>

  <!-- Video Element Config -->
  <div
    v-else-if="props.element instanceof VideoElement"
    class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-1.5 font-semibold">
        <Film class="h-4 w-4 text-sky-500" />
        <span>视频播放配置</span>
      </div>
      <label class="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-emerald-700 dark:text-[#22C55E] hover:underline">
        <Upload class="h-3.5 w-3.5" />
        <span>上传本地视频</span>
        <input type="file" accept="video/mp4,video/webm,video/ogg,video/*" class="sr-only" @change="handleVideoUpload" />
      </label>
    </div>

    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">视频地址 (MP4 / WebM)</label>
      <Input
        :model-value="props.element.videoConfig.src"
        placeholder="https://example.com/bg.mp4 或点击右上角上传"
        @update:model-value="props.element.videoConfig.src = String($event); emit('change')"
      />
    </div>

    <div class="space-y-1">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">封面图 (poster，可选)</label>
        <label class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline">
          <Upload class="h-3 w-3" />
          <span>上传封面</span>
          <input type="file" accept="image/*" class="sr-only" @change="handlePosterUpload" />
        </label>
      </div>
      <Input
        :model-value="props.element.videoConfig.poster || ''"
        placeholder="https://..."
        @update:model-value="props.element.videoConfig.poster = String($event); emit('change')"
      />
    </div>

    <div class="grid grid-cols-3 gap-2 items-end">
      <div class="col-span-2 space-y-1">
        <label class="text-sm font-medium inspector-label">填充模式</label>
        <SegmentedControl
          :model-value="props.element.videoConfig.fit"
          :options="[
            { value: 'cover', label: '裁切铺满' },
            { value: 'contain', label: '完整等比' },
            { value: 'fill', label: '拉伸' }
          ]"
          @update:model-value="props.element.videoConfig.fit = $event as VideoElementConfig['fit']; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">倍速</label>
        <Input
          type="number"
          step="0.25"
          min="0.25"
          max="4"
          :model-value="props.element.videoConfig.playbackRate ?? 1"
          @update:model-value="handleRateInput"
          @change="normalizeRate"
          @blur="normalizeRate"
        />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2.5 pt-1 border-t border-border/70">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">自动播放</label>
        <Switch
          :model-value="props.element.videoConfig.autoplay"
          @update:model-value="props.element.videoConfig.autoplay = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">循环播放</label>
        <Switch
          :model-value="props.element.videoConfig.loop"
          @update:model-value="props.element.videoConfig.loop = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">静音播放</label>
        <Switch
          :model-value="props.element.videoConfig.muted"
          @update:model-value="props.element.videoConfig.muted = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">显示控制条</label>
        <Switch
          :model-value="props.element.videoConfig.controls"
          @update:model-value="props.element.videoConfig.controls = $event; emit('change')"
        />
      </div>
    </div>

    <p v-if="uploadHint" class="text-xs text-muted-foreground leading-relaxed">{{ uploadHint }}</p>
  </div>
</template>
