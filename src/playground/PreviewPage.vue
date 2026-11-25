<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStorage } from '@vueuse/core'
import { ArrowLeft, Upload, FileJson } from 'lucide-vue-next'
import { ChartDeskEngine } from '@/core/engine/ChartDeskEngine'
import ChartRenderer from '@/components/renderer/ChartRenderer.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'

const router = useRouter()
const cachedSchemaJson = useStorage<string>('chart-desk-active-schema', '')
const autoFit = ref(true)

const activeSchema = computed(() => {
  if (cachedSchemaJson.value) {
    try {
      return JSON.parse(cachedSchemaJson.value)
    } catch {
      // fallback
    }
  }
  const fallbackEngine = new ChartDeskEngine()
  const schema = fallbackEngine.exportJSON()
  fallbackEngine.dispose()
  return schema
})

function handleFileUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    cachedSchemaJson.value = String(reader.result || '')
    input.value = ''
  }
  reader.readAsText(file)
}
</script>

<template>
  <div class="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
    <header class="flex h-11 shrink-0 items-center justify-between border-b border-border bg-card px-4 text-xs">
      <div class="flex items-center gap-2.5">
        <Button variant="outline" size="sm" @click="router.push('/editor')">
          <ArrowLeft class="h-3.5 w-3.5" />
          <span>返回编辑器 (/editor)</span>
        </Button>
        <Badge variant="default">预览组件 &lt;ChartRenderer /&gt;</Badge>
        <span class="font-medium text-muted-foreground">
          {{ activeSchema.canvas?.name }} ({{ activeSchema.canvas?.width }} × {{ activeSchema.canvas?.height }})
        </span>
      </div>

      <div class="flex items-center gap-2">
        <label class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-2.5 py-1 text-xs font-medium shadow-sm hover:bg-accent">
          <Upload class="h-3.5 w-3.5" />
          <span>加载外部 JSON 描述文件渲染</span>
          <input type="file" accept=".json,application/json" class="sr-only" @change="handleFileUpload" />
        </label>
        <Button variant="secondary" size="sm" @click="autoFit = !autoFit">
          <FileJson class="h-3.5 w-3.5" />
          <span>{{ autoFit ? '自适应缩放: 开启' : '原始尺寸 1:1' }}</span>
        </Button>
      </div>
    </header>

    <div class="flex-1 overflow-hidden">
      <ChartRenderer :schema="activeSchema" :auto-fit="autoFit" />
    </div>
  </div>
</template>
