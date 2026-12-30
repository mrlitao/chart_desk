<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { toPng } from 'html-to-image'
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Grid,
  Copy,
  ClipboardPaste,
  Trash2,
  MousePointer,
  Hand,
  Maximize,
  BringToFront,
  SendToBack,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  EyeOff,
  CheckSquare,
  Keyboard
} from 'lucide-vue-next'
import AlignmentButtonGroup from './AlignmentButtonGroup.vue'
import { resolveDimensionPx, resolveElementUnitPx, pxDeltaToUnit } from '@/utils/unit'
import { isLightHexColor } from '@/utils/color'
import { useThemeMode } from '@/composables/useThemeMode'
import ElementNodeView from '@/components/renderer/ElementNodeView.vue'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Dialog from '@/components/ui/Dialog.vue'
import { toBorderDataVConfig } from '@/core/elements/DataVElement'
import type { CenterCanvasProps, PointerToolMode, ResizeDir } from './types'

export type { CenterCanvasProps, PointerToolMode }

const props = defineProps<CenterCanvasProps>()
const { isDark } = useThemeMode()
const gridDotColor = computed(() => {
  const bg = props.engine.canvas.backgroundColor?.trim()
  const isLight = bg && bg !== 'transparent' ? isLightHexColor(bg) : !isDark.value
  return isLight ? 'rgba(15, 23, 42, 0.35)' : 'rgba(255, 255, 255, 0.45)'
})
const emit = defineEmits<{
  (e: 'change'): void
}>()

const toolMode = ref<PointerToolMode>('select')
const isSpacePressed = ref(false)
const isPanning = ref(false)

const scale = ref(0.75)
const panX = ref(0)
const panY = ref(0)

const stageWrapperRef = ref<HTMLElement | null>(null)
const canvasStageRef = ref<HTMLElement | null>(null)

const effectiveToolMode = computed<PointerToolMode>(() => {
  return isSpacePressed.value ? 'hand' : toolMode.value
})

// Marquee box selection state
const marquee = ref<{
  active: boolean
  startX: number
  startY: number
  currentX: number
  currentY: number
}>({
  active: false,
  startX: 0,
  startY: 0,
  currentX: 0,
  currentY: 0
})

// Alignment guide lines shown while dragging
const guideLines = ref<{ vertical: number[]; horizontal: number[] }>({
  vertical: [],
  horizontal: []
})

// Right-click context menu state
const contextMenu = ref<{
  visible: boolean
  x: number
  y: number
  canvasX: number
  canvasY: number
  targetType: 'element' | 'canvas'
}>({
  visible: false,
  x: 0,
  y: 0,
  canvasX: 0,
  canvasY: 0,
  targetType: 'canvas'
})

const resizeDirs: ResizeDir[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

const selectionBadgeText = computed(() => {
  const count = props.engine.selection.selectedIds.length
  if (count === 0) return ''
  if (count === 1) {
    const el = props.engine.activeSingleElement
    return el?.name || '单组件'
  }
  return `已选 ${count} 项`
})

const canvasBackgroundStyle = computed(() => {
  const c = props.engine.canvas
  return {
    width: `${c.width}${c.widthUnit || 'px'}`,
    height: `${c.height}${c.heightUnit || 'px'}`,
    transform: `translate(${panX.value}px, ${panY.value}px) scale(${scale.value})`,
    transformOrigin: '0 0',
    backgroundColor: c.backgroundColor || '#09090b',
    backgroundImage: c.backgroundImage ? `url(${JSON.stringify(c.backgroundImage)})` : undefined,
    backgroundSize: c.backgroundSize || 'cover',
    backgroundPosition: 'center'
  }
})

const canvasBorderDatavConfig = computed(() =>
  toBorderDataVConfig(props.engine.canvas.borderConfig)
)

const canvasBorderPaddingStyle = computed(() => {
  const bc = props.engine.canvas.borderConfig
  if (!bc || !bc.variant) return {}
  return {
    paddingTop: `${bc.paddingTop ?? 0}px`,
    paddingRight: `${bc.paddingRight ?? 0}px`,
    paddingBottom: `${bc.paddingBottom ?? 0}px`,
    paddingLeft: `${bc.paddingLeft ?? 0}px`
  }
})

const viewportCursorClass = computed(() => {
  if (isPanning.value) return 'cursor-grabbing'
  if (effectiveToolMode.value === 'hand') return 'cursor-grab'
  return 'cursor-default'
})

const marqueeRect = computed(() => {
  if (!marquee.value.active) return null
  const x = Math.min(marquee.value.startX, marquee.value.currentX)
  const y = Math.min(marquee.value.startY, marquee.value.currentY)
  const width = Math.abs(marquee.value.currentX - marquee.value.startX)
  const height = Math.abs(marquee.value.currentY - marquee.value.startY)
  return { x, y, width, height }
})

function clampScale(val: number): number {
  if (!Number.isFinite(val)) return 1
  return Math.max(0.25, Math.min(2.5, Number(val.toFixed(2))))
}

function getCanvasPixelSize(): { width: number; height: number } {
  const stage = canvasStageRef.value
  if (stage && stage.offsetWidth > 0 && stage.offsetHeight > 0) {
    return { width: stage.offsetWidth, height: stage.offsetHeight }
  }
  const c = props.engine.canvas
  const wrapW = stageWrapperRef.value?.clientWidth || window.innerWidth
  const wrapH = stageWrapperRef.value?.clientHeight || window.innerHeight
  return {
    width: resolveDimensionPx(c.width, c.widthUnit, wrapW, window.innerWidth, window.innerHeight, 'x'),
    height: resolveDimensionPx(c.height, c.heightUnit, wrapH, window.innerWidth, window.innerHeight, 'y')
  }
}

function centerCanvasAtScale(nextScale: number) {
  scale.value = clampScale(nextScale)
  if (!stageWrapperRef.value) {
    panX.value = 24
    panY.value = 24
    return
  }
  const vw = stageWrapperRef.value.clientWidth
  const vh = stageWrapperRef.value.clientHeight
  const { width: rawW, height: rawH } = getCanvasPixelSize()
  const cw = rawW * scale.value
  const ch = rawH * scale.value
  panX.value = Math.round((vw - cw) / 2)
  panY.value = Math.round((vh - ch) / 2)
}

function zoomIn() {
  centerCanvasAtScale(scale.value + 0.1)
}

function zoomOut() {
  centerCanvasAtScale(scale.value - 0.1)
}

function zoomTo100() {
  centerCanvasAtScale(1.0)
}

function fitToViewport() {
  if (!stageWrapperRef.value) {
    scale.value = 0.75
    panX.value = 24
    panY.value = 24
    return
  }
  const pad = 48
  const availW = Math.max(200, stageWrapperRef.value.clientWidth - pad)
  const availH = Math.max(200, stageWrapperRef.value.clientHeight - pad)
  const { width: rawW, height: rawH } = getCanvasPixelSize()
  const ratioW = availW / rawW
  const ratioH = availH / rawH
  const fitted = clampScale(Math.min(ratioW, ratioH, 1.5))
  centerCanvasAtScale(fitted)
}

// Mouse wheel zoom centered around cursor
function handleWheel(event: WheelEvent) {
  closeContextMenu()
  if (!stageWrapperRef.value) return

  const rect = stageWrapperRef.value.getBoundingClientRect()
  const mouseX = event.clientX - rect.left
  const mouseY = event.clientY - rect.top

  const prevScale = scale.value
  const delta = event.deltaY < 0 ? 0.08 : -0.08
  const nextScale = clampScale(prevScale + delta)
  if (nextScale === prevScale) return

  // Keep point under mouse fixed while scaling
  const ratio = nextScale / prevScale
  panX.value = Math.round(mouseX - (mouseX - panX.value) * ratio)
  panY.value = Math.round(mouseY - (mouseY - panY.value) * ratio)
  scale.value = nextScale
}

function snapValue(val: number): number {
  if (props.engine.canvas.layoutMode !== 'grid') return Math.round(val)
  const step = Math.max(4, props.engine.canvas.gridSize || 30)
  return Math.round(val / step) * step
}

function clientToCanvasCoords(clientX: number, clientY: number): { x: number; y: number } {
  if (!canvasStageRef.value) return { x: 0, y: 0 }
  const rect = canvasStageRef.value.getBoundingClientRect()
  return {
    x: (clientX - rect.left) / scale.value,
    y: (clientY - rect.top) / scale.value
  }
}

function startPanDrag(event: MouseEvent) {
  isPanning.value = true
  const startX = event.clientX
  const startY = event.clientY
  const origPanX = panX.value
  const origPanY = panY.value

  const onMouseMove = (moveEvt: MouseEvent) => {
    panX.value = Math.round(origPanX + (moveEvt.clientX - startX))
    panY.value = Math.round(origPanY + (moveEvt.clientY - startY))
  }

  trackWindowPointer(onMouseMove, () => {
    isPanning.value = false
  })
}

// Viewport outer wrapper mousedown (always allows panning or deselecting)
function handleViewportMouseDown(event: MouseEvent) {
  closeContextMenu()
  if (event.button === 1 || (event.button === 0 && effectiveToolMode.value === 'hand')) {
    event.preventDefault()
    startPanDrag(event)
    return
  }
  if (event.button === 0 && event.target === stageWrapperRef.value) {
    // Dragging the outer gray area around the canvas pans the canvas; simple click selects canvas
    const startX = event.clientX
    const startY = event.clientY
    const origPanX = panX.value
    const origPanY = panY.value
    let moved = false

    const onMouseMove = (moveEvt: MouseEvent) => {
      const dx = moveEvt.clientX - startX
      const dy = moveEvt.clientY - startY
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        moved = true
        isPanning.value = true
      }
      if (moved) {
        panX.value = Math.round(origPanX + dx)
        panY.value = Math.round(origPanY + dy)
      }
    }

    trackWindowPointer(onMouseMove, () => {
      isPanning.value = false
      if (!moved) {
        props.engine.selection.selectCanvas()
        emit('change')
      }
    })
  }
}

