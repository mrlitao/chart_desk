<script setup lang="ts">
import { ref, watch } from 'vue'
import { Film } from 'lucide-vue-next'
import type { VideoElementConfig } from '@/types/schema'

const props = withDefaults(
  defineProps<{
    config: VideoElementConfig
    interactive?: boolean
  }>(),
  {
    interactive: false
  }
)

const videoRef = ref<HTMLVideoElement | null>(null)

function syncPlaybackRate() {
  if (!videoRef.value) return
  const rate = props.config.playbackRate
  if (typeof rate === 'number' && Number.isFinite(rate) && rate >= 0.25 && rate <= 4) {
    videoRef.value.playbackRate = rate
  }
}

watch(() => props.config.playbackRate, syncPlaybackRate)
</script>

<template>
  <div class="relative flex h-full w-full items-center justify-center overflow-hidden">
    <video
      v-if="props.config.src"
      ref="videoRef"
      :src="props.config.src"
      :poster="props.config.poster || undefined"
      :autoplay="props.config.autoplay"
      :loop="props.config.loop"
      :muted="props.config.muted"
      :controls="props.interactive && props.config.controls"
      playsinline
      class="h-full w-full"
      :class="props.interactive ? '' : 'pointer-events-none select-none'"
      :style="{ objectFit: props.config.fit || 'cover' }"
      @loadedmetadata="syncPlaybackRate"
    />
    <div
      v-else
      class="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground/80 select-none px-4 text-center"
    >
      <Film class="h-8 w-8 opacity-60" />
      <span class="text-xs">请在右侧上传本地视频或输入视频 URL</span>
    </div>
  </div>
</template>
