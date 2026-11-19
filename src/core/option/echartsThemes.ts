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
 * 8 Curated ECharts Style Theme Presets based on Apache ECharts Style Handbook:
 * https://echarts.apache.org/handbook/zh/concepts/style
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
  }
]
