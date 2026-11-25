export interface FontPresetOption {
  label: string
  value: string
  description: string
}

/**
 * 6 Curated Font Stacks covering local @font-face fonts + Apple macOS & Windows system fonts.
 */
export const FONT_FAMILY_PRESETS: FontPresetOption[] = [
  {
    label: '系统默认无衬线 (PingFang SC / 微软雅黑)',
    value:
      '"ChartDesk-Sans", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif',
    description: '兼顾苹果 macOS 苹方与 Windows 微软雅黑的标准无衬线字体'
  },
  {
    label: '苹果苹方黑体 (PingFang SC / SF Pro)',
    value:
      '"ChartDesk-PingFang", "PingFang SC", "SF Pro SC", "SF Pro Display", "Helvetica Neue", "Microsoft YaHei UI", sans-serif',
    description: '优先使用 Apple 苹方与 SF Pro 现代几何字体风格'
  },
  {
    label: '微软雅黑标准体 (Microsoft YaHei / Segoe UI)',
    value:
      '"ChartDesk-YaHei", "Microsoft YaHei", "Segoe UI", "PingFang SC", sans-serif',
    description: '优先使用 Windows 微软雅黑与 Segoe UI 清晰屏显字体'
  },
  {
    label: '经典新华宋体 (Songti SC / SimSun 衬线)',
    value:
      '"ChartDesk-Song", "Songti SC", "STSong", "SimSun", "NSimSun", "Source Han Serif SC", Georgia, serif',
    description: '政务、报告与严肃大屏常用的经典衬线宋体（兼容苹果宋体与中易宋体）'
  },
  {
    label: '人文书法楷体 (Kaiti SC / KaiTi 楷书)',
    value:
      '"ChartDesk-Kai", "Kaiti SC", "STKaiti", "KaiTi", "DFKai-SB", serif',
    description: '文化展示与特色标题常用的楷体（兼容苹果华文楷体与 Windows 楷体）'
  },
  {
    label: '科技数字等宽体 (DIN / Bahnschrift / SF Mono / Consolas)',
    value:
      '"ChartDesk-DIN", "DIN Alternate", "Bahnschrift", "SF Mono", "Menlo", "Consolas", "Courier New", monospace',
    description: '数据大屏 KPI 指标卡、实时时钟与坐标轴刻度专用的科技感等宽/数字字体'
  }
]

export const DEFAULT_FONT_FAMILY = FONT_FAMILY_PRESETS[0].value

export function findFontPresetByValue(fontFamily: string | undefined): FontPresetOption | undefined {
  if (!fontFamily) return undefined
  return FONT_FAMILY_PRESETS.find((item) => item.value === fontFamily)
}
