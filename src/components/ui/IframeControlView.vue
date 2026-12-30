<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Globe } from 'lucide-vue-next'
import type { IframeElementConfig } from '@/types/schema'
import { buildScopeEntries } from '@/core/engine/GlobalVariableRuntime'
import {
  registerIframeBridgeSender,
  type IframeBridgeEnvelope
} from '@/core/bridge/iframeBridge'

const props = withDefaults(
  defineProps<{
    elementId: string
    config: IframeElementConfig
    globalVars?: Record<string, unknown>
    interactive?: boolean
  }>(),
  {
    interactive: false
  }
)

const emit = defineEmits<{
  (e: 'set-variable', name: string, value: unknown): void
}>()

const iframeRef = ref<HTMLIFrameElement | null>(null)
let unregisterBridge: (() => void) | null = null

function postToIframe(type: string, payload: unknown) {
  if (!props.config.enableBridge) return
  const win = iframeRef.value?.contentWindow
  if (!win) return
  const targetOrigin = props.config.bridgeTargetOrigin?.trim() || '*'
  const envelope: IframeBridgeEnvelope = {
    channel: props.config.bridgeChannel?.trim() || 'chart-desk-bridge',
    source: 'chart-desk',
    type,
    payload,
    timestamp: Date.now()
  }
  try {
    win.postMessage(envelope, targetOrigin)
  } catch (err) {
    console.warn('[ChartDesk] Iframe Bridge postMessage failed:', err)
  }
}

function handleIframeLoad() {
  if (props.config.enableBridge && props.config.bridgeSyncVariables) {
    postToIframe('INIT', {
      elementId: props.elementId,
      vars: props.globalVars || {}
    })
  }
}

function handleWindowMessage(event: MessageEvent) {
  if (!props.interactive || !props.config.enableBridge) return
  if (!iframeRef.value || event.source !== iframeRef.value.contentWindow) return
  const expectedOrigin = props.config.bridgeTargetOrigin?.trim()
  if (expectedOrigin && expectedOrigin !== '*' && event.origin !== expectedOrigin) return

  const raw = event.data
  const expectedChannel = props.config.bridgeChannel?.trim() || 'chart-desk-bridge'
  let messagePayload: unknown = raw
  if (raw && typeof raw === 'object' && 'channel' in raw) {
    if ((raw as { channel?: unknown }).channel !== expectedChannel) return
    messagePayload = 'payload' in raw ? (raw as { payload?: unknown }).payload : raw
  }

  const code = props.config.bridgeMessageHandlerCode?.trim()
  if (!code) return

  try {
    const varsObj = props.globalVars ?? {}
    const context = {
      elementId: props.elementId,
      origin: event.origin,
      vars: varsObj,
      postMessage: (type: string, payload: unknown) => postToIframe(type, payload),
      setVariable: (name: string, value: unknown) => emit('set-variable', name, value)
    }
    const scope = buildScopeEntries(varsObj, ['message', 'context', 'vars'])
    const fn = new Function('message', 'context', 'vars', ...scope.names, code)
    fn(messagePayload, context, varsObj, ...scope.values)
  } catch (err) {
    console.warn('[ChartDesk] Iframe Bridge handler error:', err)
  }
}

watch(
  () => props.globalVars,
  (nextVars) => {
    if (props.interactive && props.config.enableBridge && props.config.bridgeSyncVariables) {
      postToIframe('VARS_UPDATE', nextVars || {})
    }
  },
  { deep: true }
)

onMounted(() => {
  unregisterBridge = registerIframeBridgeSender(props.elementId, postToIframe)
  if (typeof window !== 'undefined') {
    window.addEventListener('message', handleWindowMessage)
  }
})

onBeforeUnmount(() => {
  unregisterBridge?.()
  unregisterBridge = null
  if (typeof window !== 'undefined') {
    window.removeEventListener('message', handleWindowMessage)
  }
})
</script>

<template>
  <div class="relative flex h-full w-full items-center justify-center overflow-hidden">
    <iframe
      v-if="props.config.src"
      ref="iframeRef"
      :src="props.config.src"
      :title="props.config.title || '外部嵌入页面'"
      :sandbox="props.config.sandbox || undefined"
      :allowfullscreen="props.config.allowFullscreen !== false"
      referrerpolicy="no-referrer-when-downgrade"
      class="h-full w-full border-0"
      :class="props.interactive ? '' : 'pointer-events-none select-none'"
      @load="handleIframeLoad"
    />
    <div
      v-else
      class="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground/80 select-none px-4 text-center"
    >
      <Globe class="h-8 w-8 opacity-60" />
      <span class="text-xs">请在右侧配置外部网页 / 地图 URL（支持 Bridge 双向通信）</span>
    </div>
  </div>
</template>
