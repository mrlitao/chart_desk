import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "treemap-levels",
  name: "分层着色矩形树图",
  category: 'echarts',
  subCategory: "Treemap 矩形树图",
  description: "按层级着色的下钻矩形树图",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "存储占用"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "treemap",
        "top": 46,
        "left": 10,
        "right": 10,
        "bottom": 10,
        "breadcrumb": {
          "show": false
        },
        "label": {
          "show": true,
          "color": "#fff"
        },
        "levels": [
          {
            "itemStyle": {
              "borderColor": "#0b1220",
              "borderWidth": 3,
              "gapWidth": 3
            }
          },
          {
            "colorSaturation": [
              0.35,
              0.6
            ],
            "itemStyle": {
              "gapWidth": 2,
              "borderColorSaturation": 0.7
            }
          }
        ],
        "data": [
          {
            "name": "日志",
            "value": 36,
            "children": [
              {
                "name": "app",
                "value": 20
              },
              {
                "name": "nginx",
                "value": 16
              }
            ]
          },
          {
            "name": "数据库",
            "value": 52,
            "children": [
              {
                "name": "主库",
                "value": 30
              },
              {
                "name": "从库",
                "value": 22
              }
            ]
          },
          {
            "name": "备份",
            "value": 28
          }
        ]
      }
    ]
  }
}

export default preset
