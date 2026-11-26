<script setup lang="ts">
import { computed } from 'vue'
import { Play, Radio, Globe, Wifi } from 'lucide-vue-next'
import type { DataProtocol, DataSourceConfig } from '@/core/types/schema'
import { parseRelaxedObject, stringifyJsObject } from '@/utils/jsObjectCodec'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import type { ProtocolConfigFieldsProps } from './types'

const props = withDefaults(defineProps<ProtocolConfigFieldsProps>(), {
  showName: true
})

const emit = defineEmits<{
  (e: 'change'): void
  (e: 'test', source: DataSourceConfig): void
}>()

const protocolOptions = [
  { label: 'HTTP / REST 接口轮询', value: 'http' },
  { label: 'SSE (@microsoft/fetch-event-source)', value: 'sse' },
  { label: 'MQTT (WebSocket 消息总线)', value: 'mqtt' }
]

function setProtocol(nextProto: DataProtocol) {
  props.source.protocol = nextProto
  if (nextProto === 'http') {
    delete props.source.sse
    delete props.source.mqtt
    if (!props.source.http) {
      props.source.http = {
        url: 'mock://api/v1/metrics',
        method: 'GET',
        headers: { Accept: 'application/json' },
        interval: 5000
      }
    }
  } else if (nextProto === 'sse') {
    delete props.source.http
    delete props.source.mqtt
    if (!props.source.sse) {
      props.source.sse = {
        url: 'mock://api/v1/stream',
        method: 'GET',
        headers: {},
        eventName: 'message',
        retryInterval: 5000
      }
    }
  } else if (nextProto === 'mqtt') {
    delete props.source.http
    delete props.source.sse
    if (!props.source.mqtt) {
      props.source.mqtt = {
        brokerUrl: 'wss://broker.emqx.io:8084/mqtt',
        topic: 'chartdesk/telemetry',
        qos: 0
      }
    }
  }
  emit('change')
}

const headersText = computed({
  get() {
    if (props.source.protocol === 'http') {
      return stringifyJsObject(props.source.http?.headers || {}, 2)
    }
    if (props.source.protocol === 'sse') {
      return stringifyJsObject(props.source.sse?.headers || {}, 2)
    }
    return '{}'
  },
  set(val: string) {
    try {
      const parsed = parseRelaxedObject<Record<string, string>>(val)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        if (props.source.protocol === 'http' && props.source.http) {
          props.source.http.headers = parsed
        } else if (props.source.protocol === 'sse' && props.source.sse) {
          props.source.sse.headers = parsed
        }
        emit('change')
      }
    } catch {
      // ignore invalid object/json while typing
    }
  }
})
</script>

