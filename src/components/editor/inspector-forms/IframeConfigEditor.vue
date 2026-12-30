<script setup lang="ts">
import { ref } from 'vue'
import { Globe, Radio, Send } from 'lucide-vue-next'
import type { IframeElement } from '@/core/elements/IframeElement'
import { dispatchIframeBridgeMessage } from '@/core/bridge/iframeBridge'
import Input from '@/components/ui/Input.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'

const props = defineProps<{
  element: IframeElement
}>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

const bridgeTestTip = ref('')

const QUICK_URLS = [
  { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/export/embed.html?bbox=116.25%2C39.82%2C116.52%2C39.98&layer=mapnik' },
  { label: 'ECharts 官网', url: 'https://echarts.apache.org/examples/zh/index.html' }
]

function applyQuickUrl(url: string) {
  props.element.iframeConfig.src = url
  emit('change')
}

function sendBridgePing() {
  const ok = dispatchIframeBridgeMessage(
    props.element.id,
    { message: 'ChartDesk Bridge Ping', elementId: props.element.id },
    'PING'
  )
  bridgeTestTip.value = ok ? '已通过 postMessage 发送测试消息' : '当前 iframe 尚未挂载或未开启 Bridge'
  setTimeout(() => {
    bridgeTestTip.value = ''
  }, 2500)
}
</script>

<template>
  <div class="space-y-3.5">
    <!-- Basic Iframe URL & Sandbox -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5 font-semibold">
          <Globe class="h-4 w-4 text-[#22C55E]" />
          <span>外部网页嵌入 (Iframe)</span>
        </div>
        <Badge variant="outline" class="font-mono text-[10px]">
          {{ props.element.id.slice(0, 14) }}
        </Badge>
      </div>

      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">目标地址 (URL)</label>
        <Input
          :model-value="props.element.iframeConfig.src"
          placeholder="https://map.example.com 或任意允许嵌入的外部网页"
          @update:model-value="props.element.iframeConfig.src = String($event); emit('change')"
        />
        <div class="flex flex-wrap items-center gap-1.5 pt-1">
          <span class="text-[11px] text-muted-foreground">示例：</span>
          <button
            v-for="item in QUICK_URLS"
            :key="item.label"
            type="button"
            class="rounded border border-border bg-muted/40 px-1.5 py-0.5 text-[11px] text-muted-foreground hover:border-[#22C55E] hover:text-foreground cursor-pointer"
            @click="applyQuickUrl(item.url)"
          >
            {{ item.label }}
          </button>
        </div>
      </div>

      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">页面标题 (title)</label>
        <Input
          :model-value="props.element.iframeConfig.title || ''"
          placeholder="外部地图 / 3D 场景"
          @update:model-value="props.element.iframeConfig.title = String($event); emit('change')"
        />
      </div>

      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label" title="留空表示不限制 sandbox 沙箱权限">
          沙箱权限 (sandbox，可选)
        </label>
        <Input
          class="font-mono text-xs"
          :model-value="props.element.iframeConfig.sandbox || ''"
          placeholder="allow-scripts allow-same-origin allow-forms allow-popups"
          @update:model-value="props.element.iframeConfig.sandbox = String($event); emit('change')"
        />
      </div>

      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">允许全屏 (allowfullscreen)</label>
        <Switch
          :model-value="props.element.iframeConfig.allowFullscreen !== false"
          @update:model-value="props.element.iframeConfig.allowFullscreen = $event; emit('change')"
        />
      </div>
    </div>

    <!-- postMessage Bridge Configuration -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5 font-semibold">
          <Radio class="h-4 w-4 text-sky-500" />
          <span>Bridge 双向通信 (postMessage)</span>
        </div>
        <Switch
          :model-value="Boolean(props.element.iframeConfig.enableBridge)"
          @update:model-value="props.element.iframeConfig.enableBridge = $event; emit('change')"
        />
      </div>

      <template v-if="props.element.iframeConfig.enableBridge">
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label">通道标识 (channel)</label>
            <Input
              class="font-mono text-xs"
              :model-value="props.element.iframeConfig.bridgeChannel || 'chart-desk-bridge'"
              placeholder="chart-desk-bridge"
              @update:model-value="props.element.iframeConfig.bridgeChannel = String($event); emit('change')"
            />
          </div>
          <div class="space-y-1">
            <label class="text-sm font-medium inspector-label" title="生产环境建议填写真实源，如 https://map.example.com">
              目标源 (targetOrigin)
            </label>
            <Input
              class="font-mono text-xs"
              :model-value="props.element.iframeConfig.bridgeTargetOrigin || '*'"
              placeholder="*"
              @update:model-value="props.element.iframeConfig.bridgeTargetOrigin = String($event); emit('change')"
            />
          </div>
        </div>

        <div class="flex items-center justify-between">
          <label class="text-sm font-medium inspector-label">自动同步全局变量至 Iframe</label>
          <Switch
            :model-value="props.element.iframeConfig.bridgeSyncVariables !== false"
            @update:model-value="props.element.iframeConfig.bridgeSyncVariables = $event; emit('change')"
          />
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label class="text-sm font-medium inspector-label">接收 Iframe 消息回调</label>
            <Button variant="outline" size="xs" @click="sendBridgePing">
              <Send class="h-3 w-3" />
              <span>测试推送</span>
            </Button>
          </div>
          <p v-if="bridgeTestTip" class="text-[11px] text-emerald-700 dark:text-[#22C55E]">
            {{ bridgeTestTip }}
          </p>
          <MonacoCodeEditor
            :model-value="props.element.iframeConfig.bridgeMessageHandlerCode || ''"
            language="javascript"
            height="96px"
            title="编辑 Iframe Bridge 消息回调 (message, context, vars)"
            @update:model-value="props.element.iframeConfig.bridgeMessageHandlerCode = $event; emit('change')"
          />
        </div>
      </template>
    </div>
  </div>
</template>
