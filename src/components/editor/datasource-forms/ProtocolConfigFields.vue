<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Play, Radio, Globe, Wifi, Zap, Plus, Trash2 } from 'lucide-vue-next'
import type {
  DataProtocol,
  DataSourceBodyType,
  DataSourceConfig,
  DataSourceParamItem,
  DataSourceParamLocation,
  DataSourceParamSource,
  DataSourceStaticValueType
} from '@/types/comm'
import { protocolSupportsBody } from '@/core/datasource/paramResolver'
import { evaluateVariableCode } from '@/core/engine/GlobalVariableRuntime'
import { parseRelaxedObject, stringifyJsObject } from '@/utils/jsObjectCodec'
import {
  clampIntegerValue,
  clampZeroOrMinInteger,
  MAX_TIMER_INTERVAL_MS,
  parseIntegerInput
} from '@/utils/numericInput'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Badge from '@/components/ui/Badge.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import VariableSelect, { type VariableSelectOption } from './VariableSelect.vue'
import type { ProtocolConfigFieldsProps } from './types'

const props = withDefaults(defineProps<ProtocolConfigFieldsProps>(), {
  showName: true,
  globalVariables: () => []
})

const emit = defineEmits<{
  (e: 'change'): void
  (e: 'test', source: DataSourceConfig): void
}>()

const currentMethod = computed(() => {
  if (props.source.protocol === 'http') return props.source.http?.method || 'GET'
  if (props.source.protocol === 'sse') return props.source.sse?.method || 'GET'
  return ''
})

const supportsBody = computed(() =>
  protocolSupportsBody(props.source.protocol, currentMethod.value)
)

const activeParamTab = ref<'query' | 'body'>('body')

const currentBodyType = computed<DataSourceBodyType>(() => props.source.bodyType || 'json')

const queryParams = computed(() =>
  (props.source.params || []).filter((p) => p.location !== 'body')
)

const bodyParams = computed(() =>
  (props.source.params || []).filter((p) => p.location === 'body')
)

const displayedParams = computed(() => {
  if (!supportsBody.value) return props.source.params || []
  return activeParamTab.value === 'body' ? bodyParams.value : queryParams.value
})

const paramCapabilityLabel = computed(() => {
  if (props.source.protocol === 'mqtt') return 'Topic 模板'
  if (props.source.protocol === 'ws') return 'Query / {{模板}}'
  return 'Query'
})

const variableSelectOptions = computed<VariableSelectOption[]>(() =>
  (props.globalVariables || [])
    .filter((v) => Boolean(v.name?.trim()))
    .map((v) => ({
      value: v.name,
      name: v.name,
      locked: Boolean(v.locked),
      boundElementName: v.boundElementName || '组件绑定',
      typeLabel: evaluateVariableCode(v.valueCode).typeLabel
    }))
)

const fieldDrafts = ref<Record<string, string>>({})

watch(
  () => props.source.id,
  () => {
    fieldDrafts.value = {}
  }
)

function getDraft(key: string, fallback: string): string {
  return fieldDrafts.value[key] ?? fallback
}

function setDraft(key: string, val: string | number) {
  fieldDrafts.value[key] = String(val)
}

function commitDraft(
  key: string,
  currentVal: string,
  apply: (next: string) => void,
  raw?: string | number
) {
  const next = raw !== undefined ? String(raw) : (fieldDrafts.value[key] ?? currentVal)
  delete fieldDrafts.value[key]
  if (currentVal !== next) {
    apply(next)
    emit('change')
  }
}

function handleDraftEnter(
  key: string,
  currentVal: string,
  apply: (next: string) => void,
  event: KeyboardEvent
) {
  if (event.isComposing) return
  commitDraft(key, currentVal, apply)
}

function handleSseRetryInput(raw: string | number) {
  if (!props.source.sse || raw === '') return
  const res = parseIntegerInput(raw, 500, MAX_TIMER_INTERVAL_MS)
  if (!Number.isFinite(Number(raw))) return
  props.source.sse.retryInterval = res.value
  if (res.valid) emit('change')
}

