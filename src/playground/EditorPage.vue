<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useStorage } from '@vueuse/core'
import type { ChartDeskSchema, ChartDeskSavePayload } from '@/core/types/schema'
import { SchemaSerializer } from '@/core/engine/SchemaSerializer'
import { parseRelaxedObject } from '@/utils/jsObjectCodec'
import ChartEditor from '@/components/editor/ChartEditor.vue'

const router = useRouter()
const cachedSchemaJson = useStorage<string>('chart-desk-active-schema', '')

const initialSchema = (() => {
  if (!cachedSchemaJson.value) return undefined
  try {
    const parsed = parseRelaxedObject<ChartDeskSchema>(cachedSchemaJson.value)
    if (parsed?.version !== SchemaSerializer.CURRENT_VERSION) {
      cachedSchemaJson.value = ''
      return undefined
    }
    return parsed
  } catch {
    return undefined
  }
})()

function handleSchemaChange(schema: ChartDeskSchema) {
  cachedSchemaJson.value = JSON.stringify(schema)
}

function handleSave(payload: ChartDeskSavePayload) {
  cachedSchemaJson.value = JSON.stringify(payload.schema)
  console.info('[ChartDesk] save', payload.schema, payload.thumbnail.length, payload.thumbnailBlob)
}

function handleOpenRoutePreview(schema: ChartDeskSchema) {
  cachedSchemaJson.value = JSON.stringify(schema)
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
