<script setup lang="ts">
import { ref, computed } from 'vue'
import { Play, Radio, Globe, Wifi, Plus, Trash2 } from 'lucide-vue-next'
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
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Badge from '@/components/ui/Badge.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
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
  return 'Query'
})

const variableSelectOptions = computed(() =>
  (props.globalVariables || [])
    .filter((v) => Boolean(v.name?.trim()))
    .map((v) => {
      const tag = v.locked ? `[组件·${v.boundElementName || '日期'}]` : '[全局]'
      const typeLabel = evaluateVariableCode(v.valueCode).typeLabel
      return {
        label: `${tag} ${v.name} (${typeLabel})`,
        value: v.name
      }
    })
)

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
  const item: DataSourceParamItem = {
    id: `param_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    key: `param${props.source.params.length + 1}`,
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
    } else if (props.source.protocol !== 'mqtt' && p.location === 'topic') {
      p.location = supportsBody.value ? 'body' : 'query'
    }
  }
}

function handleIntervalInput(raw: string | number) {
  if (!props.source.http) return
  if (raw === '') return
  const num = Number(raw)
  if (!Number.isFinite(num)) return
  props.source.http.interval = num <= 0 ? 0 : Math.floor(num)
  if (props.source.http.interval === 0 || props.source.http.interval >= 500) {
    emit('change')
  }
}

function normalizeInterval(event?: Event | string | number) {
  if (!props.source.http) return
  const raw = Number(props.source.http.interval ?? 0)
  const next = !Number.isFinite(raw) || raw <= 0 ? 0 : Math.max(500, Math.floor(raw))
  if (props.source.http.interval !== next) {
    props.source.http.interval = next
  }
  if (
    event &&
    typeof event === 'object' &&
    'target' in event &&
    event.target instanceof HTMLInputElement &&
    event.target.value !== String(next)
  ) {
    event.target.value = String(next)
  }
  emit('change')
}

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
            @update:model-value="props.source.sse.method = $event as any; normalizeParamLocations(); emit('change')"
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
              @click="removeParamById(param.id)"
            >
              <Trash2 class="h-3.5 w-3.5 text-destructive" />
            </Button>
          </div>

          <!-- Row 2: 静态时 [类型选择器 + key 输入框] 在一行；变量时 [key 输入框] -->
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
              class="h-7 min-w-0 flex-1 font-mono text-xs"
              :model-value="param.key"
              :placeholder="props.source.protocol === 'mqtt' ? '占位符名' : '参数名 (key)'"
              @update:model-value="param.key = String($event); emit('change')"
            />
          </div>

          <!-- Row 3: 静态值输入框 / 变量选择器 独占一行 -->
          <div class="flex items-center min-w-0">
            <Select
              v-if="param.source === 'variable'"
              class="w-full min-w-0"
              :class="isMissingVariable(param) ? 'border-destructive focus:ring-destructive' : ''"
              :model-value="isMissingVariable(param) ? '' : param.variableName || ''"
              :options="variableSelectOptions"
              :placeholder="
                isMissingVariable(param)
                  ? `变量「${param.variableName}」不存在，请重选`
                  : variableSelectOptions.length > 0
                    ? '选择全局变量...'
                    : '请先添加全局变量或日期组件'
              "
              @update:model-value="handleSelectParamVariable(param, String($event))"
            />
            <Input
              v-else
              class="h-7 w-full font-mono text-xs"
              :model-value="param.staticValue || ''"
              :placeholder="param.staticType === 'json' ? '[1, 2]' : '静态值'"
              @update:model-value="param.staticValue = String($event); emit('change')"
            />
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
