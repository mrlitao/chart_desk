import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "lines-effect",
  name: "流光路径图",
  category: 'echarts',
  subCategory: "Lines 路径图",
  description: "带拖尾特效的流动路径",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "数据流向"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "xAxis": {
      "type": "value",
      "min": 0,
      "max": 100,
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#27272a",
          "type": "dashed"
        }
      }
    },
    "yAxis": {
      "type": "value",
      "min": 0,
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
        "type": "lines",
        "coordinateSystem": "cartesian2d",
        "zlevel": 1,
        "effect": {
          "show": true,
          "period": 4,
          "trailLength": 0.4,
          "symbol": "arrow",
          "symbolSize": 7
        },
        "lineStyle": {
          "width": 1.5,
          "opacity": 0.6,
          "curveness": 0.25
        },
        "data": [
          {
            "coords": [
              [
                8,
                20
              ],
              [
                88,
                78
              ]
            ]
          },
          {
            "coords": [
              [
                12,
                85
              ],
              [
                80,
                15
              ]
            ]
          },
          {
            "coords": [
              [
                50,
                5
              ],
              [
                55,
                95
              ]
            ]
          }
        ]
      }
    ]
  }
}

export default preset
