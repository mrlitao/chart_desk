<script setup lang="ts">
import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import {
  ChartRenderer,
  ChartDeskEngine,
  parseRelaxedObject,
  type ChartDeskSchema
} from '@/index'

const cachedSchemaJson = useStorage<string>('chart-desk-active-schema', '')

const activeSchema = computed<ChartDeskSchema>(() => {
  if (cachedSchemaJson.value) {
    try {
      const parsed = parseRelaxedObject<ChartDeskSchema>(cachedSchemaJson.value)
      if (
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        parsed.canvas &&
        typeof parsed.canvas === 'object' &&
        !Array.isArray(parsed.canvas)
      ) {
        return parsed
      }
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
