import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "lines-route",
  name: "折线路径图",
  category: 'echarts',
  subCategory: "Lines 路径图",
  description: "笛卡尔坐标系下的多条多段路径",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "巡检路径"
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
        "polyline": true,
        "lineStyle": {
          "width": 3,
          "opacity": 0.9
        },
        "data": [
          {
            "coords": [
              [
                5,
                10
              ],
              [
                25,
                60
              ],
              [
                45,
                40
              ],
              [
                70,
                85
              ],
              [
                95,
                70
              ]
            ]
          },
          {
            "coords": [
              [
                10,
                90
              ],
              [
                35,
                55
              ],
              [
                60,
                65
              ],
              [
                85,
                20
              ]
            ]
          }
        ]
      }
    ]
  }
}

export default preset
