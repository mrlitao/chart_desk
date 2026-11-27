<script setup lang="ts">
import { computed } from 'vue'
import { Play, Radio, Globe, Wifi } from 'lucide-vue-next'
import type { DataProtocol, DataSourceConfig } from '@/types/comm'
import { parseRelaxedObject, stringifyJsObject } from '@/utils/jsObjectCodec'
import Input from '@/components/ui/Input.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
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

    <!-- Visual Protocol Pill Selector + Fullscreen Loading + Instant Test -->
    <div class="flex items-center justify-between gap-2">
      <SegmentedControl
        class="flex-1"
        :model-value="props.source.protocol"
        :options="[
          { value: 'http', label: 'HTTP', icon: Globe, title: 'HTTP / REST 接口轮询' },
          { value: 'sse', label: 'SSE', icon: Radio, title: 'SSE 实时事件流' },
          { value: 'mqtt', label: 'MQTT', icon: Wifi, title: 'MQTT 消息总线' }
        ]"
        @update:model-value="setProtocol($event as DataProtocol)"
      />
      <Button
        variant="default"
        size="xs"
        class="h-8 px-2.5 shrink-0"
        title="立即发送测试请求"
        @click="emit('test', props.source)"
      >
        <Play class="h-3.5 w-3.5" />
        <span>请求</span>
      </Button>
    </div>

    <!-- HTTP Protocol Fields -->
    <template v-if="props.source.protocol === 'http' && props.source.http">
      <div class="grid grid-cols-3 gap-2">
        <div class="col-span-2 space-y-1">
          <label class="text-sm font-medium inspector-label">方法</label>
          <SegmentedControl
            :model-value="props.source.http.method"
            :options="[
              { value: 'GET', label: 'GET' },
              { value: 'POST', label: 'POST' },
              { value: 'PUT', label: 'PUT' },
              { value: 'DELETE', label: 'DEL' }
            ]"
            @update:model-value="props.source.http.method = $event as any; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label" title="0 为单次请求">轮询 (ms)</label>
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
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">请求地址 (URL)</label>
        <Input
          :model-value="props.source.http.url"
          placeholder="https://api.example.com/metrics"
          @update:model-value="props.source.http.url = String($event); emit('change')"
        />
      </div>
    </template>

    <!-- SSE Protocol Fields -->
    <template v-else-if="props.source.protocol === 'sse' && props.source.sse">
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">方式</label>
          <SegmentedControl
            :model-value="props.source.sse.method || 'GET'"
            :options="[
              { value: 'GET', label: 'GET' },
              { value: 'POST', label: 'POST' }
            ]"
            @update:model-value="props.source.sse.method = $event as any; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">事件名</label>
          <Input
            :model-value="props.source.sse.eventName || 'message'"
            placeholder="message"
            @update:model-value="props.source.sse.eventName = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">重连 (ms)</label>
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
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">服务端点 (URL)</label>
        <Input
          :model-value="props.source.sse.url"
          placeholder="https://api.example.com/sse/stream"
          @update:model-value="props.source.sse.url = String($event); emit('change')"
        />
      </div>
    </template>

    <!-- MQTT Protocol Fields -->
    <template v-else-if="props.source.protocol === 'mqtt' && props.source.mqtt">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">Broker 地址 (ws/wss)</label>
        <Input
          :model-value="props.source.mqtt.brokerUrl"
          placeholder="wss://broker.emqx.io:8084/mqtt"
          @update:model-value="props.source.mqtt.brokerUrl = String($event); emit('change')"
        />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="col-span-2 space-y-1">
          <label class="text-sm font-medium inspector-label">订阅主题 (Topic)</label>
          <Input
            :model-value="props.source.mqtt.topic"
            placeholder="factory/sensor/#"
            @update:model-value="props.source.mqtt.topic = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">QoS</label>
          <SegmentedControl
            :model-value="String(props.source.mqtt.qos ?? 0)"
            :options="[
              { value: '0', label: '0' },
              { value: '1', label: '1' },
              { value: '2', label: '2' }
            ]"
            @update:model-value="props.source.mqtt.qos = Number($event) as 0 | 1 | 2; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">用户名</label>
          <Input
            :model-value="props.source.mqtt.username || ''"
            placeholder="可选"
            @update:model-value="props.source.mqtt.username = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">密码</label>
          <Input
            type="password"
            :model-value="props.source.mqtt.password || ''"
            placeholder="可选"
            @update:model-value="props.source.mqtt.password = String($event); emit('change')"
          />
        </div>
      </div>
    </template>

    <!-- Headers Editor for HTTP / SSE + Fullscreen Loading Switch -->
    <div v-if="props.source.protocol === 'http' || props.source.protocol === 'sse'" class="space-y-1.5">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">Headers</label>
        <div class="flex items-center gap-1.5" title="请求时显示全屏 Loading 遮罩">
          <span class="text-xs text-muted-foreground">全屏遮罩</span>
          <Switch
            :model-value="Boolean(props.source.loading)"
            @update:model-value="props.source.loading = $event; emit('change')"
          />
        </div>
      </div>
      <MonacoCodeEditor
        :model-value="headersText"
        language="json"
        height="84px"
        @update:model-value="headersText = $event"
      />
    </div>
  </div>
</template>
