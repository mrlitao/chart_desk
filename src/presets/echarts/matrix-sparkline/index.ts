import type { PresetItem } from '@/core/presets/PresetRegistry'
// https://echarts.apache.org/examples/zh/editor.html?c=matrix-sparkline&random=4aqofnui4b
const MATRIX_X = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const MATRIX_Y: Array<{ value: string; size?: number }> = [
  { value: '8:00\n~\n10:00' },
  { value: '10:00\n~\n12:00' },
  { value: '12:00\n~\n14:00', size: 48 },
  { value: '14:00\n~\n16:00' },
  { value: '16:00\n~\n18:00' },
  { value: '18:00\n~\n20:00' }
]
const BREAK_ROW_INDEX = 2
const SPARKLINE_POINTS = 60

function formatIsoDate(ms: number): string {
  const d = new Date(ms)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function generateSparklineData(dayCount: number, xidx: number, yidx: number): Array<[string, number]> {
  const rand = createSeededRandom((yidx + 1) * 997 + (xidx + 1) * 131)
  const dayStart = new Date('2025-05-05T00:00:00.000Z')
  dayStart.setUTCDate(xidx + 5)
  const timeStart = dayStart.getTime()
  const sevenDaysMs = 7 * 24 * 3600 * 1000
  const cellData: Array<[string, number]> = []

  let lastVal = Math.round(rand() * 280 + 40)
  let turnCount: number | null = null
  let sign = -1

  for (let idx = 0; idx < dayCount; idx++) {
    if (turnCount === null || idx >= turnCount) {
      turnCount = idx + Math.max(4, Math.round((dayCount / 4) * (1 + (rand() - 0.5) * 0.4)))
      sign = -sign
    }
    const deltaMag = 50
    const delta = Math.round(rand() * deltaMag - deltaMag / 2 + (sign * deltaMag) / 3)
    lastVal = Math.max(0, lastVal + delta)
    cellData.push([formatIsoDate(timeStart + idx * sevenDaysMs), lastVal])
  }

  return cellData
}

function buildMatrixSparklineOption() {
  const grid: Record<string, any>[] = []
  const xAxis: Record<string, any>[] = []
  const yAxis: Record<string, any>[] = []
  const series: Record<string, any>[] = []

  MATRIX_Y.forEach((yItem, yidx) => {
    if (yidx === BREAK_ROW_INDEX) return
    MATRIX_X.forEach((xval, xidx) => {
      const id = `${xidx}|${yidx}`
      grid.push({
        id,
        coordinateSystem: 'matrix',
        coord: [xval, yItem.value],
        top: 8,
        bottom: 8,
        left: 'center',
        width: '88%',
        containLabel: true
      })
      xAxis.push({
        type: 'category',
        id,
        gridId: id,
        scale: true,
        axisTick: { show: false },
        axisLabel: { show: false },
        axisLine: { show: false },
        splitLine: { show: false }
      })
      yAxis.push({
        type: 'value',
        id,
        gridId: id,
        interval: Number.MAX_SAFE_INTEGER,
        scale: true,
        axisLabel: {
          showMaxLabel: true,
          fontSize: 9
        },
        axisLine: { show: false },
        axisTick: { show: false }
      })
      series.push({
        name: `${xval} ${yItem.value.replace(/\n/g, ' ')}`,
        xAxisId: id,
        yAxisId: id,
        type: 'line',
        symbol: 'none',
        lineStyle: {
          width: 1.5
        },
        data: generateSparklineData(SPARKLINE_POINTS, xidx, yidx)
      })
    })
  })

  return {
    title: {
      text: '矩阵迷你折线图 (Sparkline)'
    },
    legend: {
      show: false
    },
    tooltip: {
      trigger: 'axis'
    },
    matrix: {
      x: {
        data: MATRIX_X,
        levelSize: 34,
        label: {
          fontSize: 13
        }
      },
      y: {
        data: MATRIX_Y,
        levelSize: 64,
        label: {
          fontSize: 11
        }
      },
      corner: {
        data: [
          {
            coord: [-1, -1],
            value: 'Time'
          }
        ],
        label: {
          fontSize: 13
        }
      },
      body: {
        data: [
          {
            coord: [null, BREAK_ROW_INDEX],
            coordClamp: true,
            mergeCells: true,
            value: 'Break',
            label: {
              color: '#94a3b8',
              fontSize: 14
            }
          }
        ]
      },
      top: 56,
      bottom: 68,
      width: '92%',
      left: 'center'
    },
    dataZoom: [
      {
        type: 'slider',
        xAxisIndex: 'all',
        left: '8%',
        right: '8%',
        bottom: 18,
        height: 26,
        throttle: 120
      },
      {
        type: 'inside',
        xAxisIndex: 'all',
        throttle: 120
      }
    ],
    grid,
    xAxis,
    yAxis,
    series
  }
}

export const preset: PresetItem = {
  key: 'matrix-sparkline',
  name: '矩阵迷你折线图',
  category: 'echarts',
  subCategory: 'Matrix 矩阵坐标系',
  description: 'ECharts 6 矩阵坐标系单元格内嵌多组迷你折线图（Sparkline），支持合并午休行与全局 dataZoom 联动缩放',
  defaultSize: { width: 640, height: 440 },
  option: buildMatrixSparklineOption()
}

export default preset
