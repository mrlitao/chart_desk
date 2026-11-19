import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "map3d-basic",
  name: "3D 地图",
  category: 'echarts',
  subCategory: "3D 地图",
  description: "基于 echarts-gl map3D 的示意区域立体地图（内置示意 GeoJSON，可替换为真实地图）",
  defaultSize: { width: 460, height: 320 },
  option: {
    "title": {
      "text": "3D 区域示意地图"
    },
    "tooltip": {},
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "map3D",
        "map": "chartdesk-demo",
        "regionHeight": 4,
        "shading": "lambert",
        "itemStyle": {
          "color": "#22C55E",
          "borderColor": "#bbf7d0",
          "borderWidth": 0.6
        },
        "label": {
          "show": true,
          "textStyle": {
            "color": "#fff",
            "fontSize": 12
          }
        },
        "emphasis": {
          "itemStyle": {
            "color": "#fde047"
          }
        },
        "viewControl": {
          "distance": 80,
          "alpha": 50,
          "beta": 10
        },
        "light": {
          "main": {
            "intensity": 1.2
          },
          "ambient": {
            "intensity": 0.4
          }
        }
      }
    ]
  }
}

export default preset