<template>
  <div class="space-y-3 text-sm">
    <div v-if="props.showName" class="grid grid-cols-3 gap-2.5 items-center">
      <div class="col-span-2 space-y-1.5">
        <label class="text-sm font-medium inspector-label">数据源名称</label>
        <Input
          :model-value="props.source.name"
          placeholder="例如：核心业务营收接口"
          @update:model-value="props.source.name = String($event); emit('change')"
        />
      </div>
      <div class="space-y-1 flex flex-col items-end justify-end pt-5">
        <div class="flex items-center gap-2">
          <span class="text-sm font-medium inspector-label">启用</span>
          <Switch
            :model-value="props.source.enabled"
            @update:model-value="props.source.enabled = $event; emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- Protocol Selector + Fullscreen Loading Toggle -->
    <div class="grid grid-cols-3 gap-2.5 items-end">
      <div class="col-span-2 space-y-1.5">
        <label class="text-sm font-medium inspector-label flex items-center gap-1.5">
          <Globe v-if="props.source.protocol === 'http'" class="h-3.5 w-3.5 text-sky-400" />
          <Radio v-else-if="props.source.protocol === 'sse'" class="h-3.5 w-3.5 text-emerald-400" />
          <Wifi v-else class="h-3.5 w-3.5 text-amber-400" />
          <span>通信协议类型</span>
        </label>
        <Select
          :model-value="props.source.protocol"
          :options="protocolOptions"
          @update:model-value="setProtocol($event as DataProtocol)"
        />
      </div>
      <div class="flex items-center justify-end gap-1.5 pb-1" title="请求时是否激活全屏 Loading 遮罩（默认关闭）">
        <span class="text-sm font-medium inspector-label">全屏Loading</span>
        <Switch
          :model-value="Boolean(props.source.loading)"
          @update:model-value="props.source.loading = $event; emit('change')"
        />
      </div>
    </div>

    <!-- HTTP Protocol Fields -->
    <template v-if="props.source.protocol === 'http' && props.source.http">
      <div class="grid grid-cols-3 gap-2.5">
        <div class="space-y-1.5">
          <label class="text-sm font-medium inspector-label">请求方法</label>
          <Select
            :model-value="props.source.http.method"
            :options="[
              { label: 'GET', value: 'GET' },
              { label: 'POST', value: 'POST' },
              { label: 'PUT', value: 'PUT' },
              { label: 'DELETE', value: 'DELETE' }
            ]"
            @update:model-value="props.source.http.method = $event as any; emit('change')"
          />
        </div>
        <div class="col-span-2 space-y-1.5">
          <label class="text-sm font-medium inspector-label">轮询间隔 (ms, 0 为单次)</label>
          <Input
            type="number"
            min="0"
            step="500"
            :model-value="props.source.http.interval ?? 0"
            @update:model-value="
              props.source.http.interval = (Number($event) || 0) <= 0 ? 0 : Math.max(500, Number($event) || 0);
              emit('change')
            "
          />
        </div>
      </div>
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">请求地址 (URL)</label>
        <Input
          :model-value="props.source.http.url"
          placeholder="https://api.example.com/metrics"
          @update:model-value="props.source.http.url = String($event); emit('change')"
        />
      </div>
    </template>

    <!-- SSE Protocol Fields (@microsoft/fetch-event-source) -->
    <template v-else-if="props.source.protocol === 'sse' && props.source.sse">
      <div class="rounded border border-emerald-500/30 bg-emerald-500/5 px-2.5 py-1.5 text-xs text-emerald-300">
        底层驱动：<code class="font-mono">@microsoft/fetch-event-source</code>（支持自定义 Headers 与 POST 请求体）
      </div>
      <div class="grid grid-cols-3 gap-2.5">
        <div class="space-y-1.5">
          <label class="text-sm font-medium inspector-label">请求方式</label>
          <Select
            :model-value="props.source.sse.method || 'GET'"
            :options="[
              { label: 'GET', value: 'GET' },
              { label: 'POST', value: 'POST' }
            ]"
            @update:model-value="props.source.sse.method = $event as any; emit('change')"
          />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium inspector-label">事件名</label>
          <Input
            :model-value="props.source.sse.eventName || 'message'"
            placeholder="message"
            @update:model-value="props.source.sse.eventName = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium inspector-label">流间隔(ms)</label>
          <Input
            type="number"
            min="500"
            step="500"
            :model-value="props.source.sse.retryInterval ?? 5000"
            @update:model-value="
              props.source.sse.retryInterval = Math.max(500, Number($event) || 5000);
              emit('change')
            "
          />
        </div>
      </div>
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">SSE 服务端点 (URL)</label>
        <Input
          :model-value="props.source.sse.url"
          placeholder="https://api.example.com/sse/stream"
          @update:model-value="props.source.sse.url = String($event); emit('change')"
        />
      </div>
    </template>

    <!-- MQTT Protocol Fields -->
    <template v-else-if="props.source.protocol === 'mqtt' && props.source.mqtt">
      <div class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">MQTT Broker 地址 (ws:// 或 wss://)</label>
        <Input
          :model-value="props.source.mqtt.brokerUrl"
          placeholder="wss://broker.emqx.io:8084/mqtt"
          @update:model-value="props.source.mqtt.brokerUrl = String($event); emit('change')"
        />
      </div>
      <div class="grid grid-cols-3 gap-2.5">
        <div class="col-span-2 space-y-1.5">
          <label class="text-sm font-medium inspector-label">订阅主题 (Topic)</label>
          <Input
            :model-value="props.source.mqtt.topic"
            placeholder="factory/sensor/#"
            @update:model-value="props.source.mqtt.topic = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium inspector-label">QoS 等级</label>
          <Select
            :model-value="String(props.source.mqtt.qos ?? 0)"
            :options="[
              { label: 'QoS 0', value: '0' },
              { label: 'QoS 1', value: '1' },
              { label: 'QoS 2', value: '2' }
            ]"
            @update:model-value="props.source.mqtt.qos = Number($event) as 0 | 1 | 2; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1.5">
          <label class="text-sm font-medium inspector-label">用户名 (可选)</label>
          <Input
            :model-value="props.source.mqtt.username || ''"
            placeholder="username"
            @update:model-value="props.source.mqtt.username = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium inspector-label">密码 (可选)</label>
          <Input
            type="password"
            :model-value="props.source.mqtt.password || ''"
            placeholder="password"
            @update:model-value="props.source.mqtt.password = String($event); emit('change')"
          />
        </div>
      </div>
    </template>

    <!-- Headers Editor for HTTP / SSE -->
    <div v-if="props.source.protocol === 'http' || props.source.protocol === 'sse'" class="space-y-1.5">
      <label class="text-sm font-medium inspector-label">请求头 Headers (JSON)</label>
      <MonacoCodeEditor
        :model-value="headersText"
        language="json"
        height="84px"
        @update:model-value="headersText = $event"
      />
    </div>

    <!-- Live Request Trigger Bar -->
    <div class="flex items-center justify-between pt-1 border-t border-border/60">
      <span class="text-xs text-muted-foreground">
        启用后将在编辑与预览模式自动发送请求并触发绑定组件回调
      </span>
      <Button variant="default" size="xs" @click="emit('test', props.source)">
        <Play class="h-3.5 w-3.5" />
        <span>立即发送请求</span>
      </Button>
    </div>
  </div>
</template>