// Canvas stage mousedown (Pan in Hand mode, or Marquee box-select in Select mode)
function handleStageMouseDown(event: MouseEvent) {
  closeContextMenu()
  if (event.button === 1 || (event.button === 0 && effectiveToolMode.value === 'hand')) {
    event.preventDefault()
    event.stopPropagation()
    startPanDrag(event)
    return
  }
  if (event.button !== 0) return

  const pt = clientToCanvasCoords(event.clientX, event.clientY)
  marquee.value = {
    active: true,
    startX: pt.x,
    startY: pt.y,
    currentX: pt.x,
    currentY: pt.y
  }

  const onMouseMove = (moveEvt: MouseEvent) => {
    const cur = clientToCanvasCoords(moveEvt.clientX, moveEvt.clientY)
    marquee.value.currentX = cur.x
    marquee.value.currentY = cur.y
  }

  const onMouseUp = () => {
    const rect = marqueeRect.value
    marquee.value.active = false

    if (!rect || (rect.width < 6 && rect.height < 6)) {
      props.engine.selection.selectCanvas()
      emit('change')
      return
    }

    const canvasPx = getCanvasPixelSize()
    const hitIds = props.engine.canvas.elements
      .filter((el) => {
        if (!el.frame.visible) return false
        const ex1 = resolveElementUnitPx(
          el.frame.x,
          el.frame.xUnit,
          canvasPx.width,
          window.innerWidth,
          window.innerHeight
        )
        const ey1 = resolveElementUnitPx(
          el.frame.y,
          el.frame.yUnit,
          canvasPx.height,
          window.innerWidth,
          window.innerHeight
        )
        const ew = resolveElementUnitPx(
          el.frame.width,
          el.frame.widthUnit,
          canvasPx.width,
          window.innerWidth,
          window.innerHeight
        )
        const eh = resolveElementUnitPx(
          el.frame.height,
          el.frame.heightUnit,
          canvasPx.height,
          window.innerWidth,
          window.innerHeight
        )
        const ex2 = ex1 + ew
        const ey2 = ey1 + eh
        const rx2 = rect.x + rect.width
        const ry2 = rect.y + rect.height
        return ex1 < rx2 && ex2 > rect.x && ey1 < ry2 && ey2 > rect.y
      })
      .map((el) => el.id)

    if (hitIds.length > 0) {
      props.engine.selection.selectMultiple(hitIds)
    } else {
      props.engine.selection.selectCanvas()
    }
    emit('change')
  }

  trackWindowPointer(onMouseMove, onMouseUp)
}

