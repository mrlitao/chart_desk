import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "pictorialbar-clip",
  name: "裁剪象形柱图",
  category: 'echarts',
  subCategory: "PictorialBar 象形柱图",
  description: "图形按数值裁剪的象形柱",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "资源使用率"
    },
    "tooltip": {
      "trigger": "axis"
    },
    "xAxis": {
      "type": "category",
      "data": [
        "CPU",
        "内存",
        "磁盘",
        "带宽"
      ],
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#52525b"
        }
      }
    },
    "yAxis": {
      "type": "value",
      "max": 100,
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#27272a",
          "type": "dashed"
        }
      }
    },
    "series": [
      {
        "type": "pictorialBar",
        "symbol": "triangle",
        "symbolBoundingData": 100,
        "itemStyle": {
          "opacity": 0.15
        },
        "symbolSize": [
          "60%",
          "100%"
        ],
        "data": [
          100,
          100,
          100,
          100
        ],
        "z": 1,
        "silent": true
      },
      {
        "name": "使用率",
        "type": "pictorialBar",
        "symbol": "triangle",
        "symbolClip": true,
        "symbolBoundingData": 100,
        "symbolSize": [
          "60%",
          "100%"
        ],
        "data": [
          62,
          78,
          45,
          88
        ],
        "z": 2
      }
    ]
  }
}

export default preset
