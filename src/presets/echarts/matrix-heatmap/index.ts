import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "matrix-heatmap",
  name: "矩阵热力图",
  category: 'echarts',
  subCategory: "Matrix 矩阵坐标系",
  description: "ECharts 6 矩阵坐标系下的热力图",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "区域季度指标"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "matrix": {
      "top": 56,
      "left": 20,
      "right": 20,
      "bottom": 40,
      "x": {
        "data": [
          "华东",
          "华南",
          "华北",
          "西南"
        ]
      },
      "y": {
        "data": [
          "Q1",
          "Q2",
          "Q3",
          "Q4"
        ]
      }
    },
    "visualMap": {
      "min": 0,
      "max": 100,
      "orient": "horizontal",
      "left": "center",
      "bottom": 4,
      "inRange": {
        "color": [
          "#0f172a",
          "#22C55E"
        ]
      },
      "textStyle": {
        "color": "#a1a1aa"
      }
    },
    "series": [
      {
        "type": "heatmap",
        "coordinateSystem": "matrix",
        "data": [
          [
            0,
            0,
            24
          ],
          [
            0,
            1,
            41
          ],
          [
            0,
            2,
            40
          ],
          [
            0,
            3,
            40
          ],
          [
            1,
            0,
            75
          ],
          [
            1,
            1,
            51
          ],
          [
            1,
            2,
            59
          ],
          [
            1,
            3,
            96
          ],
          [
            2,
            0,
            87
          ],
          [
            2,
            1,
            33
          ],
          [
            2,
            2,
            56
          ],
          [
            2,
            3,
            100
          ],
          [
            3,
            0,
            75
          ],
          [
            3,
            1,
            70
          ],
          [
            3,
            2,
            44
          ],
          [
            3,
            3,
            60
          ]
        ],
        "label": {
          "show": true,
          "color": "#fff"
        }
      }
    ]
  }
}

export default preset