// Element click / drag move
function handleElementMouseDown(event: MouseEvent, elementId: string) {
  closeContextMenu()

  // In hand mode or middle click, pan the whole canvas instead of moving the element
  if (event.button === 1 || (event.button === 0 && effectiveToolMode.value === 'hand')) {
    event.preventDefault()
    event.stopPropagation()
    startPanDrag(event)
    return
  }

  if (event.button !== 0) return
  event.stopPropagation()

  const isMultiKey = event.shiftKey || event.ctrlKey || event.metaKey
  if (isMultiKey) {
    props.engine.selection.toggleSelection(elementId)
    emit('change')
    return
  }

  if (!props.engine.selection.isSelected(elementId)) {
    props.engine.selection.selectSingle(elementId)
    emit('change')
  }

  const selected = props.engine.selectedElements.filter((el) => !el.frame.locked)
  if (selected.length === 0) return

  const startClientX = event.clientX
  const startClientY = event.clientY
  const initialPositions = selected.map((el) => ({
    el,
    x: el.frame.x,
    y: el.frame.y
  }))

  const otherElements = props.engine.canvas.elements.filter(
    (el) => !props.engine.selection.isSelected(el.id) && el.frame.visible
  )

  const canvasPx = getCanvasPixelSize()
  let hasMoved = false

  const onMouseMove = (moveEvt: MouseEvent) => {
    const dx = (moveEvt.clientX - startClientX) / scale.value
    const dy = (moveEvt.clientY - startClientY) / scale.value
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && !hasMoved) return
    hasMoved = true

    const vGuides: number[] = []
    const hGuides: number[] = []

    for (const item of initialPositions) {
      const isXPx = !item.el.frame.xUnit || item.el.frame.xUnit === 'px'
      const isYPx = !item.el.frame.yUnit || item.el.frame.yUnit === 'px'
      const ux = pxDeltaToUnit(dx, item.el.frame.xUnit, canvasPx.width, window.innerWidth, window.innerHeight)
      const uy = pxDeltaToUnit(dy, item.el.frame.yUnit, canvasPx.height, window.innerWidth, window.innerHeight)
      let nextX = isXPx ? snapValue(item.x + ux) : Math.round((item.x + ux) * 100) / 100
      let nextY = isYPx ? snapValue(item.y + uy) : Math.round((item.y + uy) * 100) / 100

      if (selected.length === 1) {
        const cw = canvasPx.width
        const ch = canvasPx.height
        const elW = resolveElementUnitPx(
          item.el.frame.width,
          item.el.frame.widthUnit,
          cw,
          window.innerWidth,
          window.innerHeight
        )
        const elH = resolveElementUnitPx(
          item.el.frame.height,
          item.el.frame.heightUnit,
          ch,
          window.innerWidth,
          window.innerHeight
        )
        const elX = resolveElementUnitPx(
          nextX,
          item.el.frame.xUnit,
          cw,
          window.innerWidth,
          window.innerHeight
        )
        const elY = resolveElementUnitPx(
          nextY,
          item.el.frame.yUnit,
          ch,
          window.innerWidth,
          window.innerHeight
        )
        const midX = elX + elW / 2
        const midY = elY + elH / 2

        if (Math.abs(midX - cw / 2) < 5) {
          const snappedXPx = cw / 2 - elW / 2
          nextX = isXPx
            ? Math.round(snappedXPx)
            : Math.round(
                pxDeltaToUnit(snappedXPx, item.el.frame.xUnit, cw, window.innerWidth, window.innerHeight) * 100
              ) / 100
          vGuides.push(cw / 2)
        }
        if (Math.abs(midY - ch / 2) < 5) {
          const snappedYPx = ch / 2 - elH / 2
          nextY = isYPx
            ? Math.round(snappedYPx)
            : Math.round(
                pxDeltaToUnit(snappedYPx, item.el.frame.yUnit, ch, window.innerWidth, window.innerHeight) * 100
              ) / 100
          hGuides.push(ch / 2)
        }

        for (const other of otherElements) {
          const otherX = resolveElementUnitPx(
            other.frame.x,
            other.frame.xUnit,
            cw,
            window.innerWidth,
            window.innerHeight
          )
          const otherY = resolveElementUnitPx(
            other.frame.y,
            other.frame.yUnit,
            ch,
            window.innerWidth,
            window.innerHeight
          )
          if (Math.abs(elX - otherX) < 5) {
            nextX = isXPx
              ? Math.round(otherX)
              : Math.round(
                  pxDeltaToUnit(otherX, item.el.frame.xUnit, cw, window.innerWidth, window.innerHeight) * 100
                ) / 100
            vGuides.push(otherX)
          }
          if (Math.abs(elY - otherY) < 5) {
            nextY = isYPx
              ? Math.round(otherY)
              : Math.round(
                  pxDeltaToUnit(otherY, item.el.frame.yUnit, ch, window.innerWidth, window.innerHeight) * 100
                ) / 100
            hGuides.push(otherY)
          }
          const otherW = resolveElementUnitPx(
            other.frame.width,
            other.frame.widthUnit,
            cw,
            window.innerWidth,
            window.innerHeight
          )
          const otherH = resolveElementUnitPx(
            other.frame.height,
            other.frame.heightUnit,
            ch,
            window.innerWidth,
            window.innerHeight
          )
          const otherRight = otherX + otherW
          const otherBottom = otherY + otherH
          const elRight = elX + elW
          const elBottom = elY + elH
          if (Math.abs(elRight - otherRight) < 5) {
            const snappedXPx = otherRight - elW
            nextX = isXPx
              ? Math.round(snappedXPx)
              : Math.round(
                  pxDeltaToUnit(snappedXPx, item.el.frame.xUnit, cw, window.innerWidth, window.innerHeight) * 100
                ) / 100
            vGuides.push(otherRight)
          }
          if (Math.abs(elBottom - otherBottom) < 5) {
            const snappedYPx = otherBottom - elH
            nextY = isYPx
              ? Math.round(snappedYPx)
              : Math.round(
                  pxDeltaToUnit(snappedYPx, item.el.frame.yUnit, ch, window.innerWidth, window.innerHeight) * 100
                ) / 100
            hGuides.push(otherBottom)
          }
        }
      }

      item.el.setPosition(nextX, nextY)
    }

    guideLines.value = { vertical: vGuides, horizontal: hGuides }
    emit('change')
  }

  trackWindowPointer(onMouseMove, () => {
    guideLines.value = { vertical: [], horizontal: [] }
    if (hasMoved) {
      emit('change')
    }
  })
}

