/**
 * 可复用的界面样式类名与内联样式常量库（统一按钮交互态、折叠标题、透明棋盘格等）
 */

/**
 * 透明度预览棋盘格背景样式（用于 ColorPicker 触发块与中性色预览）
 */
export const CHECKERBOARD_BG_STYLE = {
  backgroundImage:
    'linear-gradient(45deg, #52525b 25%, transparent 25%), linear-gradient(-45deg, #52525b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #52525b 75%), linear-gradient(-45deg, transparent 75%, #52525b 75%)',
  backgroundSize: '8px 8px',
  backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0'
} as const

/**
 * 折叠面板头部按钮通用样式
 */
export const ACCORDION_HEADER_CLASS =
  'flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50 transition-colors cursor-pointer'

/**
 * 折叠面板箭头胶囊样式（配合 :class="isOpen ? ACCORDION_CHEVRON_ACTIVE_CLASS : ''"）
 */
export const ACCORDION_CHEVRON_PILL_CLASS =
  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200'

export const ACCORDION_CHEVRON_ACTIVE_CLASS = 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]'

/**
 * 表单分组卡片容器样式
 */
export const FORM_CARD_CLASS = 'rounded-md border border-border bg-background p-3 space-y-2.5'

export const FORM_SUBCARD_CLASS = 'rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5'

/**
 * 分段切换按钮通用样式（如 选择/抓手、编辑/预览）
 */
export const SEGMENT_BTN_BASE_CLASS =
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-all active:scale-95 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'

export const SEGMENT_BTN_ACTIVE_CLASS = 'bg-[#22C55E] text-white shadow-sm'

export const SEGMENT_BTN_INACTIVE_CLASS = 'text-muted-foreground hover:bg-muted hover:text-foreground'
