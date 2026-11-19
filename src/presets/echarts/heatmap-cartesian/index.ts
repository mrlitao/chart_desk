import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "heatmap-cartesian",
  name: "笛卡尔热力图",
  category: 'echarts',
  subCategory: "Heatmap 热力图",
  description: "按时段与星期统计的访问热度",
  defaultSize: { width: 440, height: 300 },
  option: {
    "title": {
      "text": "一周访问热度"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "grid": {
      "top": 48,
      "left": 16,
      "right": 16,
      "bottom": 52,
      "containLabel": true
    },
    "xAxis": {
      "type": "category",
      "data": [
        "0h",
        "3h",
        "6h",
        "9h",
        "12h",
        "15h",
        "18h",
        "21h"
      ],
      "splitArea": {
        "show": true
      }
    },
    "yAxis": {
      "type": "category",
      "data": [
        "周一",
        "周二",
        "周三",
        "周四",
        "周五",
        "周六",
        "周日"
      ],
      "splitArea": {
        "show": true
      }
    },
    "visualMap": {
      "min": 0,
      "max": 100,
      "calculable": true,
      "orient": "horizontal",
      "left": "center",
      "bottom": 4,
      "inRange": {
        "color": [
          "#0f172a",
          "#14532d",
          "#22C55E",
          "#bbf7d0"
        ]
      },
      "textStyle": {
        "color": "#a1a1aa"
      }
    },
    "series": [
      {
        "name": "热度",
        "type": "heatmap",
        "data": [
          [
            0,
            0,
            33
          ],
          [
            0,
            1,
            22
          ],
          [
            0,
            2,
            93
          ],
          [
            0,
            3,
            38
          ],
          [
            0,
            4,
            66
          ],
          [
            0,
            5,
            25
          ],
          [
            0,
            6,
            96
          ],
          [
            1,
            0,
            43
          ],
          [
            1,
            1,
            38
          ],
          [
            1,
            2,
            48
          ],
          [
            1,
            3,
            95
          ],
          [
            1,
            4,
            72
          ],
          [
            1,
            5,
            36
          ],
          [
            1,
            6,
            63
          ],
          [
            2,
            0,
            70
          ],
          [
            2,
            1,
            2
          ],
          [
            2,
            2,
            90
          ],
          [
            2,
            3,
            73
          ],
          [
            2,
            4,
            86
          ],
          [
            2,
            5,
            16
          ],
          [
            2,
            6,
            23
          ],
          [
            3,
            0,
            32
          ],
          [
            3,
            1,
            84
          ],
          [
            3,
            2,
            62
          ],
          [
            3,
            3,
            80
          ],
          [
            3,
            4,
            35
          ],
          [
            3,
            5,
            32
          ],
          [
            3,
            6,
            72
          ],
          [
            4,
            0,
            10
          ],
          [
            4,
            1,
            73
          ],
          [
            4,
            2,
            51
          ],
          [
            4,
            3,
            52
          ],
          [
            4,
            4,
            28
          ],
          [
            4,
            5,
            56
          ],
          [
            4,
            6,
            2
          ],
          [
            5,
            0,
            38
          ],
          [
            5,
            1,
            31
          ],
          [
            5,
            2,
            2
          ],
          [
            5,
            3,
            45
          ],
          [
            5,
            4,
            17
          ],
          [
            5,
            5,
            94
          ],
          [
            5,
            6,
            91
          ],
          [
            6,
            0,
            56
          ],
          [
            6,
            1,
            18
          ],
          [
            6,
            2,
            17
          ],
          [
            6,
            3,
            88
          ],
          [
            6,
            4,
            17
          ],
          [
            6,
            5,
            66
          ],
          [
            6,
            6,
            57
          ],
          [
            7,
            0,
            33
          ],
          [
            7,
            1,
            77
          ],
          [
            7,
            2,
            3
          ],
          [
            7,
            3,
            7
          ],
          [
            7,
            4,
            95
          ],
          [
            7,
            5,
            68
          ],
          [
            7,
            6,
            80
          ]
        ],
        "label": {
          "show": false
        },
        "emphasis": {
          "itemStyle": {
            "shadowBlur": 10,
            "shadowColor": "rgba(0,0,0,0.5)"
          }
        }
      }
    ]
  }
}

export default preset
