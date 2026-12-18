<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useStorage } from '@vueuse/core'
import {
  ChartEditor,
  SchemaSerializer,
  parseRelaxedObject,
  type ChartDeskSchema,
  type ChartDeskSavePayload
} from '@/index'

const router = useRouter()
const cachedSchemaJson = useStorage<string>('chart-desk-active-schema', '')

const initialSchema = (() => {
  if (!cachedSchemaJson.value) return undefined
  try {
    const parsed = parseRelaxedObject<ChartDeskSchema>(cachedSchemaJson.value)
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      parsed.version !== SchemaSerializer.CURRENT_VERSION ||
      !parsed.canvas ||
      typeof parsed.canvas !== 'object' ||
      Array.isArray(parsed.canvas)
    ) {
      cachedSchemaJson.value = ''
      return undefined
    }
    return parsed
  } catch {
    cachedSchemaJson.value = ''
    return undefined
  }
})()

function persistSchema(schema: ChartDeskSchema) {
  try {
    cachedSchemaJson.value = JSON.stringify(schema)
  } catch (err) {
    console.warn('[ChartDesk] Failed to cache schema in localStorage:', err)
  }
}

function handleSchemaChange(schema: ChartDeskSchema) {
  persistSchema(schema)
}

function handleSave(payload: ChartDeskSavePayload) {
  persistSchema(payload.schema)
  console.info('[ChartDesk] save', payload.schema, payload.thumbnail.length, payload.thumbnailBlob)
}

function handleOpenRoutePreview(schema: ChartDeskSchema) {
  persistSchema(schema)
  const routeUrl = router.resolve('/preview').href
  window.open(routeUrl, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <ChartEditor
    :initial-schema="initialSchema"
    :show-route-preview-button="true"
    @change="handleSchemaChange"
    @save="handleSave"
    @open-route-preview="handleOpenRoutePreview"
  />
</template>
