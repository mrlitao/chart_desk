<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, shallowRef, nextTick } from 'vue'
import * as monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker&inline'
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker&inline'
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker&inline'
import { Code2, Maximize2, Wand2, Copy, Check } from 'lucide-vue-next'
import Dialog from '@/components/ui/Dialog.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import { useThemeMode } from '@/composables/useThemeMode'
import {
  formatRelaxedObjectCode,
  parseRelaxedObject,
  stringifyJsObject
} from '@/utils/jsObjectCodec'

export interface MonacoCodeEditorProps {
  modelValue?: string
  /**
   * Optional reactive JS Object / Array value binding (`v-model:objectValue`).
   * When provided (or when language is 'json' / 'object'), automatically formats
   * single-word object keys without quotes and string values with double quotes,
   * while accepting unquoted keys, single quotes, or double quotes during editing.
   */
  objectValue?: unknown
  language?: 'json' | 'object' | 'javascript' | 'typescript' | 'html'
  height?: string
  readOnly?: boolean
  minimap?: boolean
  theme?: 'vs-dark' | 'vs'
  /**
   * When true (default for 'json' / 'object'), defaults to unquoted single-word keys
   * and double-quoted string values, and uses Monaco's JavaScript language service
   * so unquoted keys and single/double quotes never trigger false JSON syntax errors.
   */
  unquotedKeyPreset?: boolean
  /**
   * When false (default in sidebar inspector), renders a structure preview card
   * with a hover mask that opens a full Monaco modal when clicked.
   * When true, renders the interactive Monaco editor directly.
   */
  direct?: boolean
  title?: string
}

const props = withDefaults(defineProps<MonacoCodeEditorProps>(), {
  modelValue: '',
  language: 'json',
  height: '130px',
  readOnly: false,
  minimap: false,
  unquotedKeyPreset: true,
  direct: false,
  title: 'VS Code Monaco 代码编辑器'
})

const { isDark } = useThemeMode()
const resolvedMonacoTheme = computed<'vs-dark' | 'vs'>(() => {
  return props.theme ?? (isDark.value ? 'vs-dark' : 'vs')
})

const isObjectLiteralMode = computed(() => {
  return (
    props.objectValue !== undefined ||
    ((props.language === 'json' || props.language === 'object') && props.unquotedKeyPreset)
  )
})

const resolvedMonacoLanguage = computed(() => {
  if (props.language === 'object') return 'json'
  return props.language || 'json'
})

const displayLanguageBadge = computed(() => {
  return (props.language || 'json').toUpperCase()
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'update:objectValue', value: any): void
  (e: 'change', value: string): void
}>()

const containerRef = ref<HTMLElement | null>(null)
const modalContainerRef = ref<HTMLElement | null>(null)
const editorInstance = shallowRef<monaco.editor.IStandaloneCodeEditor | null>(null)
const modalEditorInstance = shallowRef<monaco.editor.IStandaloneCodeEditor | null>(null)

const isModalOpen = ref(false)
const draftValue = ref('')
const modalParseError = ref<string | null>(null)
const copied = ref(false)
let isInternalChange = false
let monacoDefaultsConfigured = false

function ensureMonacoWorkers() {
  const globalScope = globalThis as unknown as {
    MonacoEnvironment?: monaco.Environment
  }
  if (!globalScope.MonacoEnvironment) {
    globalScope.MonacoEnvironment = {
      getWorker(_: string, label: string) {
        if (label === 'json') {
          return new jsonWorker()
        }
        if (label === 'typescript' || label === 'javascript') {
          return new tsWorker()
        }
        return new editorWorker()
      }
    }
  }
  if (!monacoDefaultsConfigured) {
    monacoDefaultsConfigured = true
    try {
      const jsonLang = (monaco.languages as any).json
      jsonLang?.jsonDefaults?.setDiagnosticsOptions({
        validate: false,
        allowComments: true,
        trailingCommas: 'ignore'
      })
      const tsLang = (monaco.languages as any).typescript
      tsLang?.javascriptDefaults?.setDiagnosticsOptions({
        noSemanticValidation: true,
        noSyntaxValidation: false
      })
    } catch {
      // ignore if language defaults unavailable
    }
  }
}

function getNormalizedDisplayCode(): string {
  if (props.objectValue !== undefined) {
    return stringifyJsObject(props.objectValue, 2)
  }
  const raw = props.modelValue ?? ''
  if (isObjectLiteralMode.value && raw.trim()) {
    return formatRelaxedObjectCode(raw, 2)
  }
  return raw
}

function prepareEditorCode(code: string): string {
  if (!isObjectLiteralMode.value) return code
  const formatted = formatRelaxedObjectCode(code, 2)
  return formatted
}

