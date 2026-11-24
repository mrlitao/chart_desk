import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'line-smooth',
  name: '平滑趋势折线图',
  category: 'echarts',
  subCategory: 'Line 折线图',
  description: '双序列平滑折线图，常用于时序指标监控',
  defaultSize: { width: 420, height: 280 },
  option: {
    title: { text: '系统吞吐率实时趋势', subtext: 'QPS / 响应延迟' },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '峰值 QPS',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2.5 },
        data: [820, 932, 901, 1134, 1290, 1330]
      },
      {
        name: '基线水位',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2, type: 'dashed' },
        data: [620, 712, 701, 834, 990, 1030]
      }
    ]
  }
}

export default preset
