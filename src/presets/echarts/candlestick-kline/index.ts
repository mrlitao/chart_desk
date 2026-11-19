import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'candlestick-kline',
  name: '金融行情 K 线图',
  category: 'echarts',
  subCategory: 'Candlestick K线图',
  description: '开盘、收盘、最低、最高四维波动 K 线图',
  defaultSize: { width: 440, height: 280 },
  option: {
    title: { text: '算力指数日 K 线走势' },
    xAxis: {
      type: 'category',
      data: ['11-12', '11-13', '11-14', '11-15', '11-18']
    },
    yAxis: {
      type: 'value',
      scale: true,
      splitLine: { show: true, lineStyle: { color: '#27272a', type: 'dashed' } }
    },
    series: [
      {
        name: '日K',
        type: 'candlestick',
        itemStyle: {
          color: '#ef4444',
          color0: '#10b981',
          borderColor: '#ef4444',
          borderColor0: '#10b981'
        },
        data: [
          [20, 34, 10, 38],
          [40, 35, 30, 50],
          [31, 38, 33, 44],
          [38, 15, 5, 42],
          [18, 42, 16, 48]
        ]
      }
    ]
  }
}

export default preset
