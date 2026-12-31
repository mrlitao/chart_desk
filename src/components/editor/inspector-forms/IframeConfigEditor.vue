<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Globe, Radio, Send } from 'lucide-vue-next'
import type { IframeElement } from '@/core/elements/IframeElement'
import { dispatchIframeBridgeMessage } from '@/core/bridge/iframeBridge'
import Input from '@/components/ui/Input.vue'
import MultiSelect from '@/components/ui/MultiSelect.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import type { MultiSelectOption } from '@/components/ui/types'

const props = defineProps<{
  element: IframeElement
}>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

const bridgeTestTip = ref('')
const urlDraft = ref(props.element.iframeConfig.src || '')
const urlError = ref('')

watch(
  () => [props.element.id, props.element.iframeConfig.src] as const,
  ([, nextSrc]) => {
    urlDraft.value = nextSrc || ''
    urlError.value = ''
  }
)

const QUICK_URLS = [
  { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/export/embed.html?bbox=116.25%2C39.82%2C116.52%2C39.98&layer=mapnik' },
  { label: 'ECharts 官网', url: 'https://echarts.apache.org/examples/zh/index.html' }
]

const SANDBOX_OPTIONS: MultiSelectOption[] = [
  { label: 'allow-scripts', value: 'allow-scripts', description: '允许运行 JavaScript 脚本' },
  { label: 'allow-same-origin', value: 'allow-same-origin', description: '允许同源访问（Cookie / LocalStorage 等）' },
  { label: 'allow-forms', value: 'allow-forms', description: '允许提交表单' },
  { label: 'allow-popups', value: 'allow-popups', description: '允许打开新窗口 / 弹窗' },
  { label: 'allow-popups-to-escape-sandbox', value: 'allow-popups-to-escape-sandbox', description: '允许弹窗脱离沙箱权限限制' },
  { label: 'allow-modals', value: 'allow-modals', description: '允许 alert / confirm / print 等模态框' },
  { label: 'allow-downloads', value: 'allow-downloads', description: '允许触发文件下载' },
  { label: 'allow-presentation', value: 'allow-presentation', description: '允许发起演示会话 (Presentation API)' },
  { label: 'allow-pointer-lock', value: 'allow-pointer-lock', description: '允许鼠标指针锁定 (Pointer Lock API)' },
  { label: 'allow-top-navigation', value: 'allow-top-navigation', description: '允许导航跳转顶层浏览器窗口' },
  { label: 'allow-top-navigation-by-user-activation', value: 'allow-top-navigation-by-user-activation', description: '允许用户交互后跳转顶层窗口' }
]

const selectedSandboxTokens = computed<string[]>({
  get() {
    const raw = (props.element.iframeConfig.sandbox || '').trim()
    if (!raw) return []
    return Array.from(new Set(raw.split(/\s+/).filter(Boolean)))
  },
  set(tokens) {
    props.element.iframeConfig.sandbox = tokens.join(' ')
    emit('change')
  }
})

function validateIframeUrl(raw: string): { valid: boolean; normalized: string; message: string } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { valid: true, normalized: '', message: '' }
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, normalized: trimmed, message: '仅支持 http:// 或 https:// 协议地址' }
    }
    if (!parsed.hostname) {
      return { valid: false, normalized: trimmed, message: '请输入包含有效域名的完整网址' }
    }
    return { valid: true, normalized: trimmed, message: '' }
  } catch {
    return { valid: false, normalized: trimmed, message: '地址格式无效，请输入完整 URL（如 https://example.com）' }
  }
}

function handleUrlInput(value: string | number) {
  urlDraft.value = String(value)
  if (urlError.value) {
    urlError.value = ''
  }
}

function commitUrl(overrideValue?: string | number) {
  const candidate = overrideValue !== undefined ? String(overrideValue) : urlDraft.value
  const result = validateIframeUrl(candidate)
  if (!result.valid) {
    urlError.value = result.message
    return
  }
  urlError.value = ''
  urlDraft.value = result.normalized
  if (props.element.iframeConfig.src !== result.normalized) {
    props.element.iframeConfig.src = result.normalized
    emit('change')
  }
}

function handleUrlEnter(event: KeyboardEvent) {
  if (event.isComposing) return
  commitUrl()
}

function handleUrlClear() {
  urlDraft.value = ''
  urlError.value = ''
  if (props.element.iframeConfig.src !== '') {
    props.element.iframeConfig.src = ''
    emit('change')
  }
}

function applyQuickUrl(url: string) {
  urlDraft.value = url
  urlError.value = ''
  if (props.element.iframeConfig.src !== url) {
    props.element.iframeConfig.src = url
    emit('change')
  }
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
          :lazy="false"
          :model-value="urlDraft"
          placeholder="https://map.example.com（按回车或失焦校验并加载）"
          :class="urlError ? 'border-destructive focus-visible:ring-destructive' : ''"
          @update:model-value="handleUrlInput"
          @change="commitUrl($event)"
          @blur="commitUrl()"
          @keydown.enter="handleUrlEnter"
          @clear="handleUrlClear"
        />
        <p v-if="urlError" class="text-[11px] text-destructive">
          {{ urlError }}
        </p>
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
        <label class="text-sm font-medium inspector-label" title="留空表示不设置 sandbox 沙箱限制">
          沙箱权限 (sandbox，多选)
        </label>
        <MultiSelect
          v-model="selectedSandboxTokens"
          :options="SANDBOX_OPTIONS"
          placeholder="留空不限制，或点击多选 sandbox 权限..."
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
