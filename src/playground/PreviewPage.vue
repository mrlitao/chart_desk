<script setup lang="ts">
import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import {
  ChartRenderer,
  ChartDeskEngine,
  SchemaSerializer,
  parseRelaxedObject,
  useThemeMode,
  type ChartDeskSchema
} from '@/index'

useThemeMode()

const cachedSchemaJson = useStorage<string>('chart-desk-active-schema', '')
let fallbackSchemaCache: ChartDeskSchema | null = null

function getFallbackDemoSchema(): ChartDeskSchema {
  if (!fallbackSchemaCache) {
    const fallbackEngine = new ChartDeskEngine()
    fallbackSchemaCache = fallbackEngine.exportJSON()
    fallbackEngine.dispose()
  }
  return fallbackSchemaCache
}

const activeSchema = computed<ChartDeskSchema>(() => {
  if (cachedSchemaJson.value) {
    try {
      const parsed = parseRelaxedObject<ChartDeskSchema>(cachedSchemaJson.value)
      if (
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        parsed.version === SchemaSerializer.CURRENT_VERSION &&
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
  return getFallbackDemoSchema()
})
</script>

<template>
  <div class="h-screen w-screen overflow-hidden bg-background text-foreground">
    <ChartRenderer :schema="activeSchema" :auto-fit="true" />
  </div>
</template>
