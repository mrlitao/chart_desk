import * as echarts from 'echarts'
import type { EChartsOptionRecord } from '../types/schema'

const GL_TYPES = new Set(['bar3D', 'scatter3D', 'map3D', 'surface', 'globe', 'line3D', 'lines3D', 'polygons3D', 'scatterGL', 'graphGL', 'flowGL', 'linesGL'])

let glPromise: Promise<void> | null = null

/** Built-in tiny demo GeoJSON so `map3D` works without any external map file. */
export const DEMO_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    ['华北', [[0, 6], [8, 6], [9, 10], [3, 12], [0, 9]]],
    ['华东', [[9, 4], [15, 5], [16, 10], [10, 10]]],
    ['华南', [[8, 0], [14, 0], [15, 4], [9, 3]]],
    ['西南', [[0, 0], [7, 0], [8, 4], [1, 5]]],
    ['西北', [[3, 12], [9, 10], [10, 14], [4, 15]]]
  ].map(([name, ring]) => ({
    type: 'Feature',
    properties: { name },
    geometry: { type: 'Polygon', coordinates: [[...(ring as number[][]), (ring as number[][])[0]]] }
  }))
}

/**
 * Lazily loads optional ECharts extensions required by an option
 * (echarts-gl for 3D series, demo map registration for map3D/map).
 */
export async function ensureEchartsExtensions(option: EChartsOptionRecord): Promise<void> {
  const seriesList = Array.isArray(option.series)
    ? option.series
    : option.series
      ? [option.series]
      : []
  const needsGL =
    seriesList.some((s: any) => s?.type && GL_TYPES.has(s.type)) ||
    Boolean(option.grid3D) ||
    Boolean(option.geo3D) ||
    Boolean(option.globe)

  if (needsGL) {
    if (!glPromise) {
      glPromise = import('echarts-gl').then(() => undefined).catch((err) => {
        glPromise = null
        console.warn('[ChartDesk] failed to load echarts-gl:', err)
      })
    }
    await glPromise
  }

  const geoList = Array.isArray(option.geo)
    ? option.geo
    : option.geo
      ? [option.geo]
      : []
  const usesDemoMap =
    seriesList.some((s: any) => s?.map === 'chartdesk-demo') ||
    geoList.some((g: any) => g?.map === 'chartdesk-demo') ||
    (option.geo3D as any)?.map === 'chartdesk-demo'

  if (usesDemoMap && !echarts.getMap('chartdesk-demo')) {
    echarts.registerMap('chartdesk-demo', DEMO_GEOJSON as any)
  }
}
