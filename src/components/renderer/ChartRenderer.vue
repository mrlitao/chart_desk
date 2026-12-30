<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useElementSize } from '@vueuse/core'
import type { ChartDeskSchema } from '@/types/schema'
import { toBorderDataVConfig } from '@/core/elements/DataVElement'
import { CanvasModel, type AnyElementInstance } from '@/core/engine/CanvasModel'
import { SchemaSerializer } from '@/core/engine/SchemaSerializer'
import { DataSourceManager } from '@/core/datasource/DataSourceManager'
import { buildGlobalVariableMap } from '@/core/engine/GlobalVariableRuntime'
import ElementNodeView from './ElementNodeView.vue'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import FullscreenLoading from '@/components/ui/FullscreenLoading.vue'
import type { ChartRendererProps } from './types'

const props = withDefaults(defineProps<ChartRendererProps>(), {
  autoFit: true
})

const wrapperRef = ref<HTMLElement | null>(null)
const { width: containerW, height: containerH } = useElementSize(wrapperRef)

const serializer = new SchemaSerializer()
const dataSources = new DataSourceManager()
const canvasModel = ref<CanvasModel>(new CanvasModel())
const schemaVersion = ref(0)

function loadFromSchema(raw: ChartDeskSchema | string) {
  if (!raw) return
  try {
    const model = serializer.deserialize(raw)
    for (const el of model.elements) {
      model.syncElementBoundVariable(el)
    }
    dataSources.disposeAll()
    canvasModel.value = model
    schemaVersion.value += 1
    dataSources.setVariableResolver(() =>
      buildGlobalVariableMap(canvasModel.value.globalVariables)
    )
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
    backgroundImage: c.backgroundImage ? `url(${JSON.stringify(c.backgroundImage)})` : undefined,
    backgroundSize: c.backgroundSize || 'cover',
    backgroundPosition: 'center'
  }
})

const canvasBorderDatavConfig = computed(() =>
  toBorderDataVConfig(canvasModel.value.borderConfig)
)

const canvasBorderPaddingStyle = computed(() => {
  const bc = canvasModel.value.borderConfig
  if (!bc || !bc.variant) return {}
  return {
    paddingTop: `${bc.paddingTop ?? 0}px`,
    paddingRight: `${bc.paddingRight ?? 0}px`,
    paddingBottom: `${bc.paddingBottom ?? 0}px`,
    paddingLeft: `${bc.paddingLeft ?? 0}px`
  }
})

function handlePreviewControlChange(el: AnyElementInstance) {
  const varName = canvasModel.value.syncElementBoundVariable(el)
  if (varName) {
    dataSources.notifyVariableChanged(varName)
  }
}

function handleRuntimeSetVariable(name: string, value: unknown) {
  if (canvasModel.value.setGlobalVariableValueByName(name, value)) {
    dataSources.notifyVariableChanged(name)
  }
}

onBeforeUnmount(() => {
  dataSources.disposeAll()
})

defineExpose({
  getCanvasModel: (): CanvasModel | null => canvasModel.value as CanvasModel | null,
  getDataSourceManager: (): DataSourceManager => dataSources
})
</script>

<template>
  <div
    ref="wrapperRef"
    class="relative flex h-full w-full overflow-auto bg-background"
  >
    <div
      class="relative m-auto shrink-0"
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
        <video
          v-if="canvasModel.backgroundVideo"
          :src="canvasModel.backgroundVideo"
          autoplay
          loop
          muted
          playsinline
          class="pointer-events-none absolute inset-0 z-0 h-full w-full"
          :style="{
            objectFit: canvasModel.backgroundVideoFit || 'cover',
            opacity: canvasModel.backgroundVideoOpacity ?? 1
          }"
        />

        <div
          v-if="canvasBorderDatavConfig"
          class="pointer-events-none absolute inset-0 z-[1]"
          :style="canvasBorderPaddingStyle"
        >
          <DataVNodeRenderer :config="canvasBorderDatavConfig" />
        </div>

        <template v-for="el in canvasModel.elements" :key="`${schemaVersion}:${el.id}`">
          <div
            v-if="el.frame.visible"
            class="absolute"
            :style="{
              left: `${el.frame.x}${el.frame.xUnit || 'px'}`,
              top: `${el.frame.y}${el.frame.yUnit || 'px'}`,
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
              :global-variables="canvasModel.globalVariables"
              :data-sources="dataSources"
              :interactive="true"
              @control-change="handlePreviewControlChange"
              @set-variable="handleRuntimeSetVariable"
            />
          </div>
        </template>
      </div>
    </div>
    <FullscreenLoading />
  </div>
</template>
