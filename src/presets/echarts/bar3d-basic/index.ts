import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "bar3d-basic",
  name: "3D 柱状图",
  category: 'echarts',
  subCategory: "3D 柱状图",
  description: "基于 echarts-gl 的三维柱状图",
  defaultSize: { width: 460, height: 320 },
  option: {
    "title": {
      "text": "3D 柱状图"
    },
    "tooltip": {},
    "legend": {
      "show": false
    },
    "visualMap": {
      "show": false,
      "max": 16,
      "inRange": {
        "color": [
          "#14532d",
          "#22C55E",
          "#fde047"
        ]
      }
    },
    "xAxis3D": {
      "type": "category",
      "data": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6"
      ]
    },
    "yAxis3D": {
      "type": "category",
      "data": [
        "A",
        "B",
        "C",
        "D",
        "E"
      ]
    },
    "zAxis3D": {
      "type": "value"
    },
    "grid3D": {
      "boxWidth": 180,
      "boxDepth": 80,
      "viewControl": {
        "alpha": 28,
        "beta": 28,
        "distance": 230
      },
      "light": {
        "main": {
          "intensity": 1.2
        },
        "ambient": {
          "intensity": 0.35
        }
      }
    },
    "series": [
      {
        "type": "bar3D",
        "shading": "lambert",
        "data": [
          {
            "value": [
              0,
              0,
              12
            ]
          },
          {
            "value": [
              0,
              1,
              10
            ]
          },
          {
            "value": [
              0,
              2,
              14
            ]
          },
          {
            "value": [
              0,
              3,
              9
            ]
          },
          {
            "value": [
              0,
              4,
              4
            ]
          },
          {
            "value": [
              1,
              0,
              14
            ]
          },
          {
            "value": [
              1,
              1,
              6
            ]
          },
          {
            "value": [
              1,
              2,
              3
            ]
          },
          {
            "value": [
              1,
              3,
              8
            ]
          },
          {
            "value": [
              1,
              4,
              6
            ]
          },
          {
            "value": [
              2,
              0,
              13
            ]
          },
          {
            "value": [
              2,
              1,
              14
            ]
          },
          {
            "value": [
              2,
              2,
              3
            ]
          },
          {
            "value": [
              2,
              3,
              12
            ]
          },
          {
            "value": [
              2,
              4,
              12
            ]
          },
          {
            "value": [
              3,
              0,
              3
            ]
          },
          {
            "value": [
              3,
              1,
              7
            ]
          },
          {
            "value": [
              3,
              2,
              6
            ]
          },
          {
            "value": [
              3,
              3,
              10
            ]
          },
          {
            "value": [
              3,
              4,
              16
            ]
          },
          {
            "value": [
              4,
              0,
              3
            ]
          },
          {
            "value": [
              4,
              1,
              4
            ]
          },
          {
            "value": [
              4,
              2,
              3
            ]
          },
          {
            "value": [
              4,
              3,
              9
            ]
          },
          {
            "value": [
              4,
              4,
              3
            ]
          },
          {
            "value": [
              5,
              0,
              3
            ]
          },
          {
            "value": [
              5,
              1,
              15
            ]
          },
          {
            "value": [
              5,
              2,
              14
            ]
          },
          {
            "value": [
              5,
              3,
              8
            ]
          },
          {
            "value": [
              5,
              4,
              13
            ]
          }
        ]
      }
    ]
  }
}

export default preset
