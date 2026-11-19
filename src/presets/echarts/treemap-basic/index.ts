import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "treemap-basic",
  name: "基础矩形树图",
  category: 'echarts',
  subCategory: "Treemap 矩形树图",
  description: "按区域与城市划分的面积占比",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "区域业务量占比"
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
        "roam": false,
        "nodeClick": "zoomToNode",
        "breadcrumb": {
          "show": false
        },
        "label": {
          "show": true,
          "formatter": "{b}",
          "color": "#fff"
        },
        "upperLabel": {
          "show": true,
          "height": 22,
          "color": "#fff"
        },
        "itemStyle": {
          "borderColor": "#0b1220",
          "borderWidth": 2,
          "gapWidth": 2
        },
        "data": [
          {
            "name": "华东",
            "value": 40,
            "children": [
              {
                "name": "上海",
                "value": 18
              },
              {
                "name": "杭州",
                "value": 12
              },
              {
                "name": "南京",
                "value": 10
              }
            ]
          },
          {
            "name": "华南",
            "value": 30,
            "children": [
              {
                "name": "广州",
                "value": 16
              },
              {
                "name": "深圳",
                "value": 14
              }
            ]
          },
          {
            "name": "华北",
            "value": 22,
            "children": [
              {
                "name": "北京",
                "value": 14
              },
              {
                "name": "天津",
                "value": 8
              }
            ]
          },
          {
            "name": "西南",
            "value": 14,
            "children": [
              {
                "name": "成都",
                "value": 9
              },
              {
                "name": "重庆",
                "value": 5
              }
            ]
          }
        ]
      }
    ]
  }
}

export default preset
