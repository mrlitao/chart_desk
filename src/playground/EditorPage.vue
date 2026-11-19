<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useStorage } from '@vueuse/core'
import type { ChartDeskSchema, ChartDeskSavePayload } from '@/core/types/schema'
import ChartEditor from '@/components/editor/ChartEditor.vue'

const router = useRouter()
const cachedSchemaJson = useStorage<string>('chart-desk-active-schema', '')

const initialSchema = (() => {
  if (!cachedSchemaJson.value) return undefined
  try {
    return JSON.parse(cachedSchemaJson.value) as ChartDeskSchema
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
  router.push('/preview')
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
