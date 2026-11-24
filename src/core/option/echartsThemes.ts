export interface EChartsThemeStylePreset {
  key: string
  name: string
  description: string
  backgroundColor: string
  textColor: string
  subtextColor: string
  axisLineColor: string
  splitLineColor: string
  colors: string[]
}

/**
 * 20 Curated ECharts Style Theme Presets based on Apache ECharts Theme Builder:
 * https://echarts.apache.org/zh/theme-builder.html
 */
export const ECHARTS_THEME_PRESETS: EChartsThemeStylePreset[] = [
  {
    key: 'shadcn-dark',
    name: 'Shadcn 极简深色 (默认)',
    description: '高对比极简深色现代调色盘',
    backgroundColor: 'transparent',
    textColor: '#f4f4f5',
    subtextColor: '#a1a1aa',
    axisLineColor: '#52525b',
    splitLineColor: '#27272a',
    colors: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4']
  },
  {
    key: 'cyber-neon',
    name: 'Cyber 赛博大屏蓝青',
    description: '指挥中心与实时监控大屏高饱和蓝青霓虹',
    backgroundColor: 'transparent',
    textColor: '#e0f2fe',
    subtextColor: '#7dd3fc',
    axisLineColor: '#0284c7',
    splitLineColor: 'rgba(14, 165, 233, 0.18)',
    colors: ['#00f2fe', '#4facfe', '#00dbde', '#fc00ff', '#38ef7d', '#f8ff00']
  },
  {
    key: 'westeros',
    name: 'Westeros 维斯特洛 (官方主题)',
    description: '优雅冷调蓝紫渐进商务主题',
    backgroundColor: 'transparent',
    textColor: '#e2e8f0',
    subtextColor: '#94a3b8',
    axisLineColor: '#516b91',
    splitLineColor: 'rgba(81, 107, 145, 0.25)',
    colors: ['#516b91', '#59c4e6', '#edafda', '#93b7e3', '#a5e7f0', '#cbb0e3']
  },
  {
    key: 'vintage',
    name: 'Vintage 复古暖调 (官方主题)',
    description: '经典报刊复古暖色调，层次温和稳重',
    backgroundColor: 'rgba(254, 248, 239, 0.06)',
    textColor: '#fef3c7',
    subtextColor: '#d6d3d1',
    axisLineColor: '#bfa58a',
    splitLineColor: 'rgba(191, 165, 138, 0.2)',
    colors: ['#d87c7c', '#919e8b', '#d7ab82', '#6e7074', '#61a0a8', '#efa18d']
  },
  {
    key: 'wonderland',
    name: 'Wonderland 仙境翠绿 (官方主题)',
    description: '清新薄荷绿与珊瑚粉碰撞的明快风格',
    backgroundColor: 'transparent',
    textColor: '#ecfdf5',
    subtextColor: '#a7f3d0',
    axisLineColor: '#4ea397',
    splitLineColor: 'rgba(78, 163, 151, 0.22)',
    colors: ['#4ea397', '#22c3aa', '#7bd9a5', '#d0648a', '#f58db2', '#f2b3c9']
  },
  {
    key: 'walden',
    name: 'Walden 瓦尔登湖 (官方主题)',
    description: '自然湖蓝与森林绿交织的生态数据配色',
    backgroundColor: 'transparent',
    textColor: '#f0f9ff',
    subtextColor: '#bae6fd',
    axisLineColor: '#3fb1e3',
    splitLineColor: 'rgba(63, 177, 227, 0.2)',
    colors: ['#3fb1e3', '#6be6c1', '#626c91', '#a0a7e6', '#c4ebad', '#96dee8']
  },
  {
    key: 'chalk',
    name: 'Chalk 黑板粉笔 (官方主题)',
    description: '深色黑板背景下的荧光粉笔高亮配色',
    backgroundColor: 'rgba(41, 52, 65, 0.35)',
    textColor: '#ffffff',
    subtextColor: '#cbd5e1',
    axisLineColor: '#64748b',
    splitLineColor: 'rgba(148, 163, 184, 0.18)',
    colors: ['#fc97af', '#87f7cf', '#f7f494', '#72ccff', '#f7c5a0', '#d4a4eb']
  },
  {
    key: 'macarons',
    name: 'Macarons 马卡龙 (官方主题)',
    description: '柔和饱和度马卡龙甜点多维分类配色',
    backgroundColor: 'transparent',
    textColor: '#f3e8ff',
    subtextColor: '#d8b4fe',
    axisLineColor: '#a78bfa',
    splitLineColor: 'rgba(167, 139, 250, 0.2)',
    colors: ['#2ec7c9', '#b6a2de', '#5ab1ef', '#ffb980', '#d87a80', '#8d98b3']
  },
  {
    key: 'dark',
    name: 'Dark 暗夜经典 (官方主题)',
    description: '高饱和度暗夜大屏官方经典主题',
    backgroundColor: 'rgba(16, 12, 42, 0.5)',
    textColor: '#eeeeee',
    subtextColor: '#aaaaaa',
    axisLineColor: '#eeeeee',
    splitLineColor: 'rgba(238, 238, 238, 0.16)',
    colors: ['#dd6b66', '#759aa0', '#e69d87', '#8dc1a9', '#ea7e53', '#eedd78']
  },
  {
    key: 'essos',
    name: 'Essos 厄索斯暖金 (官方主题)',
    description: '温暖赤陶与琥珀金大地色调',
    backgroundColor: 'rgba(242, 234, 191, 0.06)',
    textColor: '#fef3c7',
    subtextColor: '#d6d3d1',
    axisLineColor: '#893448',
    splitLineColor: 'rgba(217, 88, 80, 0.2)',
    colors: ['#893448', '#d95850', '#eb8146', '#ffb248', '#f2d643', '#ebdba4']
  },
  {
    key: 'infographic',
    name: 'Infographic 信息图 (官方主题)',
    description: '高辨识度新闻信息图表风格配色',
    backgroundColor: 'transparent',
    textColor: '#f4f4f5',
    subtextColor: '#a1a1aa',
    axisLineColor: '#27727b',
    splitLineColor: 'rgba(39, 114, 123, 0.22)',
    colors: ['#c1232b', '#27727b', '#fcce10', '#e87c25', '#b5c334', '#fe8463']
  },
  {
    key: 'roma',
    name: 'Roma 罗马砖红 (官方主题)',
    description: '沉稳深红与青灰对比商务风格',
    backgroundColor: 'transparent',
    textColor: '#f4f4f5',
    subtextColor: '#a1a1aa',
    axisLineColor: '#7e999e',
    splitLineColor: 'rgba(126, 153, 158, 0.22)',
    colors: ['#e01f54', '#001852', '#f5e8c8', '#b8d2c7', '#c6b38e', '#a4d8c2']
  },
  {
    key: 'shine',
    name: 'Shine 明亮锐利 (官方主题)',
    description: '高对比明快几何色彩组合',
    backgroundColor: 'transparent',
    textColor: '#f4f4f5',
    subtextColor: '#a1a1aa',
    axisLineColor: '#6b7280',
    splitLineColor: 'rgba(107, 114, 128, 0.2)',
    colors: ['#c12e34', '#e6b600', '#0098d9', '#2b821d', '#005eaa', '#339ca8']
  },
  {
    key: 'purple-passion',
    name: 'Purple Passion 魅紫 (官方主题)',
    description: '深紫基底配合梦幻粉紫渐变色盘',
    backgroundColor: 'rgba(91, 92, 110, 0.28)',
    textColor: '#f5f3ff',
    subtextColor: '#c4b5fd',
    axisLineColor: '#8a7ca8',
    splitLineColor: 'rgba(138, 124, 168, 0.22)',
    colors: ['#8a7ca8', '#e098c7', '#8fd3e8', '#71669e', '#cc70af', '#7cb4cc']
  },
  {
    key: 'halloween',
    name: 'Halloween 万圣夜橙 (官方主题)',
    description: '暗夜背景搭配高对比活力橙红调',
    backgroundColor: 'rgba(51, 51, 51, 0.35)',
    textColor: '#ffedd5',
    subtextColor: '#fdba74',
    axisLineColor: '#ff715e',
    splitLineColor: 'rgba(255, 113, 94, 0.2)',
    colors: ['#ff715e', '#ffaf51', '#ffee51', '#797fba', '#715c87', '#e07a5f']
  },
  {
    key: 'shadcn-light',
    name: 'Shadcn 极简浅色',
    description: '适合浅色背景或导出打印的清晰配色',
    backgroundColor: '#ffffff',
    textColor: '#18181b',
    subtextColor: '#52525b',
    axisLineColor: '#d4d4d8',
    splitLineColor: '#e4e4e7',
    colors: ['#2563eb', '#059669', '#d97706', '#7c3aed', '#db2777', '#0891b2']
  },
  {
    key: 'ocean-deep',
    name: 'Ocean Deep 深海蓝调',
    description: '深海与天青色系，适合海洋/气象/航运主题',
    backgroundColor: 'transparent',
    textColor: '#e0f2fe',
    subtextColor: '#7dd3fc',
    axisLineColor: '#0369a1',
    splitLineColor: 'rgba(56, 189, 248, 0.16)',
    colors: ['#0284c7', '#38bdf8', '#22d3ee', '#2dd4bf', '#818cf8', '#0ea5e9']
  },
  {
    key: 'forest-emerald',
    name: 'Forest 翡翠生态',
    description: '环保能源与碳中和主题翠绿配色',
    backgroundColor: 'transparent',
    textColor: '#ecfdf5',
    subtextColor: '#6ee7b7',
    axisLineColor: '#059669',
    splitLineColor: 'rgba(16, 185, 129, 0.18)',
    colors: ['#10b981', '#22c55e', '#84cc16', '#14b8a6', '#06b6d4', '#34d399']
  },
  {
    key: 'amber-gold',
    name: 'Amber Gold 金融琥珀金',
    description: '金融风控与营收看板暖金配色',
    backgroundColor: 'transparent',
    textColor: '#fefce8',
    subtextColor: '#fde047',
    axisLineColor: '#ca8a04',
    splitLineColor: 'rgba(234, 179, 8, 0.18)',
    colors: ['#f59e0b', '#eab308', '#fb923c', '#facc15', '#f97316', '#fde047']
  },
  {
    key: 'rose-quartz',
    name: 'Rose Quartz 玫瑰晶粉',
    description: '消费零售与用户增长柔粉紫调配色',
    backgroundColor: 'transparent',
    textColor: '#fdf2f8',
    subtextColor: '#f9a8d4',
    axisLineColor: '#db2777',
    splitLineColor: 'rgba(236, 72, 153, 0.18)',
    colors: ['#ec4899', '#f43f5e', '#a855f7', '#fb7185', '#f472b6', '#c084fc']
  }
]