// 8-direction resize handle drag
function handleResizeMouseDown(event: MouseEvent, elementId: string, dir: ResizeDir) {
  event.stopPropagation()
  event.preventDefault()

  const el = props.engine.canvas.getElementById(elementId)
  if (!el || el.frame.locked) return

  const startX = event.clientX
  const startY = event.clientY
  const orig = { ...el.frame }
  const canvasPx = getCanvasPixelSize()
  const isWPx = !orig.widthUnit || orig.widthUnit === 'px'
  const isHPx = !orig.heightUnit || orig.heightUnit === 'px'
  const minW = isWPx ? 20 : 1
  const minH = isHPx ? 20 : 1

  const onMouseMove = (moveEvt: MouseEvent) => {
    const dxPx = (moveEvt.clientX - startX) / scale.value
    const dyPx = (moveEvt.clientY - startY) / scale.value
    const dw = pxDeltaToUnit(dxPx, orig.widthUnit, canvasPx.width, window.innerWidth, window.innerHeight)
    const dh = pxDeltaToUnit(dyPx, orig.heightUnit, canvasPx.height, window.innerWidth, window.innerHeight)

    let nx = orig.x
    let ny = orig.y
    let nw = orig.width
    let nh = orig.height

    if (dir.includes('e')) {
      const rawW = isWPx ? snapValue(orig.width + dw) : Math.round((orig.width + dw) * 100) / 100
      nw = Math.max(minW, rawW)
    }
    if (dir.includes('s')) {
      const rawH = isHPx ? snapValue(orig.height + dh) : Math.round((orig.height + dh) * 100) / 100
      nh = Math.max(minH, rawH)
    }
    if (dir.includes('w')) {
      const rawW = isWPx ? snapValue(orig.width - dw) : Math.round((orig.width - dw) * 100) / 100
      const clampedW = Math.max(minW, rawW)
      const appliedDxPx = resolveElementUnitPx(
        orig.width - clampedW,
        orig.widthUnit,
        canvasPx.width,
        window.innerWidth,
        window.innerHeight
      )
      const isXPx = !orig.xUnit || orig.xUnit === 'px'
      const rawX = orig.x + pxDeltaToUnit(appliedDxPx, orig.xUnit, canvasPx.width, window.innerWidth, window.innerHeight)
      nx = isXPx ? Math.round(rawX) : Math.round(rawX * 100) / 100
      nw = clampedW
    }
    if (dir.includes('n')) {
      const rawH = isHPx ? snapValue(orig.height - dh) : Math.round((orig.height - dh) * 100) / 100
      const clampedH = Math.max(minH, rawH)
      const appliedDyPx = resolveElementUnitPx(
        orig.height - clampedH,
        orig.heightUnit,
        canvasPx.height,
        window.innerWidth,
        window.innerHeight
      )
      const isYPx = !orig.yUnit || orig.yUnit === 'px'
      const rawY = orig.y + pxDeltaToUnit(appliedDyPx, orig.yUnit, canvasPx.height, window.innerWidth, window.innerHeight)
      ny = isYPx ? Math.round(rawY) : Math.round(rawY * 100) / 100
      nh = clampedH
    }

    el.setPosition(nx, ny)
    el.setSize(nw, nh)
    emit('change')
  }

  trackWindowPointer(onMouseMove, () => {
    emit('change')
  })
}

function handleDrop(event: DragEvent) {
  event.preventDefault()
  const presetKey = event.dataTransfer?.getData('application/x-chartdesk-preset')
  if (!presetKey) return
  const pt = clientToCanvasCoords(event.clientX, event.clientY)
  const preset = props.engine.presets.getPreset(presetKey)
  const offsetX = preset ? preset.defaultSize.width / 2 : 160
  const offsetY = preset ? preset.defaultSize.height / 2 : 100
  props.engine.addElementFromPreset(presetKey, {
    x: Math.max(0, snapValue(pt.x - offsetX)),
    y: Math.max(0, snapValue(pt.y - offsetY))
  })
  emit('change')
}

// Right-click Context Menu Handlers
function handleElementContextMenu(event: MouseEvent, elementId: string) {
  event.preventDefault()
  event.stopPropagation()

  if (!props.engine.selection.isSelected(elementId)) {
    props.engine.selection.selectSingle(elementId)
    emit('change')
  }

  const pt = clientToCanvasCoords(event.clientX, event.clientY)
  contextMenu.value = {
    visible: true,
    x: Math.max(8, Math.min(event.clientX, window.innerWidth - 220)),
    y: Math.max(8, Math.min(event.clientY, window.innerHeight - 360)),
    canvasX: pt.x,
    canvasY: pt.y,
    targetType: 'element'
  }
}

function handleCanvasContextMenu(event: MouseEvent) {
  event.preventDefault()
  const pt = clientToCanvasCoords(event.clientX, event.clientY)
  contextMenu.value = {
    visible: true,
    x: Math.max(8, Math.min(event.clientX, window.innerWidth - 220)),
    y: Math.max(8, Math.min(event.clientY, window.innerHeight - 280)),
    canvasX: pt.x,
    canvasY: pt.y,
    targetType: props.engine.selection.selectedIds.length > 0 ? 'element' : 'canvas'
  }
}

function closeContextMenu() {
  if (contextMenu.value.visible) {
    contextMenu.value.visible = false
  }
}

function doUndo() {
  if (props.engine.undo()) emit('change')
}

function doRedo() {
  if (props.engine.redo()) emit('change')
}

const SHORTCUT_GUIDE_ROWS: [string, string][] = [
  ['鼠标滚轮', '以光标为中心缩放画布'],
  ['空格 + 左键 / H', '抓手平移图纸（V 切回选择）'],
  ['方向键 / Shift+方向键', '微调 1px / 加速 10px'],
  ['Delete / Backspace', '删除选中组件'],
  ['Ctrl+C / Ctrl+V', '复制 / 粘贴'],
  ['Ctrl+D / Ctrl+A', '创建副本 / 全选'],
  ['Ctrl+Z / Ctrl+Shift+Z', '撤销 / 重做 (亦可 Ctrl+Y，全局生效)'],
  ['Ctrl+S', '保存当前图纸 (全局生效)'],
  ['Shift / Ctrl + 点击', '多选组件'],
  ['右键', '图层顺序、复制粘贴、锁定、删除菜单']
]

const shortcutDialogOpen = ref(false)

/**
 * Renders the drawing stage (no selection chrome / grid / guides) to a PNG
 * data URL with a moderate resolution. Transparent canvas backgrounds are preserved.
 */
