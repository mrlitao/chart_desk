import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "sunburst-levels",
  name: "多层分级旭日图",
  category: 'echarts',
  subCategory: "Sunburst 旭日图",
  description: "内外层样式独立配置的旭日图",
  defaultSize: { width: 380, height: 300 },
  option: {
    "title": {
      "text": "预算构成"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "sunburst",
        "data": [
          {
            "name": "研发",
            "children": [
              {
                "name": "前端",
                "value": 8
              },
              {
                "name": "后端",
                "value": 12
              },
              {
                "name": "测试",
                "value": 5
              }
            ]
          },
          {
            "name": "产品",
            "children": [
              {
                "name": "设计",
                "value": 6
              },
              {
                "name": "运营",
                "value": 7
              }
            ]
          },
          {
            "name": "市场",
            "children": [
              {
                "name": "销售",
                "value": 10
              },
              {
                "name": "客服",
                "value": 4
              }
            ]
          }
        ],
        "center": [
          "50%",
          "56%"
        ],
        "radius": [
          24,
          "78%"
        ],
        "levels": [
          {},
          {
            "r0": "14%",
            "r": "44%",
            "label": {
              "rotate": 0
            }
          },
          {
            "r0": "46%",
            "r": "78%",
            "label": {
              "align": "right",
              "rotate": "tangential",
              "fontSize": 10
            }
          }
        ],
        "itemStyle": {
          "borderWidth": 1.5,
          "borderColor": "#0b1220"
        }
      }
    ]
  }
}

export default preset
