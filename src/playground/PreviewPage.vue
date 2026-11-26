<script setup lang="ts">
import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import { ChartDeskEngine } from '@/core/engine/ChartDeskEngine'
import ChartRenderer from '@/components/renderer/ChartRenderer.vue'

const cachedSchemaJson = useStorage<string>('chart-desk-active-schema', '')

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
</script>

<template>
  <div class="h-screen w-screen overflow-hidden bg-background text-foreground">
    <ChartRenderer :schema="activeSchema" :auto-fit="true" />
  </div>
</template>