async function captureThumbnail(maxWidth = 640): Promise<string> {
  const node = canvasStageRef.value
  if (!node) return ''
  const prevSelection = [...props.engine.selection.selectedIds]
  props.engine.selection.selectCanvas()
  await nextTick()
  await new Promise((r) => requestAnimationFrame(() => r(null)))
  try {
    const { width: w, height: h } = getCanvasPixelSize()
    if (w <= 0 || h <= 0) return ''
    return await toPng(node, {
      width: w,
      height: h,
      pixelRatio: Math.min(1, maxWidth / w),
      cacheBust: true,
      style: {
        transform: 'none',
        left: '0',
        top: '0',
        boxShadow: 'none',
        outline: 'none'
      },
      filter: (n) => !(n instanceof HTMLElement && n.dataset.exportIgnore !== undefined)
    })
  } finally {
    props.engine.selection.selectMultiple(prevSelection)
  }
}

defineExpose({ captureThumbnail })

function toggleLockSelected() {
  const els = props.engine.selectedElements
  if (els.length === 0) return
  const nextLocked = !els[0].frame.locked
  for (const el of els) {
    el.frame.locked = nextLocked
  }
  closeContextMenu()
  emit('change')
}

function hideSelected() {
  for (const el of props.engine.selectedElements) {
    el.frame.visible = false
  }
  props.engine.selection.selectCanvas()
  closeContextMenu()
  emit('change')
}

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit'
])

function isInsideModalOrCodeEditor(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('.monaco-editor') || target.closest('[role="dialog"]'))
}

// Check if keyboard event originated inside a text-typing input/textarea/Monaco editor or open modal dialog
function isTextEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (isInsideModalOrCodeEditor(target)) return true
  if (target.isContentEditable) return true
  const tag = target.tagName.toLowerCase()
  if (tag === 'textarea') return true
  if (tag === 'input') {
    const inputType = ((target as HTMLInputElement).type || 'text').toLowerCase()
    return !NON_TEXT_INPUT_TYPES.has(inputType)
  }
  return false
}

function hasSelectedPageText(): boolean {
  const sel = typeof window !== 'undefined' ? window.getSelection() : null
  if (sel && !sel.isCollapsed && sel.toString().length > 0) {
    return true
  }
  const active = typeof document !== 'undefined' ? document.activeElement : null
  if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
    const start = active.selectionStart
    const end = active.selectionEnd
    if (typeof start === 'number' && typeof end === 'number' && end > start) {
      return true
    }
  }
  return false
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.defaultPrevented) return
  // Always let Monaco code editor or open modal dialogs handle their own keyboard events
  if (isInsideModalOrCodeEditor(event.target) || document.querySelector('[role="dialog"]')) return

  // Global Undo / Redo (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y): works globally even right after clicking buttons/controls in right/left panels
  if (event.ctrlKey || event.metaKey) {
    const key = event.key.toLowerCase()
    if (key === 'z') {
      if (isTextEditableTarget(event.target)) return
      event.preventDefault()
      if (event.shiftKey) doRedo()
      else doUndo()
      return
    }
    if (key === 'y') {
      if (isTextEditableTarget(event.target)) return
      event.preventDefault()
      doRedo()
      return
    }
  }

  if (isTextEditableTarget(event.target)) return

  // Hold Space for Hand pan mode
  if (event.code === 'Space') {
    event.preventDefault()
    if (event.target instanceof HTMLElement && event.target.tagName.toLowerCase() === 'button') {
      event.target.blur()
    }
    isSpacePressed.value = true
    return
  }

  // Escape -> close context menu or deselect elements back to canvas
  if (event.key === 'Escape') {
    if (contextMenu.value.visible) {
      closeContextMenu()
      return
    }
    if (props.engine.selection.selectedIds.length > 0) {
      props.engine.selection.selectCanvas()
      emit('change')
      return
    }
  }

  // Tool mode shortcuts: V (Select), H (Hand)
  if (!event.ctrlKey && !event.metaKey && !event.altKey) {
    if (event.key === 'v' || event.key === 'V') {
      toolMode.value = 'select'
      return
    }
    if (event.key === 'h' || event.key === 'H') {
      toolMode.value = 'hand'
      return
    }
  }

  // Delete / Backspace -> remove selected elements
  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (props.engine.selection.selectedIds.length > 0) {
      event.preventDefault()
      props.engine.removeSelectedElements()
      closeContextMenu()
      emit('change')
    }
    return
  }

  // Arrow keys -> move selected elements (Shift + Arrow accelerates by 10px)
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    if (event.target instanceof HTMLElement && event.target.tagName.toLowerCase() === 'select') {
      return
    }
    if (props.engine.selection.selectedIds.length > 0) {
      event.preventDefault()
      const step = event.shiftKey ? 10 : 1
      let dx = 0
      let dy = 0
      if (event.key === 'ArrowLeft') dx = -step
      if (event.key === 'ArrowRight') dx = step
      if (event.key === 'ArrowUp') dy = -step
      if (event.key === 'ArrowDown') dy = step
      props.engine.nudgeSelected(dx, dy)
      emit('change')
    }
    return
  }

  // Ctrl / Cmd shortcuts: Copy (C), Paste (V), Duplicate (D), Select All (A)
  if (event.ctrlKey || event.metaKey) {
    const key = event.key.toLowerCase()
    if (key === 'c') {
      // If user has highlighted any text on the page, let native browser Ctrl+C copy that text
      if (hasSelectedPageText()) return
      if (props.engine.selection.selectedIds.length > 0) {
        event.preventDefault()
        props.engine.copySelected()
      }
    } else if (key === 'v') {
      if (props.engine.clipboard.length > 0) {
        event.preventDefault()
        props.engine.pasteClipboard()
        emit('change')
      }
    } else if (key === 'd') {
      if (props.engine.selection.selectedIds.length > 0) {
        event.preventDefault()
        props.engine.duplicateSelected()
        emit('change')
      }
    } else if (key === 'a') {
      event.preventDefault()
      props.engine.selectAll()
      emit('change')
    }
  }
}

function handleKeyUp(event: KeyboardEvent) {
  if (event.code === 'Space') {
    isSpacePressed.value = false
  }
}

function handleWindowBlur() {
  isSpacePressed.value = false
  isPanning.value = false
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  window.addEventListener('blur', handleWindowBlur)
  // Auto fit canvas on initial mount
  requestAnimationFrame(() => {
    fitToViewport()
  })
})

const activePointerCleanups = new Set<() => void>()

function trackWindowPointer(
  onMove: (e: MouseEvent) => void,
  onUp: (e: MouseEvent) => void
): () => void {
  const cleanup = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', handleUp)
    activePointerCleanups.delete(cleanup)
  }
  const handleUp = (e: MouseEvent) => {
    cleanup()
    onUp(e)
  }
  activePointerCleanups.add(cleanup)
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', handleUp)
  return cleanup
}

