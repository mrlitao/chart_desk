import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'line-area',
  name: '面积填充折线图',
  category: 'echarts',
  subCategory: 'Line 折线图',
  description: '带半透明面积填充的趋势图',
  defaultSize: { width: 420, height: 280 },
  option: {
    title: { text: '边缘节点网络带宽' },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'Now']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '下行带宽 (Mbps)',
        type: 'line',
        smooth: true,
        symbolSize: 6,
        lineStyle: { width: 2.5 },
        areaStyle: { opacity: 0.35 },
        data: [140, 232, 181, 264, 210, 310]
      }
    ]
  }
}

export default preset
