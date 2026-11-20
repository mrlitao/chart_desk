<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useElementSize } from '@vueuse/core'
import type { ChartDeskSchema } from '@/core/types/schema'
import { CanvasModel } from '@/core/engine/CanvasModel'
import { SchemaSerializer } from '@/core/engine/SchemaSerializer'
import { DataSourceManager } from '@/core/datasource/DataSourceManager'
import ElementNodeView from './ElementNodeView.vue'

export interface ChartRendererProps {
  /** ChartDeskSchema object or serialized JSON string */
  schema: ChartDeskSchema | string
  /** Automatically scale canvas to fit parent container width/height */
  autoFit?: boolean
}

const props = withDefaults(defineProps<ChartRendererProps>(), {
  autoFit: true
})

const wrapperRef = ref<HTMLElement | null>(null)
const { width: containerW, height: containerH } = useElementSize(wrapperRef)

const serializer = new SchemaSerializer()
const dataSources = new DataSourceManager()
const canvasModel = ref<CanvasModel>(new CanvasModel())

function loadFromSchema(raw: ChartDeskSchema | string) {
  if (!raw) return
  try {
    const model = serializer.deserialize(raw)
    canvasModel.value = model
    dataSources.syncGlobalSources(model.globalDataSources)
    dataSources.connectEnabledGlobalSources()
  } catch (err) {
    console.error('[ChartDesk] Failed to deserialize schema in ChartRenderer:', err)
  }
}

watch(
  () => props.schema,
  (next) => {
    loadFromSchema(next)
  },
  { immediate: true, deep: true }
)

const isPixelCanvas = computed(() => {
  const c = canvasModel.value
  return (!c.widthUnit || c.widthUnit === 'px') && (!c.heightUnit || c.heightUnit === 'px')
})

const fitScale = computed(() => {
  if (!props.autoFit || !isPixelCanvas.value) return 1
  const cw = canvasModel.value.width || 1280
  const ch = canvasModel.value.height || 760
  if (!containerW.value || !containerH.value) return 1
  const pad = 24
  const scaleX = Math.max(0.2, (containerW.value - pad) / cw)
  const scaleY = Math.max(0.2, (containerH.value - pad) / ch)
  return Math.min(scaleX, scaleY, 1.25)
})

const stageStyle = computed(() => {
  const c = canvasModel.value
  return {
    width: `${c.width}${c.widthUnit || 'px'}`,
    height: `${c.height}${c.heightUnit || 'px'}`,
    transform: `scale(${fitScale.value})`,
    transformOrigin: 'top left',
    backgroundColor: c.backgroundColor || '#09090b',
    backgroundImage: c.backgroundImage ? `url(${c.backgroundImage})` : undefined,
    backgroundSize: c.backgroundSize || 'cover',
    backgroundPosition: 'center'
  }
})

onMounted(() => {
  dataSources.syncGlobalSources(canvasModel.value.globalDataSources)
  dataSources.connectEnabledGlobalSources()
})

onBeforeUnmount(() => {
  dataSources.disposeAll()
})

defineExpose({
  getCanvasModel: () => canvasModel.value,
  getDataSourceManager: () => dataSources
})
</script>

<template>
  <div
    ref="wrapperRef"
    class="relative flex h-full w-full items-center justify-center overflow-auto bg-background p-3"
  >
    <div
      class="relative shrink-0"
      :style="
        isPixelCanvas
          ? {
              width: `${canvasModel.width * fitScale}px`,
              height: `${canvasModel.height * fitScale}px`
            }
          : {
              width: `${canvasModel.width}${canvasModel.widthUnit || 'px'}`,
              height: `${canvasModel.height}${canvasModel.heightUnit || 'px'}`
            }
      "
    >
      <div
        class="relative overflow-hidden rounded-md shadow-2xl ring-1 ring-border"
        :style="stageStyle"
      >
        <template v-for="el in canvasModel.elements" :key="el.id">
          <div
            v-if="el.frame.visible"
            class="absolute"
            :style="{
              left: `${el.frame.x}px`,
              top: `${el.frame.y}px`,
              width: `${el.frame.width}${el.frame.widthUnit || 'px'}`,
              height: `${el.frame.height}${el.frame.heightUnit || 'px'}`,
              zIndex: el.frame.zIndex,
              transform: el.frame.rotation ? `rotate(${el.frame.rotation}deg)` : undefined
            }"
          >
            <ElementNodeView
              :element="el"
              :global-option="canvasModel.globalOption"
              :global-font-family="canvasModel.fontFamily"
              :data-sources="dataSources"
              :interactive="true"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
