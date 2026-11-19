import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "parallel-basic",
  name: "平行坐标图",
  category: 'echarts',
  subCategory: "Parallel 平行坐标系",
  description: "多维指标的平行坐标对比",
  defaultSize: { width: 460, height: 300 },
  option: {
    "title": {
      "text": "服务多维指标"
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
        "name": "CPU%"
      },
      {
        "dim": 1,
        "name": "内存%"
      },
      {
        "dim": 2,
        "name": "磁盘%"
      },
      {
        "dim": 3,
        "name": "QPS"
      },
      {
        "dim": 4,
        "name": "集群",
        "type": "category",
        "data": [
          "A",
          "B",
          "C"
        ]
      }
    ],
    "parallel": {
      "top": 70,
      "left": 40,
      "right": 50,
      "bottom": 30,
      "parallelAxisDefault": {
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
          "width": 1.5,
          "opacity": 0.6
        },
        "smooth": true,
        "data": [
          [
            65,
            90,
            52,
            851,
            0
          ],
          [
            73,
            44,
            2,
            324,
            1
          ],
          [
            99,
            50,
            12,
            800,
            2
          ],
          [
            71,
            87,
            10,
            701,
            0
          ],
          [
            87,
            50,
            21,
            460,
            1
          ],
          [
            52,
            72,
            89,
            838,
            2
          ],
          [
            68,
            91,
            64,
            965,
            0
          ],
          [
            86,
            23,
            59,
            922,
            1
          ],
          [
            83,
            80,
            74,
            845,
            2
          ],
          [
            96,
            71,
            80,
            578,
            0
          ],
          [
            49,
            22,
            82,
            643,
            1
          ],
          [
            52,
            44,
            32,
            557,
            2
          ],
          [
            75,
            88,
            27,
            872,
            0
          ],
          [
            76,
            18,
            57,
            957,
            1
          ],
          [
            59,
            26,
            32,
            505,
            2
          ],
          [
            45,
            22,
            69,
            781,
            0
          ],
          [
            88,
            70,
            50,
            797,
            1
          ],
          [
            84,
            84,
            38,
            424,
            2
          ],
          [
            47,
            22,
            75,
            838,
            0
          ],
          [
            64,
            59,
            28,
            696,
            1
          ],
          [
            46,
            99,
            19,
            846,
            2
          ],
          [
            60,
            59,
            10,
            777,
            0
          ],
          [
            45,
            45,
            58,
            387,
            1
          ],
          [
            46,
            40,
            41,
            706,
            2
          ]
        ]
      }
    ]
  }
}

export default preset
