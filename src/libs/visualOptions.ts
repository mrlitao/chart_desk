import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  Move,
  Grid
} from 'lucide-vue-next'
import type { SegmentedOptionItem } from '../components/ui/types'

/**
 * 水平文本对齐视觉图标选项 (left / center / right)
 */
export const VISUAL_TEXT_ALIGN_OPTIONS: SegmentedOptionItem[] = [
  { value: 'left', icon: AlignLeft, title: '左对齐 (left)' },
  { value: 'center', icon: AlignCenter, title: '居中对齐 (center)' },
  { value: 'right', icon: AlignRight, title: '右对齐 (right)' }
]

/**
 * 垂直对齐视觉图标选项 (top / middle / bottom)
 */
export const VISUAL_VERTICAL_ALIGN_OPTIONS: SegmentedOptionItem[] = [
  { value: 'top', icon: AlignStartVertical, title: '顶部对齐 (top)' },
  { value: 'middle', icon: AlignCenterVertical, title: '垂直居中 (middle)' },
  { value: 'bottom', icon: AlignEndVertical, title: '底部对齐 (bottom)' }
]

/**
 * 布局朝向视觉选项 (horizontal / vertical)
 */
export const VISUAL_ORIENT_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'horizontal',
    label: '水平',
    title: '水平排布 (horizontal)',
    svg: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1.5" y="5" width="4" height="4" rx="0.8"/><rect x="8.5" y="5" width="4" height="4" rx="0.8"/></svg>`
  },
  {
    value: 'vertical',
    label: '垂直',
    title: '垂直排布 (vertical)',
    svg: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="1.5" width="4" height="4" rx="0.8"/><rect x="5" y="8.5" width="4" height="4" rx="0.8"/></svg>`
  }
]

/**
 * 线条类型视觉预览选项 (solid / dashed / dotted)
 */
export const VISUAL_LINE_TYPE_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'solid',
    title: '实线 (solid)',
    svg: `<svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="2"><line x1="1" y1="5" x2="17" y2="5"/></svg>`
  },
  {
    value: 'dashed',
    title: '虚线 (dashed)',
    svg: `<svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2.5"><line x1="1" y1="5" x2="17" y2="5"/></svg>`
  },
  {
    value: 'dotted',
    title: '点线 (dotted)',
    svg: `<svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 3.5"><line x1="1.5" y1="5" x2="16.5" y2="5"/></svg>`
  }
]

/**
 * 字重视觉分段选项 (normal / 500 / 600 / bold)
 */
export const VISUAL_FONT_WEIGHT_OPTIONS: SegmentedOptionItem[] = [
  { value: 'normal', label: '400', title: '常规 (normal / 400)' },
  { value: '500', label: '500', title: '中等 (500)' },
  { value: '600', label: '600', title: '半粗 (600)' },
  { value: 'bold', label: 'B', title: '加粗 (bold / 700)' }
]

/**
 * 字体风格视觉选项 (normal / italic / oblique)
 */
export const VISUAL_FONT_STYLE_OPTIONS: SegmentedOptionItem[] = [
  { value: 'normal', label: 'A', title: '正体 (normal)' },
  { value: 'italic', label: 'I', title: '斜体 (italic)' },
  { value: 'oblique', label: '∕', title: '倾斜 (oblique)' }
]

/**
 * 图纸布局模式视觉选项 (free / grid)
 */
export const VISUAL_CANVAS_LAYOUT_OPTIONS: SegmentedOptionItem[] = [
  { value: 'free', label: '自由', icon: Move, title: '自由坐标模式 (Free)' },
  { value: 'grid', label: '网格', icon: Grid, title: '网格磁吸对齐 (Grid)' }
]

/**
 * 容器内部布局模式视觉图解选项 (free / flex-center / flex-between / grid)
 */
export const VISUAL_ELEMENT_LAYOUT_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'free',
    label: '撑满',
    title: '自由撑满 (free)',
    svg: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="1.5" width="11" height="11" rx="1.5"/><rect x="3.5" y="3.5" width="7" height="7" rx="0.8" fill="currentColor" fill-opacity="0.3"/></svg>`
  },
  {
    value: 'flex-center',
    label: '居中',
    title: '居中对齐 (flex-center)',
    svg: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="1.5" width="11" height="11" rx="1.5"/><rect x="4.5" y="4.5" width="5" height="5" rx="0.8" fill="currentColor"/></svg>`
  },
  {
    value: 'flex-between',
    label: '两端',
    title: '上下两端分布 (flex-between)',
    svg: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="1.5" width="11" height="11" rx="1.5"/><line x1="4" y1="4.5" x2="10" y2="4.5" stroke-width="1.8"/><line x1="4" y1="9.5" x2="10" y2="9.5" stroke-width="1.8"/></svg>`
  },
  {
    value: 'grid',
    label: '网格',
    title: '网格居中 (grid)',
    svg: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="1.5" width="11" height="11" rx="1.5"/><line x1="7" y1="2" x2="7" y2="12" stroke-opacity="0.5"/><line x1="2" y1="7" x2="12" y2="7" stroke-opacity="0.5"/></svg>`
  }
]

/**
 * 渲染器类型视觉选项 (canvas / svg)
 */
export const VISUAL_RENDERER_OPTIONS: SegmentedOptionItem[] = [
  { value: 'canvas', label: 'Canvas', title: 'HTML5 Canvas 渲染器' },
  { value: 'svg', label: 'SVG', title: 'SVG 矢量渲染器' }
]

/**
 * 线段末端形状视觉选项 (butt / round / square)
 */