onBeforeUnmount(() => {
  for (const cleanup of Array.from(activePointerCleanups)) {
    cleanup()
  }
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  window.removeEventListener('blur', handleWindowBlur)
})

function getHandlePositionClass(dir: ResizeDir): string {
  const map: Record<ResizeDir, string> = {
    nw: '-top-1.5 -left-1.5 cursor-nwse-resize',
    n: '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
    ne: '-top-1.5 -right-1.5 cursor-nesw-resize',
    e: 'top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize',
    se: '-bottom-1.5 -right-1.5 cursor-nwse-resize',
    s: '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
    sw: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
    w: 'top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize'
  }
  return map[dir]
}
</script>

<template>
  <main class="flex flex-1 min-w-0 flex-col overflow-hidden bg-muted/30 select-none text-base">
    <!-- Canvas Sub-toolbar -->
    <div class="flex min-h-11 shrink-0 flex-wrap items-center justify-between border-b border-border bg-card px-2.5 py-1.5 text-sm gap-x-2 gap-y-1.5">
      <!-- Left: Pointer Tool Mode Switcher (Select vs Hand) & Selection Status -->
      <div class="flex flex-wrap items-center gap-1.5 whitespace-nowrap">
        <!-- Tool Mode Switcher: Select (V) vs Hand Pan (H) -->
        <div class="inline-flex shrink-0 items-center rounded-md border border-border bg-muted/50 p-0.5" role="group" aria-label="画布指针工具">
          <button
            type="button"
            :aria-pressed="effectiveToolMode === 'select'"
            class="inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs font-medium transition-all active:scale-95 cursor-pointer"
            :class="
              effectiveToolMode === 'select'
                ? 'bg-[#22C55E] text-white shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            "
            title="选择工具 (快捷键 V)"
            @click="toolMode = 'select'"
          >
            <MousePointer class="h-3.5 w-3.5" />
            <span>选择</span>
          </button>
          <button
            type="button"
            :aria-pressed="effectiveToolMode === 'hand'"
            class="inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs font-medium transition-all active:scale-95 cursor-pointer"
            :class="
              effectiveToolMode === 'hand'
                ? 'bg-[#22C55E] text-white shadow-sm'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            "
            title="抓手平移工具 (快捷键 H 或按住空格键拖拽图纸)"
            @click="toolMode = 'hand'"
          >
            <Hand class="h-3.5 w-3.5" />
            <span>抓手</span>
          </button>
        </div>

        <!-- Undo / Redo -->
        <div class="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-border/60 bg-background/50 p-0.5">
          <Button
            variant="ghost"
            size="icon"
            class="h-7 w-7"
            :disabled="!props.engine.history.canUndo"
            title="撤销 (Ctrl+Z)"
            aria-label="撤销"
            @click="doUndo"
          >
            <Undo2 class="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            class="h-7 w-7"
            :disabled="!props.engine.history.canRedo"
            title="重做 (Ctrl+Shift+Z / Ctrl+Y)"
            aria-label="重做"
            @click="doRedo"
          >
            <Redo2 class="h-3.5 w-3.5" />
          </Button>
        </div>

        <button
          type="button"
          :aria-pressed="props.engine.selection.selectionType === 'canvas'"
          class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-all active:scale-95 cursor-pointer"
          :class="
            props.engine.selection.selectionType === 'canvas'
              ? 'bg-[#22C55E] text-white shadow-sm hover:bg-[#16a34a]'
              : 'border border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
          "
          title="点击选中图纸并配置全局属性"
          @click="props.engine.selection.selectCanvas(); emit('change')"
        >
          <span>图纸</span>
          <span class="font-mono opacity-85">
            {{ props.engine.canvas.width }}{{ props.engine.canvas.widthUnit || 'px' }}×{{ props.engine.canvas.height }}{{ props.engine.canvas.heightUnit || 'px' }}
          </span>
        </button>

        <Badge
          v-if="selectionBadgeText"
          variant="secondary"
          class="truncate max-w-[140px] text-primary border border-primary/30"
        >
          {{ selectionBadgeText }}
        </Badge>
      </div>

      <!-- Center: Quick Alignment Actions when 1+ elements selected -->
      <div v-if="props.engine.selection.selectedIds.length > 0" class="flex flex-wrap items-center gap-1">
        <AlignmentButtonGroup
          v-if="props.engine.selection.selectedIds.length === 1"
          mode="canvas"
          tooltip-placement="bottom"
          @align="props.engine.alignSelectedToCanvas($event); emit('change')"
        />

        <AlignmentButtonGroup
          v-else
          mode="selection"
          :show-distribute="true"
          :show-match-size="true"
          :can-distribute="props.engine.selection.selectedIds.length >= 3"
          tooltip-placement="bottom"
          @align="props.engine.alignSelectedElements($event); emit('change')"
          @distribute="props.engine.distributeSelectedElements($event); emit('change')"
          @match-size="props.engine.matchSelectedElementsSize($event); emit('change')"
        />

        <div class="inline-flex shrink-0 items-center gap-0.5">
          <Button variant="ghost" size="icon" class="h-7 w-7" title="复制 (Ctrl+C)" aria-label="复制选中" @click="props.engine.copySelected()">
            <Copy class="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" class="h-7 w-7" title="删除选中 (Delete)" aria-label="删除选中" @click="props.engine.removeSelectedElements(); emit('change')">
            <Trash2 class="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      </div>

      <!-- Right: Window Zoom Button Group (with 自适应 & 100%) + Grid -->
      <div class="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
        <Button
          :variant="props.engine.canvas.showGrid ? 'secondary' : 'outline'"
          size="xs"
          class="shrink-0"
          :aria-pressed="props.engine.canvas.showGrid"
          aria-label="显示/隐藏图纸网格"
          title="显示/隐藏图纸网格"
          @click="props.engine.canvas.showGrid = !props.engine.canvas.showGrid; emit('change')"
        >
          <Grid class="h-3.5 w-3.5" />
        </Button>

        <div class="inline-flex shrink-0 items-center whitespace-nowrap rounded-md border border-border bg-background p-0.5">
          <button
            type="button"
            class="whitespace-nowrap rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
            title="自适应窗口大小并居中图纸"
            @click="fitToViewport"
          >
            自适应
          </button>
          <button
            type="button"
            class="whitespace-nowrap rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
            title="100% 原始尺寸显示"
            @click="zoomTo100"
          >
            100%
          </button>
          <span class="text-border px-0.5">|</span>
          <button
            type="button"
            class="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer"
            title="缩小画布 (也可使用鼠标滚轮缩放)"
            aria-label="缩小画布"
            @click="zoomOut"
          >
            <ZoomOut class="h-3.5 w-3.5" />
          </button>
          <span class="w-11 text-center font-mono text-xs font-medium tabular-nums">
            {{ Math.round(scale * 100) }}%
          </span>
          <button
            type="button"
            class="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer"
            title="放大画布 (也可使用鼠标滚轮缩放)"
            aria-label="放大画布"
            @click="zoomIn"
          >
            <ZoomIn class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Interactive Viewport (Supports Wheel Zoom, Pan Drag, Marquee, Context Menu) -->
    <div
      ref="stageWrapperRef"
      class="relative flex-1 overflow-hidden"
      :class="viewportCursorClass"
      @wheel.prevent="handleWheel"
      @mousedown="handleViewportMouseDown"
      @contextmenu="handleCanvasContextMenu"
    >
      <!-- Actual Drawing Stage (Translated by panX/panY and Scaled by scale) -->
      <div
        ref="canvasStageRef"
        class="absolute left-0 top-0 shadow-2xl transition-shadow"
        :class="
          props.engine.selection.selectionType === 'canvas'
            ? 'ring-2 ring-primary'
            : 'ring-1 ring-border'
        "
        :style="canvasBackgroundStyle"
        @mousedown="handleStageMouseDown"
        @dragover.prevent
        @drop="handleDrop"
      >
        <!-- Optional Canvas Background Video -->
        <video
          v-if="props.engine.canvas.backgroundVideo"
          :src="props.engine.canvas.backgroundVideo"
          autoplay
          loop
          muted
          playsinline
          class="pointer-events-none absolute inset-0 z-0 h-full w-full"
          :style="{
            objectFit: props.engine.canvas.backgroundVideoFit || 'cover',
            opacity: props.engine.canvas.backgroundVideoOpacity ?? 1
          }"
        />

        <!-- Optional Grid Overlay -->
        <div
          v-if="props.engine.canvas.showGrid"
          data-export-ignore
          class="pointer-events-none absolute inset-0 opacity-40"
          :style="{
            backgroundImage: `radial-gradient(${gridDotColor} 1px, transparent 1px)`,
            backgroundSize: `${props.engine.canvas.gridSize}px ${props.engine.canvas.gridSize}px`
          }"
        />

        <!-- Optional Canvas DataV Border Overlay -->
        <div
          v-if="canvasBorderDatavConfig"
          class="pointer-events-none absolute inset-0 z-[1]"
          :style="canvasBorderPaddingStyle"
        >
          <DataVNodeRenderer :config="canvasBorderDatavConfig" />
        </div>

        <!-- Alignment Guide Lines -->
        <div
          data-export-ignore
          v-for="(vx, i) in guideLines.vertical"
          :key="'v-' + i"
          class="pointer-events-none absolute top-0 bottom-0 z-50 border-l border-dashed border-[#22C55E]"
          :style="{ left: `${vx}px` }"
        />
        <div
          data-export-ignore
          v-for="(hy, i) in guideLines.horizontal"
          :key="'h-' + i"
          class="pointer-events-none absolute left-0 right-0 z-50 border-t border-dashed border-[#22C55E]"
          :style="{ top: `${hy}px` }"
        />

        <!-- Canvas Elements -->
        <template v-for="el in props.engine.canvas.elements" :key="el.id">
          <div
            v-if="el.frame.visible"
            class="group/node absolute transition-shadow"
            :class="[
              props.engine.selection.isSelected(el.id)
                ? 'ring-2 ring-[#22C55E] shadow-[0_0_16px_rgba(34,197,94,0.25)] z-30'
                : 'hover:ring-1 hover:ring-[#22C55E]/60',
              effectiveToolMode === 'hand'
                ? isPanning
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : el.frame.locked
                  ? 'cursor-not-allowed'
                  : 'cursor-move'
            ]"
            :style="{
              left: `${el.frame.x}${el.frame.xUnit || 'px'}`,
              top: `${el.frame.y}${el.frame.yUnit || 'px'}`,
              width: `${el.frame.width}${el.frame.widthUnit || 'px'}`,
              height: `${el.frame.height}${el.frame.heightUnit || 'px'}`,
              zIndex: el.frame.zIndex,
              transform: el.frame.rotation ? `rotate(${el.frame.rotation}deg)` : undefined
            }"
            @mousedown="handleElementMouseDown($event, el.id)"
            @contextmenu="handleElementContextMenu($event, el.id)"
          >
            <!-- Top floating meta badge when selected (flips below if element is near top edge) -->
            <div
              v-if="props.engine.selection.isSelected(el.id)"
              data-export-ignore
              class="pointer-events-none absolute left-0 z-40 flex items-center gap-1.5 whitespace-nowrap rounded bg-[#22C55E] px-2 py-0.5 text-xs font-semibold text-white shadow"
              :class="(!el.frame.yUnit || el.frame.yUnit === 'px') && el.frame.y < 28 ? '-bottom-7' : '-top-7'"
            >
              <span>{{ el.name }}</span>
              <span class="font-mono opacity-85">
                ({{ el.frame.x }}{{ el.frame.xUnit || 'px' }}, {{ el.frame.y }}{{ el.frame.yUnit || 'px' }} · {{ el.frame.width }}{{ el.frame.widthUnit || 'px' }}×{{ el.frame.height }}{{ el.frame.heightUnit || 'px' }})
              </span>
              <span v-if="el.frame.locked" class="rounded bg-black/20 px-1 text-[11px]">
                锁定
              </span>
            </div>

            <!-- Node Content View -->
            <ElementNodeView
              :element="el"
              :global-option="props.engine.canvas.globalOption"
              :global-font-family="props.engine.canvas.fontFamily"
              :global-variables="props.engine.canvas.globalVariables"
              :data-sources="props.engine.dataSources"
              :interactive="false"
              @control-change="
                (ctrlEl) => {
                  props.engine.syncBoundControlVariable(ctrlEl)
                  emit('change')
                }
              "
            />

            <!-- 8 Resize Handles (shown when selected and not locked) -->
            <template
              v-if="
                props.engine.selection.isSelected(el.id) &&
                props.engine.selection.selectedIds.length === 1 &&
                !el.frame.locked &&
                effectiveToolMode === 'select'
              "
            >
              <div
                data-export-ignore
                v-for="dir in resizeDirs"
                :key="dir"
                class="absolute z-40 h-3 w-3 rounded-full border border-white dark:border-zinc-950 bg-[#22C55E] shadow"
                :class="getHandlePositionClass(dir)"
                @mousedown="handleResizeMouseDown($event, el.id, dir)"
              />
            </template>
          </div>
        </template>

        <!-- Rubber-band Marquee Selection Box -->
        <div
          data-export-ignore
          v-if="marqueeRect"
          class="pointer-events-none absolute z-50 border border-[#22C55E] bg-[#22C55E]/15"
          :style="{
            left: `${marqueeRect.x}px`,
            top: `${marqueeRect.y}px`,
            width: `${marqueeRect.width}px`,
            height: `${marqueeRect.height}px`
          }"
        />
      </div>

      <!-- Bottom-left Shortcut Dialog Trigger -->
      <div class="absolute bottom-3 left-3 z-20" data-export-ignore>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-md border border-[#22C55E]/40 bg-card/90 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-[#22C55E] shadow-lg backdrop-blur hover:bg-[#22C55E]/15 cursor-pointer"
          @mousedown.stop
          @click="shortcutDialogOpen = true"
        >
          <Keyboard class="h-3.5 w-3.5" />
          <span>快捷键</span>
        </button>
      </div>
    </div>

    <Dialog v-model:open="shortcutDialogOpen" title="画布快捷键与鼠标操作" max-width-class="max-w-xl">
      <div class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <template
          v-for="row in SHORTCUT_GUIDE_ROWS"
          :key="row[0]"
        >
          <kbd class="rounded border border-[#22C55E]/40 bg-[#22C55E]/10 px-2 py-0.5 font-mono text-xs text-emerald-700 dark:text-[#22C55E]">
            {{ row[0] }}
          </kbd>
          <span class="text-muted-foreground">{{ row[1] }}</span>
        </template>
      </div>
    </Dialog>

    <!-- Floating Right-Click Context Menu -->
    <Teleport to="body">
      <div
        v-if="contextMenu.visible"
        class="fixed inset-0 z-50"
        @mousedown="closeContextMenu"
        @contextmenu.prevent="closeContextMenu"
      >
        <div
          role="menu"
          class="fixed z-50 w-56 rounded-lg border border-border bg-popover p-1.5 text-sm text-popover-foreground shadow-xl"
          :style="{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }"
          @mousedown.stop
        >
          <template v-if="contextMenu.targetType === 'element' && props.engine.selection.selectedIds.length > 0">
            <div class="px-2 py-1 text-xs font-semibold text-muted-foreground">
              图层与操作 (已选 {{ props.engine.selection.selectedIds.length }} 项)
            </div>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.bringSelectedToFront(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><BringToFront class="h-4 w-4" />置于顶层</span>
              <span class="text-xs text-muted-foreground">Top</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.bringSelectedForward(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><ArrowUp class="h-4 w-4" />上移一层</span>
              <span class="text-xs text-muted-foreground">+1</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.sendSelectedBackward(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><ArrowDown class="h-4 w-4" />下移一层</span>
              <span class="text-xs text-muted-foreground">-1</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.sendSelectedToBack(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><SendToBack class="h-4 w-4" />置于底层</span>
              <span class="text-xs text-muted-foreground">Bottom</span>
            </button>

            <div class="my-1 border-t border-border" />

            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.copySelected(); closeContextMenu()"
            >
              <span class="flex items-center gap-2"><Copy class="h-4 w-4" />复制选中</span>
              <span class="font-mono text-xs text-muted-foreground">Ctrl+C</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent disabled:opacity-40"
              :disabled="props.engine.clipboard.length === 0"
              @click="props.engine.pasteClipboard(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><ClipboardPaste class="h-4 w-4" />粘贴组件</span>
              <span class="font-mono text-xs text-muted-foreground">Ctrl+V</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.duplicateSelected(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><Copy class="h-4 w-4" />创建副本</span>
              <span class="font-mono text-xs text-muted-foreground">Ctrl+D</span>
            </button>

            <div class="my-1 border-t border-border" />

            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="toggleLockSelected"
            >
              <span class="flex items-center gap-2">
                <Unlock v-if="props.engine.selectedElements[0]?.frame.locked" class="h-4 w-4" />
                <Lock v-else class="h-4 w-4" />
                {{ props.engine.selectedElements[0]?.frame.locked ? '解锁位置尺寸' : '锁定位置尺寸' }}
              </span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="hideSelected"
            >
              <span class="flex items-center gap-2"><EyeOff class="h-4 w-4" />隐藏所选图形</span>
            </button>

            <div class="my-1 border-t border-border" />

            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm text-destructive hover:bg-destructive/15"
              @click="props.engine.removeSelectedElements(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><Trash2 class="h-4 w-4" />删除选中图形</span>
              <span class="font-mono text-xs">Delete</span>
            </button>
          </template>

          <template v-else>
            <div class="px-2 py-1 text-xs font-semibold text-muted-foreground">
              画布快捷菜单
            </div>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent disabled:opacity-40"
              :disabled="props.engine.clipboard.length === 0"
              @click="
                props.engine.pasteClipboard({ x: contextMenu.canvasX, y: contextMenu.canvasY });
                closeContextMenu();
                emit('change')
              "
            >
              <span class="flex items-center gap-2"><ClipboardPaste class="h-4 w-4" />粘贴到此处</span>
              <span class="font-mono text-xs text-muted-foreground">Ctrl+V</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.selectAll(); closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2"><CheckSquare class="h-4 w-4" />全选所有图形</span>
              <span class="font-mono text-xs text-muted-foreground">Ctrl+A</span>
            </button>
            <div class="my-1 border-t border-border" />
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="fitToViewport(); closeContextMenu()"
            >
              <span class="flex items-center gap-2"><Maximize class="h-4 w-4" />自适应窗口大小</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="zoomTo100(); closeContextMenu()"
            >
              <span class="flex items-center gap-2"><ZoomIn class="h-4 w-4" />100% 原始尺寸</span>
            </button>
            <button
              type="button"
              class="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-sm hover:bg-accent"
              @click="props.engine.canvas.showGrid = !props.engine.canvas.showGrid; closeContextMenu(); emit('change')"
            >
              <span class="flex items-center gap-2">
                <Grid class="h-4 w-4" />
                {{ props.engine.canvas.showGrid ? '隐藏画布网格' : '显示画布网格' }}
              </span>
            </button>
          </template>
        </div>
      </div>
    </Teleport>
  </main>
</template>
