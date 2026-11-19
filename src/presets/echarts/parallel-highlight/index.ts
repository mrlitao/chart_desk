import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "parallel-highlight",
  name: "高亮平行坐标图",
  category: 'echarts',
  subCategory: "Parallel 平行坐标系",
  description: "可框选高亮的平行坐标图",
  defaultSize: { width: 460, height: 300 },
  option: {
    "title": {
      "text": "框选筛选实例"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "parallelAxis": [
      {
        "dim": 0,
        "name": "延迟"
      },
      {
        "dim": 1,
        "name": "吞吐"
      },
      {
        "dim": 2,
        "name": "错误率"
      },
      {
        "dim": 3,
        "name": "成本"
      }
    ],
    "parallel": {
      "top": 70,
      "left": 40,
      "right": 50,
      "bottom": 30,
      "parallelAxisDefault": {
        "realtime": false,
        "axisLabel": {
          "color": "#a1a1aa"
        },
        "nameTextStyle": {
          "color": "#a1a1aa"
        }
      }
    },
    "series": [
      {
        "type": "parallel",
        "lineStyle": {
          "width": 2,
          "opacity": 0.55
        },
        "inactiveOpacity": 0.05,
        "activeOpacity": 1,
        "data": [
          [
            65,
            90,
            52,
            851
          ],
          [
            73,
            44,
            2,
            324
          ],
          [
            99,
            50,
            12,
            800
          ],
          [
            71,
            87,
            10,
            701
          ],
          [
            87,
            50,
            21,
            460
          ],
          [
            52,
            72,
            89,
            838
          ],
          [
            68,
            91,
            64,
            965
          ],
          [
            86,
            23,
            59,
            922
          ],
          [
            83,
            80,
            74,
            845
          ],
          [
            96,
            71,
            80,
            578
          ],
          [
            49,
            22,
            82,
            643
          ],
          [
            52,
            44,
            32,
            557
          ],
          [
            75,
            88,
            27,
            872
          ],
          [
            76,
            18,
            57,
            957
          ],
          [
            59,
            26,
            32,
            505
          ],
          [
            45,
            22,
            69,
            781
          ],
          [
            88,
            70,
            50,
            797
          ],
          [
            84,
            84,
            38,
            424
          ],
          [
            47,
            22,
            75,
            838
          ],
          [
            64,
            59,
            28,
            696
          ],
          [
            46,
            99,
            19,
            846
          ],
          [
            60,
            59,
            10,
            777
          ],
          [
            45,
            45,
            58,
            387
          ],
          [
            46,
            40,
            41,
            706
          ]
        ]
      }
    ]
  }
}

export default preset