function createMonacoInDom(
  dom: HTMLElement,
  initialValue: string,
  readOnly: boolean,
  onChangeCallback?: (val: string) => void
): monaco.editor.IStandaloneCodeEditor {
  ensureMonacoWorkers()
  const editor = monaco.editor.create(dom, {
    value: initialValue,
    language: resolvedMonacoLanguage.value,
    theme: resolvedMonacoTheme.value,
    readOnly,
    automaticLayout: true,
    minimap: { enabled: props.minimap },
    fontSize: 14,
    lineHeight: 20,
    tabSize: 2,
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    lineNumbersMinChars: 3,
    folding: true,
    padding: { top: 10, bottom: 10 },
    scrollbar: {
      verticalScrollbarSize: 6,
      horizontalScrollbarSize: 6
    }
  })

  if (onChangeCallback) {
    editor.onDidChangeModelContent(() => {
      onChangeCallback(editor.getValue())
    })
  }

  return editor
}

// Structure summary for sidebar preview card
const structurePreviewText = computed(() => {
  const raw = getNormalizedDisplayCode().trim()
  if (!raw) return '// 暂无代码内容，点击激活编辑窗口'
  const lines = raw.split('\n')
  if (lines.length <= 12) return raw
  return lines.slice(0, 12).join('\n') + `\n// ... (共 ${lines.length} 行，点击展开完整代码)`
})

const lineCount = computed(() => {
  const raw = getNormalizedDisplayCode().trim()
  return raw ? raw.split('\n').length : 0
})

function emitParsedUpdate(rawCode: string): boolean {
  if (isObjectLiteralMode.value) {
    try {
      const parsed = parseRelaxedObject(rawCode)
      const normalized = stringifyJsObject(parsed, 2)
      modalParseError.value = null
      emit('update:objectValue', parsed)
      emit('update:modelValue', normalized)
      emit('change', normalized)
      return true
    } catch (err) {
      modalParseError.value = err instanceof Error ? err.message : '对象语法解析错误'
      // Still emit raw string for callers handling custom validation
      emit('update:modelValue', rawCode)
      emit('change', rawCode)
      return false
    }
  }
  modalParseError.value = null
  emit('update:modelValue', rawCode)
  emit('change', rawCode)
  return true
}

onMounted(() => {
  if (props.direct && containerRef.value) {
    editorInstance.value = createMonacoInDom(
      containerRef.value,
      prepareEditorCode(getNormalizedDisplayCode()),
      props.readOnly,
      (val) => {
        isInternalChange = true
        emitParsedUpdate(val)
        queueMicrotask(() => {
          isInternalChange = false
        })
      }
    )
  }
})

watch(
  () => [props.modelValue, props.objectValue],
  () => {
    if (isInternalChange) return
    const nextCode = prepareEditorCode(getNormalizedDisplayCode())
    if (editorInstance.value && editorInstance.value.getValue() !== nextCode) {
      editorInstance.value.setValue(nextCode)
    }
  },
  { deep: true }
)

watch(resolvedMonacoTheme, (nextTheme) => {
  monaco.editor.setTheme(nextTheme)
})

watch(resolvedMonacoLanguage, (newLang) => {
  if (!newLang) return
  const m1 = editorInstance.value?.getModel()
  if (m1) monaco.editor.setModelLanguage(m1, newLang)
  const m2 = modalEditorInstance.value?.getModel()
  if (m2) monaco.editor.setModelLanguage(m2, newLang)
})

async function openEditorModal() {
  draftValue.value = prepareEditorCode(getNormalizedDisplayCode())
  modalParseError.value = null
  isModalOpen.value = true
  await nextTick()
  if (modalContainerRef.value) {
    modalEditorInstance.value?.dispose()
    modalEditorInstance.value = createMonacoInDom(
      modalContainerRef.value,
      draftValue.value,
      props.readOnly,
      (val) => {
        draftValue.value = val
        if (isObjectLiteralMode.value && val.trim()) {
          try {
            parseRelaxedObject(val)
            modalParseError.value = null
          } catch (err) {
            modalParseError.value = err instanceof Error ? err.message : '对象语法错误'
          }
        } else {
          modalParseError.value = null
        }
      }
    )
  }
}

function closeEditorModal() {
  modalEditorInstance.value?.dispose()
  modalEditorInstance.value = null
  modalParseError.value = null
  isModalOpen.value = false
}

function applyModalChanges() {
  if (!props.readOnly) {
    if (isObjectLiteralMode.value) {
      try {
        const parsed = parseRelaxedObject(draftValue.value)
        const normalized = stringifyJsObject(parsed, 2)
        modalParseError.value = null
        emit('update:objectValue', parsed)
        emit('update:modelValue', normalized)
        emit('change', normalized)
      } catch (err) {
        modalParseError.value = err instanceof Error ? err.message : '对象语法解析错误，请检查括号或引号'
        return
      }
    } else {
      emit('update:modelValue', draftValue.value)
      emit('change', draftValue.value)
    }
  }
  closeEditorModal()
}