function normalizeSseRetry(event?: Event | string | number) {
  if (!props.source.sse) return
  const next = clampIntegerValue(
    props.source.sse.retryInterval,
    500,
    MAX_TIMER_INTERVAL_MS,
    5000,
    event
  )
  if (props.source.sse.retryInterval !== next) {
    props.source.sse.retryInterval = next
    emit('change')
  }
}

const STATIC_TYPE_OPTIONS = [
  { label: '文本', value: 'string' },
  { label: '数字', value: 'number' },
  { label: '布尔', value: 'boolean' },
  { label: 'JSON', value: 'json' }
]

function addParam() {
  if (!Array.isArray(props.source.params)) {
    props.source.params = []
  }
  const defaultLocation: DataSourceParamLocation =
    props.source.protocol === 'mqtt'
      ? 'topic'
      : supportsBody.value
        ? activeParamTab.value
        : 'query'
  const firstVar = props.globalVariables?.[0]
  const existingKeys = new Set(props.source.params.map((p) => p.key))
  let nextIdx = props.source.params.length + 1
  while (existingKeys.has(`param${nextIdx}`)) {
    nextIdx += 1
  }
  const item: DataSourceParamItem = {
    id: `param_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    key: `param${nextIdx}`,
    source: firstVar ? 'variable' : 'static',
    location: defaultLocation,
    staticType: 'string',
    staticValue: '',
    variableId: firstVar?.id,
    variableName: firstVar?.name || ''
  }
  props.source.params.push(item)
  normalizeParamLocations()
  emit('change')
}

function removeParamById(id: string) {
  if (!Array.isArray(props.source.params)) return
  delete fieldDrafts.value[`param:key:${id}`]
  delete fieldDrafts.value[`param:static:${id}`]
  props.source.params = props.source.params.filter((p) => p.id !== id)
  normalizeParamLocations()
  emit('change')
}

function setBodyType(nextType: DataSourceBodyType) {
  props.source.bodyType = nextType
  emit('change')
}

function isMissingVariable(param: DataSourceParamItem): boolean {
  if (param.source !== 'variable' || !param.variableName?.trim()) return false
  return !variableSelectOptions.value.some((opt) => opt.value === param.variableName)
}

function handleSelectParamVariable(param: DataSourceParamItem, varName: string) {
  param.variableName = varName
  const matched = (props.globalVariables || []).find((v) => v.name === varName)
  param.variableId = matched?.id
  emit('change')
}

function handleParamSourceChange(param: DataSourceParamItem, nextSource: DataSourceParamSource) {
  param.source = nextSource
  if (nextSource === 'variable' && !param.variableName && props.globalVariables?.length) {
    const first = props.globalVariables[0]
    param.variableId = first.id
    param.variableName = first.name
  }
  emit('change')
}

function normalizeParamLocations() {
  if (!Array.isArray(props.source.params)) return
  for (const p of props.source.params) {
    if (props.source.protocol === 'mqtt') {
      p.location = 'topic'
    } else if (!supportsBody.value && p.location === 'body') {
      p.location = 'query'
    } else if (p.location === 'topic') {
      p.location = supportsBody.value ? 'body' : 'query'
    }
  }
}

function handleZeroOrMinInput(
  raw: string | number,
  minPositive: number,
  apply: (next: number) => void
) {
  if (raw === '') return
  const num = Number(raw)
  if (!Number.isFinite(num)) return
  const next = num <= 0 ? 0 : Math.min(MAX_TIMER_INTERVAL_MS, Math.floor(num))
  apply(next)
  if (next === 0 || next >= minPositive) {
    emit('change')
  }
}

function normalizeZeroOrMin(
  currentVal: number | undefined,
  minPositive: number,
  apply: (next: number) => void,
  event?: Event | string | number
) {
  const next = clampZeroOrMinInteger(currentVal, minPositive, event, MAX_TIMER_INTERVAL_MS)
  if (currentVal !== next) {
    apply(next)
    emit('change')
  }
}

function handleIntervalInput(raw: string | number) {
  if (!props.source.http) return
  handleZeroOrMinInput(raw, 500, (v) => (props.source.http!.interval = v))
}

function normalizeInterval(event?: Event | string | number) {
  if (!props.source.http) return
  normalizeZeroOrMin(props.source.http.interval, 500, (v) => (props.source.http!.interval = v), event)
}

function handleWsRetryInput(raw: string | number) {
  if (!props.source.ws) return
  handleZeroOrMinInput(raw, 500, (v) => (props.source.ws!.retryInterval = v))
}

function normalizeWsRetry(event?: Event | string | number) {
  if (!props.source.ws) return
  normalizeZeroOrMin(props.source.ws.retryInterval, 500, (v) => (props.source.ws!.retryInterval = v), event)
}

function handleWsHeartbeatInput(raw: string | number) {
  if (!props.source.ws) return
  handleZeroOrMinInput(raw, 1000, (v) => (props.source.ws!.heartbeatInterval = v))
}

function normalizeWsHeartbeat(event?: Event | string | number) {
  if (!props.source.ws) return
  normalizeZeroOrMin(
    props.source.ws.heartbeatInterval,
    1000,
    (v) => (props.source.ws!.heartbeatInterval = v),
    event
  )
}

function setProtocol(nextProto: DataProtocol) {
  props.source.protocol = nextProto
  if (nextProto === 'http') {
    delete props.source.sse
    delete props.source.mqtt
    delete props.source.ws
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
    delete props.source.ws
    if (!props.source.sse) {
      props.source.sse = {
        url: 'mock://api/v1/stream',
        method: 'GET',
        headers: {},
        eventName: 'message',
        retryInterval: 5000
      }
    }
  } else if (nextProto === 'ws') {
    delete props.source.http
    delete props.source.sse
    delete props.source.mqtt
    if (!props.source.ws) {
      props.source.ws = {
        url: 'ws://localhost:8080/ws',
        protocols: '',
        sendMessage: '',
        heartbeatInterval: 0,
        heartbeatMessage: 'ping',
        retryInterval: 5000
      }
    }
  } else if (nextProto === 'mqtt') {
    delete props.source.http
    delete props.source.sse
    delete props.source.ws
    if (!props.source.mqtt) {
      props.source.mqtt = {
        brokerUrl: 'wss://broker.emqx.io:8084/mqtt',
        topic: 'chartdesk/telemetry',
        qos: 0
      }
    }
  }
  fieldDrafts.value = {}
  normalizeParamLocations()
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
      const parsed = parseRelaxedObject<Record<string, unknown>>(val)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const normalized: Record<string, string> = {}
        for (const [k, v] of Object.entries(parsed)) {
          if (v !== undefined && v !== null) {
            normalized[k] = String(v)
          }
        }
        if (props.source.protocol === 'http' && props.source.http) {
          props.source.http.headers = normalized
        } else if (props.source.protocol === 'sse' && props.source.sse) {
          props.source.sse.headers = normalized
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
          :lazy="false"
          :model-value="getDraft('source:name', props.source.name)"
          placeholder="例如：核心业务营收接口"
          @update:model-value="setDraft('source:name', $event)"
          @change="commitDraft('source:name', props.source.name, (v) => (props.source.name = v), $event)"
          @blur="commitDraft('source:name', props.source.name, (v) => (props.source.name = v))"
          @keydown.enter="handleDraftEnter('source:name', props.source.name, (v) => (props.source.name = v), $event)"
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
          { value: 'ws', label: 'WS', icon: Zap, title: 'WebSocket 双向长连接' },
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
            @update:model-value="props.source.http.method = $event as any; normalizeParamLocations(); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label
            class="text-sm font-medium inspector-label"
            title="0 为单次/条件触发（如绑定分页或全局变量变化时执行一次），循环轮询需 ≥ 500ms"
          >
            轮询 (ms)
          </label>
          <Input
            type="number"
            min="0"
            :max="MAX_TIMER_INTERVAL_MS"
            step="500"
            :model-value="props.source.http.interval ?? 0"
            @update:model-value="handleIntervalInput"
            @change="normalizeInterval"
            @blur="normalizeInterval"
          />
        </div>
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">请求地址 (URL)</label>
        <Input
          :lazy="false"
          :model-value="getDraft('http:url', props.source.http.url)"
          placeholder="https://api.example.com/metrics"
          @update:model-value="setDraft('http:url', $event)"
          @change="commitDraft('http:url', props.source.http.url, (v) => (props.source.http!.url = v), $event)"
          @blur="commitDraft('http:url', props.source.http.url, (v) => (props.source.http!.url = v))"
          @keydown.enter="handleDraftEnter('http:url', props.source.http.url, (v) => (props.source.http!.url = v), $event)"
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
            @update:model-value="props.source.sse.method = $event as any; normalizeParamLocations(); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">事件名</label>
          <Input
            :lazy="false"
            :model-value="getDraft('sse:eventName', props.source.sse.eventName || 'message')"
            placeholder="message"
            @update:model-value="setDraft('sse:eventName', $event)"
            @change="commitDraft('sse:eventName', props.source.sse.eventName || 'message', (v) => (props.source.sse!.eventName = v), $event)"
            @blur="commitDraft('sse:eventName', props.source.sse.eventName || 'message', (v) => (props.source.sse!.eventName = v))"
            @keydown.enter="handleDraftEnter('sse:eventName', props.source.sse.eventName || 'message', (v) => (props.source.sse!.eventName = v), $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">重连 (ms)</label>
          <Input
            type="number"
            min="500"
            :max="MAX_TIMER_INTERVAL_MS"
            step="500"
            :model-value="props.source.sse.retryInterval ?? 5000"
            @update:model-value="handleSseRetryInput"
            @change="normalizeSseRetry"
            @blur="normalizeSseRetry"
          />
        </div>
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">服务端点 (URL)</label>
        <Input
          :lazy="false"
          :model-value="getDraft('sse:url', props.source.sse.url)"
          placeholder="https://api.example.com/sse/stream"
          @update:model-value="setDraft('sse:url', $event)"
          @change="commitDraft('sse:url', props.source.sse.url, (v) => (props.source.sse!.url = v), $event)"
          @blur="commitDraft('sse:url', props.source.sse.url, (v) => (props.source.sse!.url = v))"
          @keydown.enter="handleDraftEnter('sse:url', props.source.sse.url, (v) => (props.source.sse!.url = v), $event)"
        />
      </div>
    </template>

    <!-- WebSocket Protocol Fields -->
    <template v-else-if="props.source.protocol === 'ws' && props.source.ws">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">服务地址 (ws/wss)</label>
        <Input
          :lazy="false"
          :model-value="getDraft('ws:url', props.source.ws.url)"
          placeholder="wss://api.example.com/ws"
          @update:model-value="setDraft('ws:url', $event)"
          @change="commitDraft('ws:url', props.source.ws.url, (v) => (props.source.ws!.url = v), $event)"
          @blur="commitDraft('ws:url', props.source.ws.url, (v) => (props.source.ws!.url = v))"
          @keydown.enter="handleDraftEnter('ws:url', props.source.ws.url, (v) => (props.source.ws!.url = v), $event)"
        />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div class="space-y-1">
          <label
            class="text-sm font-medium inspector-label"
            title="0 表示不自动重连，开启自动重连需 ≥ 500ms"
          >
            重连 (ms)
          </label>
          <Input
            type="number"
            min="0"
            :max="MAX_TIMER_INTERVAL_MS"
            step="500"
            :model-value="props.source.ws.retryInterval ?? 5000"
            @update:model-value="handleWsRetryInput"
            @change="normalizeWsRetry"
            @blur="normalizeWsRetry"
          />
        </div>
        <div class="space-y-1">
          <label
            class="text-sm font-medium inspector-label"
            title="0 表示关闭心跳，开启心跳需 ≥ 1000ms"
          >
            心跳 (ms)
          </label>
          <Input
            type="number"
            min="0"
            :max="MAX_TIMER_INTERVAL_MS"
            step="1000"
            :model-value="props.source.ws.heartbeatInterval ?? 0"
            @update:model-value="handleWsHeartbeatInput"
            @change="normalizeWsHeartbeat"
            @blur="normalizeWsHeartbeat"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">子协议 (可选)</label>
          <Input
            :lazy="false"
            :model-value="getDraft('ws:protocols', props.source.ws.protocols || '')"
            placeholder="例如 graphql-ws"
            @update:model-value="setDraft('ws:protocols', $event)"
            @change="commitDraft('ws:protocols', props.source.ws.protocols || '', (v) => (props.source.ws!.protocols = v), $event)"
            @blur="commitDraft('ws:protocols', props.source.ws.protocols || '', (v) => (props.source.ws!.protocols = v))"
            @keydown.enter="handleDraftEnter('ws:protocols', props.source.ws.protocols || '', (v) => (props.source.ws!.protocols = v), $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">心跳内容</label>
          <Input
            :lazy="false"
            :model-value="getDraft('ws:heartbeatMessage', props.source.ws.heartbeatMessage || 'ping')"
            placeholder="ping"
            @update:model-value="setDraft('ws:heartbeatMessage', $event)"
            @change="commitDraft('ws:heartbeatMessage', props.source.ws.heartbeatMessage || 'ping', (v) => (props.source.ws!.heartbeatMessage = v), $event)"
            @blur="commitDraft('ws:heartbeatMessage', props.source.ws.heartbeatMessage || 'ping', (v) => (props.source.ws!.heartbeatMessage = v))"
            @keydown.enter="handleDraftEnter('ws:heartbeatMessage', props.source.ws.heartbeatMessage || 'ping', (v) => (props.source.ws!.heartbeatMessage = v), $event)"
          />
        </div>
      </div>
      <div class="space-y-1.5">
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium inspector-label">连接后发送消息 (可选)</label>
          <div class="flex items-center gap-1.5" title="连接时显示全屏 Loading 遮罩">
            <span class="text-xs text-muted-foreground">全屏遮罩</span>
            <Switch
              :model-value="Boolean(props.source.loading)"
              @update:model-value="props.source.loading = $event; emit('change')"
            />
          </div>
        </div>
        <MonacoCodeEditor
          :model-value="props.source.ws.sendMessage || ''"
          language="json"
          height="78px"
          title="编辑 WebSocket 建连发送消息 (支持 {{参数名}})"
          @update:model-value="props.source.ws.sendMessage = $event; emit('change')"
        />
      </div>
    </template>

    <!-- MQTT Protocol Fields -->
    <template v-else-if="props.source.protocol === 'mqtt' && props.source.mqtt">
      <div class="space-y-1">
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium inspector-label">Broker 地址 (ws/wss)</label>
          <div class="flex items-center gap-1.5" title="连接时显示全屏 Loading 遮罩">
            <span class="text-xs text-muted-foreground">全屏遮罩</span>
            <Switch
              :model-value="Boolean(props.source.loading)"
              @update:model-value="props.source.loading = $event; emit('change')"
            />
          </div>
        </div>
        <Input
          :lazy="false"
          :model-value="getDraft('mqtt:brokerUrl', props.source.mqtt.brokerUrl)"
          placeholder="wss://broker.emqx.io:8084/mqtt"
          @update:model-value="setDraft('mqtt:brokerUrl', $event)"
          @change="commitDraft('mqtt:brokerUrl', props.source.mqtt.brokerUrl, (v) => (props.source.mqtt!.brokerUrl = v), $event)"
          @blur="commitDraft('mqtt:brokerUrl', props.source.mqtt.brokerUrl, (v) => (props.source.mqtt!.brokerUrl = v))"
          @keydown.enter="handleDraftEnter('mqtt:brokerUrl', props.source.mqtt.brokerUrl, (v) => (props.source.mqtt!.brokerUrl = v), $event)"
        />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="col-span-2 space-y-1">
          <label class="text-sm font-medium inspector-label">订阅主题 (Topic)</label>
          <Input
            :lazy="false"
            :model-value="getDraft('mqtt:topic', props.source.mqtt.topic)"
            placeholder="factory/sensor/#"
            @update:model-value="setDraft('mqtt:topic', $event)"
            @change="commitDraft('mqtt:topic', props.source.mqtt.topic, (v) => (props.source.mqtt!.topic = v), $event)"
            @blur="commitDraft('mqtt:topic', props.source.mqtt.topic, (v) => (props.source.mqtt!.topic = v))"
            @keydown.enter="handleDraftEnter('mqtt:topic', props.source.mqtt.topic, (v) => (props.source.mqtt!.topic = v), $event)"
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
            :lazy="false"
            :model-value="getDraft('mqtt:username', props.source.mqtt.username || '')"
            placeholder="可选"
            @update:model-value="setDraft('mqtt:username', $event)"
            @change="commitDraft('mqtt:username', props.source.mqtt.username || '', (v) => (props.source.mqtt!.username = v), $event)"
            @blur="commitDraft('mqtt:username', props.source.mqtt.username || '', (v) => (props.source.mqtt!.username = v))"
            @keydown.enter="handleDraftEnter('mqtt:username', props.source.mqtt.username || '', (v) => (props.source.mqtt!.username = v), $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">密码</label>
          <Input
            :lazy="false"
            type="password"
            :model-value="getDraft('mqtt:password', props.source.mqtt.password || '')"
            placeholder="可选"
            @update:model-value="setDraft('mqtt:password', $event)"
            @change="commitDraft('mqtt:password', props.source.mqtt.password || '', (v) => (props.source.mqtt!.password = v), $event)"
            @blur="commitDraft('mqtt:password', props.source.mqtt.password || '', (v) => (props.source.mqtt!.password = v))"
            @keydown.enter="handleDraftEnter('mqtt:password', props.source.mqtt.password || '', (v) => (props.source.mqtt!.password = v), $event)"
          />
        </div>
      </div>
    </template>

    <!-- Request Parameters (Query / Body with JSON, form-data, x-www-form-urlencoded) -->
    <div class="space-y-2 border-t border-border/70 pt-2.5">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <label class="text-sm font-medium inspector-label shrink-0">请求参数</label>
          <SegmentedControl
            v-if="supportsBody"
            :block="false"
            size="xs"
            :model-value="activeParamTab"
            :options="[
              { value: 'query', label: `Query${queryParams.length ? ` (${queryParams.length})` : ''}` },
              { value: 'body', label: `Body${bodyParams.length ? ` (${bodyParams.length})` : ''}` }
            ]"
            @update:model-value="activeParamTab = $event as 'query' | 'body'"
          />
          <Badge v-else variant="outline" class="font-mono text-[10px] px-1.5">
            {{ paramCapabilityLabel }}
          </Badge>
        </div>
        <Button variant="outline" size="xs" class="shrink-0" @click="addParam">
          <Plus class="h-3 w-3" />
          <span>参数</span>
        </Button>
      </div>

      <!-- Body Format Switcher (JSON | form-data | x-www-form-urlencoded) -->
      <div v-if="supportsBody && activeParamTab === 'body'" class="flex items-center gap-2">
        <span class="text-xs text-muted-foreground shrink-0">Body 格式</span>
        <SegmentedControl
          size="xs"
          class="flex-1"
          :model-value="currentBodyType"
          :options="[
            { value: 'json', label: 'JSON', title: 'application/json' },
            { value: 'form-data', label: 'form-data', title: 'multipart/form-data' },
            { value: 'x-www-form-urlencoded', label: 'urlencoded', title: 'application/x-www-form-urlencoded' }
          ]"
          @update:model-value="setBodyType($event as DataSourceBodyType)"
        />
      </div>

      <!-- Key-Value Param Rows (Shared across Query, form-data, urlencoded, and JSON structured fields) -->
      <div v-if="displayedParams.length > 0" class="space-y-2">
        <div
          v-for="param in displayedParams"
          :key="param.id"
          class="rounded-md border border-border/80 bg-background/80 p-2 space-y-1.5"
        >
          <!-- Row 1: 静态/变量 + 删除图标按钮 独占一行 -->
          <div class="flex items-center justify-between gap-2">
            <SegmentedControl
              :block="false"
              size="xs"
              class="shrink-0"
              :model-value="param.source"
              :options="[
                { value: 'static', label: '静态' },
                { value: 'variable', label: '变量' }
              ]"
              @update:model-value="handleParamSourceChange(param, $event as DataSourceParamSource)"
            />
            <Button
              variant="ghost"
              size="icon"
              class="h-7 w-7 shrink-0"
              title="删除参数"
              aria-label="删除参数"
              @click="removeParamById(param.id)"
            >
              <Trash2 class="h-3.5 w-3.5 text-destructive" />
            </Button>
          </div>

          <!-- Row 2: Key (静态时 [类型选择器 + key 输入框] 在一行；变量时 [key 输入框]) -->
          <div class="space-y-1">
            <label class="block text-[11px] font-medium text-muted-foreground">Key</label>
            <div class="flex items-center gap-1.5 min-w-0">
              <div
                v-if="param.source === 'static' && (!supportsBody || activeParamTab === 'query' || currentBodyType === 'json')"
                class="w-[76px] shrink-0"
              >
                <Select
                  class="h-7 text-xs"
                  :model-value="param.staticType || 'string'"
                  :options="STATIC_TYPE_OPTIONS"
                  @update:model-value="param.staticType = $event as DataSourceStaticValueType; emit('change')"
                />
              </div>
              <Input
                :lazy="false"
                class="h-7 min-w-0 flex-1 font-mono text-xs"
                :model-value="getDraft(`param:key:${param.id}`, param.key)"
                :placeholder="props.source.protocol === 'mqtt' ? '占位符名' : '参数名 (key)'"
                @update:model-value="setDraft(`param:key:${param.id}`, $event)"
                @change="commitDraft(`param:key:${param.id}`, param.key, (v) => (param.key = v), $event)"
                @blur="commitDraft(`param:key:${param.id}`, param.key, (v) => (param.key = v))"
                @keydown.enter="handleDraftEnter(`param:key:${param.id}`, param.key, (v) => (param.key = v), $event)"
              />
            </div>
          </div>

          <!-- Row 3: Value (静态值输入框 / 分组变量选择器 独占一行) -->
          <div class="space-y-1">
            <label class="block text-[11px] font-medium text-muted-foreground">Value</label>
            <div class="flex items-center min-w-0">
              <VariableSelect
                v-if="param.source === 'variable'"
                class="w-full min-w-0"
                :error="isMissingVariable(param)"
                :model-value="isMissingVariable(param) ? '' : param.variableName || ''"
                :options="variableSelectOptions"
                :placeholder="
                  isMissingVariable(param)
                    ? `变量「${param.variableName}」不存在，请重选`
                    : variableSelectOptions.length > 0
                      ? '选择变量...'
                      : '请先添加全局变量或交互组件'
                "
                @update:model-value="handleSelectParamVariable(param, String($event))"
              />
              <Input
                v-else
                :lazy="false"
                class="h-7 w-full font-mono text-xs"
                :model-value="getDraft(`param:static:${param.id}`, param.staticValue || '')"
                :placeholder="param.staticType === 'json' ? '[1, 2]' : '静态值'"
                @update:model-value="setDraft(`param:static:${param.id}`, $event)"
                @change="commitDraft(`param:static:${param.id}`, param.staticValue || '', (v) => (param.staticValue = v), $event)"
                @blur="commitDraft(`param:static:${param.id}`, param.staticValue || '', (v) => (param.staticValue = v))"
                @keydown.enter="handleDraftEnter(`param:static:${param.id}`, param.staticValue || '', (v) => (param.staticValue = v), $event)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Optional Raw JSON Body Template when Body format is JSON -->
      <div v-if="supportsBody && activeParamTab === 'body' && currentBodyType === 'json'" class="space-y-1">
        <label class="text-xs font-medium text-muted-foreground">JSON 请求体模板 (可选)</label>
        <MonacoCodeEditor
          :model-value="props.source.rawBodyJson || '{}'"
          language="json"
          height="78px"
          title="编辑 JSON 请求体模板"
          @update:model-value="props.source.rawBodyJson = $event; emit('change')"
        />
      </div>
    </div>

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
