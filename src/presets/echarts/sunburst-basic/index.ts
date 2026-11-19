import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "sunburst-basic",
  name: "基础旭日图",
  category: 'echarts',
  subCategory: "Sunburst 旭日图",
  description: "多层级占比环形图",
  defaultSize: { width: 380, height: 300 },
  option: {
    "title": {
      "text": "人员结构"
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
        "radius": [
          0,
          "78%"
        ],
        "center": [
          "50%",
          "56%"
        ],
        "label": {
          "rotate": "radial",
          "color": "#fff",
          "fontSize": 11
        },
        "itemStyle": {
          "borderRadius": 4,
          "borderWidth": 2,
          "borderColor": "#0b1220"
        }
      }
    ]
  }
}

export default preset