function formatDocument() {
  const activeEditor = modalEditorInstance.value || editorInstance.value
  if (!activeEditor) return
  if (isObjectLiteralMode.value) {
    const current = activeEditor.getValue()
    try {
      const parsed = parseRelaxedObject(current)
      const formatted = stringifyJsObject(parsed, 2)
      activeEditor.setValue(formatted)
      draftValue.value = formatted
      modalParseError.value = null
      return
    } catch (err) {
      modalParseError.value = err instanceof Error ? err.message : '格式化失败：语法错误'
    }
  }
  activeEditor.getAction('editor.action.formatDocument')?.run()
}

async function copyModalCode() {
  try {
    const text = modalEditorInstance.value ? modalEditorInstance.value.getValue() : props.modelValue
    await navigator.clipboard.writeText(text || '')
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    // ignore
  }
}

watch(isModalOpen, (open) => {
  if (!open && modalEditorInstance.value) {
    modalEditorInstance.value.dispose()
    modalEditorInstance.value = null
  }
})

defineExpose({
  formatDocument,
  openEditorModal,
  getEditor: () => editorInstance.value || modalEditorInstance.value
})

onBeforeUnmount(() => {
  editorInstance.value?.dispose()
  editorInstance.value = null
  modalEditorInstance.value?.dispose()
  modalEditorInstance.value = null
})
</script>

<template>
  <!-- Mode 1: Direct interactive Monaco Editor (used inside modals) -->
  <div
    v-if="props.direct"
    class="relative w-full overflow-hidden rounded-md border border-border bg-[#1e1e1e]"
    :style="{ height: props.height }"
  >
    <div ref="containerRef" class="h-full w-full" />
  </div>

  <!-- Mode 2: Sidebar Structure Preview with Hover Mask -> Click to Open Modal -->
  <div v-else class="w-full">
    <div
      class="group relative w-full cursor-pointer overflow-hidden rounded-md border border-border bg-[#18181b] transition-colors hover:border-primary/70"
      :style="{ maxHeight: props.height }"
      @click="openEditorModal"
    >
      <!-- Top Mini Structure Header -->
      <div class="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-2.5 py-1 text-xs text-zinc-400">
        <span class="flex items-center gap-1.5 font-mono">
          <Code2 class="h-3.5 w-3.5 text-primary" />
          <span class="uppercase">{{ displayLanguageBadge }}</span>
          <span>· {{ lineCount }} 行结构预览</span>
        </span>
        <span class="text-[11px] text-zinc-500">只读结构</span>
      </div>

      <!-- Code Structure Outline -->
      <pre class="overflow-hidden p-2.5 font-mono text-xs leading-relaxed text-zinc-300">{{ structurePreviewText }}</pre>

      <!-- Hover Mask Overlay -->
      <div
        class=" absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/70 opacity-0 backdrop-blur-[2px] transition-opacity duration-150 group-hover:opacity-100"
      >
        <div class="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-lg">
          <Maximize2 class="h-3.5 w-3.5" />
          <span>{{ props.readOnly ? '点击激活窗口查看完整代码' : '点击激活窗口进行键入编辑' }}</span>
        </div>
        <span class="text-xs text-zinc-300">VS Code Monaco 核心代码引擎</span>
      </div>
    </div>

    <!-- Popup Code Editor Dialog -->
    <Dialog
      v-model:open="isModalOpen"
      :title="props.title"
      max-width-class="max-w-4xl"
      :close-on-backdrop="false"
    >
      <template #default="{ isScreenFull }">
        <div class="space-y-3" :class="isScreenFull ? 'flex-1 flex flex-col h-full overflow-hidden' : ''">
          <div class="flex items-center justify-between shrink-0 flex-wrap gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <Badge variant="default" class="uppercase font-mono">{{ displayLanguageBadge }}</Badge>
              <Badge v-if="props.readOnly" variant="secondary">只读模式</Badge>
            </div>
            <div class="flex items-center gap-2">
              <Button v-if="!props.readOnly" variant="outline" size="sm" @click="formatDocument">
                <Wand2 class="h-3.5 w-3.5" />
                <span>格式化代码</span>
              </Button>
              <Button variant="secondary" size="sm" @click="copyModalCode">
                <Check v-if="copied" class="h-3.5 w-3.5 text-[#22C55E]" />
                <Copy v-else class="h-3.5 w-3.5" />
                <span>{{ copied ? '已复制' : '复制代码' }}</span>
              </Button>
            </div>
          </div>

          <div
            class="relative w-full overflow-hidden rounded-md border border-border bg-[#1e1e1e]"
            :class="isScreenFull ? 'flex-1 h-full' : 'h-[460px]'"
          >
            <div ref="modalContainerRef" class="h-full w-full" />
          </div>

          <p v-if="modalParseError" class="text-xs text-destructive font-mono shrink-0">
            {{ modalParseError }}
          </p>
        </div>
      </template>

      <template #footer>
        <Button variant="outline" size="sm" @click="closeEditorModal">
          {{ props.readOnly ? '关闭窗口' : '取消' }}
        </Button>
        <Button v-if="!props.readOnly" variant="default" size="sm" @click="applyModalChanges">
          应用并保存代码
        </Button>
      </template>
    </Dialog>
  </div>
</template>