export const VISUAL_LINE_CAP_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'butt',
    label: '平头',
    title: '平头端点 (butt)',
    svg: `<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor"><line x1="2" y1="6" x2="10" y2="6" stroke-width="4" stroke-linecap="butt"/></svg>`
  },
  {
    value: 'round',
    label: '圆头',
    title: '圆头端点 (round)',
    svg: `<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor"><line x1="2" y1="6" x2="10" y2="6" stroke-width="4" stroke-linecap="round"/></svg>`
  },
  {
    value: 'square',
    label: '方头',
    title: '方头端点 (square)',
    svg: `<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor"><line x1="2" y1="6" x2="10" y2="6" stroke-width="4" stroke-linecap="square"/></svg>`
  }
]

/**
 * 线段拐点连接视觉选项 (bevel / round / miter)
 */
export const VISUAL_LINE_JOIN_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'bevel',
    label: '斜角',
    title: '斜角拐点 (bevel)',
    svg: `<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor"><polyline points="2,10 7,3 12,10" stroke-width="2.4" stroke-linejoin="bevel"/></svg>`
  },
  {
    value: 'round',
    label: '圆角',
    title: '圆角拐点 (round)',
    svg: `<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor"><polyline points="2,10 7,3 12,10" stroke-width="2.4" stroke-linejoin="round"/></svg>`
  },
  {
    value: 'miter',
    label: '尖角',
    title: '尖角拐点 (miter)',
    svg: `<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor"><polyline points="2,10 7,3 12,10" stroke-width="2.4" stroke-linejoin="miter"/></svg>`
  }
]

/**
 * 折线阶梯线模式视觉选项 (false / start / middle / end)
 */
export const VISUAL_LINE_STEP_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'false',
    label: '普通',
    title: '普通折线 (false)',
    svg: `<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="1,10 8,4 15,2"/></svg>`
  },
  {
    value: 'start',
    label: '前阶',
    title: '当前点拐弯 (start)',
    svg: `<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="1,10 1,3 15,3"/></svg>`
  },
  {
    value: 'middle',
    label: '中阶',
    title: '中间点拐弯 (middle)',
    svg: `<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="1,10 8,10 8,3 15,3"/></svg>`
  },
  {
    value: 'end',
    label: '后阶',
    title: '下一点拐弯 (end)',
    svg: `<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="1,10 15,10 15,3"/></svg>`
  }
]

/**
 * 饼图玫瑰图模式视觉选项 (false / radius / area)
 */
export const VISUAL_PIE_ROSE_OPTIONS: SegmentedOptionItem[] = [
  { value: 'false', label: '常规环饼', title: '常规饼图/环图 (false)' },
  { value: 'radius', label: '半径玫瑰', title: '圆心角+半径玫瑰 (radius)' },
  { value: 'area', label: '等角玫瑰', title: '等角面积玫瑰 (area)' }
]

/**
 * 标记图形 (symbol) 视觉 SVG 形状选择器选项
 */
export const VISUAL_SYMBOL_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'circle',
    title: '实心圆 (circle)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" fill="currentColor"/></svg>`
  },
  {
    value: 'emptyCircle',
    title: '空心圆 (emptyCircle)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="3.8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`
  },
  {
    value: 'rect',
    title: '矩形 (rect)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2.2" y="2.2" width="7.6" height="7.6" fill="currentColor"/></svg>`
  },
  {
    value: 'roundRect',
    title: '圆角矩形 (roundRect)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2" y="2.5" width="8" height="7" rx="2" fill="currentColor"/></svg>`
  },
  {
    value: 'triangle',
    title: '三角形 (triangle)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><polygon points="6,2 10.5,9.8 1.5,9.8" fill="currentColor"/></svg>`
  },
  {
    value: 'diamond',
    title: '菱形 (diamond)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><polygon points="6,1.5 10.5,6 6,10.5 1.5,6" fill="currentColor"/></svg>`
  },
  {
    value: 'pin',
    title: '标注针 (pin)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 10.5C6 10.5 9.2 7.2 9.2 4.8A3.2 3.2 0 1 0 2.8 4.8C2.8 7.2 6 10.5 6 10.5Z"/><circle cx="6" cy="4.8" r="1" fill="currentColor"/></svg>`
  },
  {
    value: 'none',
    title: '无标记 (none)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="6" cy="6" r="4"/><line x1="3.2" y1="8.8" x2="8.8" y2="3.2"/></svg>`
  }
]

/**
 * 图例标记图形 (legend.icon) 视觉 SVG 形状选项
 */
export const VISUAL_LEGEND_ICON_OPTIONS: SegmentedOptionItem[] = [
  {
    value: 'roundRect',
    title: '圆角矩形 (roundRect)',
    svg: `<svg width="14" height="10" viewBox="0 0 14 10"><rect x="1.5" y="1.5" width="11" height="7" rx="2" fill="currentColor"/></svg>`
  },
  {
    value: 'circle',
    title: '圆形 (circle)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" fill="currentColor"/></svg>`
  },
  {
    value: 'rect',
    title: '矩形 (rect)',
    svg: `<svg width="14" height="10" viewBox="0 0 14 10"><rect x="2" y="1.5" width="10" height="7" fill="currentColor"/></svg>`
  },
  {
    value: 'diamond',
    title: '菱形 (diamond)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><polygon points="6,1.5 10.5,6 6,10.5 1.5,6" fill="currentColor"/></svg>`
  },
  {
    value: 'triangle',
    title: '三角形 (triangle)',
    svg: `<svg width="12" height="12" viewBox="0 0 12 12"><polygon points="6,2 10.5,9.8 1.5,9.8" fill="currentColor"/></svg>`
  }
]
