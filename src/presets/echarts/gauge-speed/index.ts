import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'gauge-speed',
  name: '实时速率仪表盘',
  category: 'echarts',
  subCategory: 'Gauge 仪表盘',
  description: '环形进度仪表盘，适合 CPU / 内存负载监控',
  defaultSize: { width: 360, height: 280 },
  option: {
    title: { text: '核心集群平均负载' },
    tooltip: { formatter: '{a} <br/>{b} : {c}%' },
    series: [
      {
        name: '集群负载',
        type: 'gauge',
        min: 0,
        max: 100,
        splitNumber: 10,
        center: ['50%', '58%'],
        radius: '78%',
        progress: { show: true, width: 10, roundCap: true },
        axisLine: { lineStyle: { width: 10 } },
        axisTick: { show: false },
        splitLine: { length: 8, lineStyle: { width: 1.5, color: '#71717a' } },
        axisLabel: { distance: 14, color: '#a1a1aa', fontSize: 10 },
        pointer: { show: true, length: '60%', width: 5 },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: '#f4f4f5',
          fontSize: 20,
          offsetCenter: [0, '65%']
        },
        data: [{ value: 68, name: 'CPU 利用率' }]
      }
    ]
  }
}

export default preset
