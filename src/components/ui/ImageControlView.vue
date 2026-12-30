<script setup lang="ts">
import { Image as ImageIcon } from 'lucide-vue-next'
import type { ImageElementConfig } from '@/types/schema'

const props = withDefaults(
  defineProps<{
    config: ImageElementConfig
    interactive?: boolean
  }>(),
  {
    interactive: false
  }
)
</script>

<template>
  <div class="relative flex h-full w-full items-center justify-center overflow-hidden">
    <img
      v-if="props.config.src"
      :src="props.config.src"
      :alt="props.config.alt || '展示图片'"
      draggable="false"
      class="h-full w-full select-none"
      :style="{ objectFit: props.config.fit || 'cover' }"
    />
    <div
      v-else
      class="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground/80 select-none px-4 text-center"
    >
      <ImageIcon class="h-8 w-8 opacity-60" />
      <span class="text-xs">请在右侧上传本地图片或输入图片 URL</span>
    </div>
  </div>
</template>
