import type { PresetItem } from '@/core/presets/PresetRegistry'

/**
 * Equirectangular grid + stylized continent texture SVG Data URL for offline 3D Globe rendering.
 */
const GLOBE_SVG_TEXTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="256" viewBox="0 0 512 256">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0a1628"/>
          <stop offset="50%" stop-color="#0f2544"/>
          <stop offset="100%" stop-color="#091322"/>
        </linearGradient>
      </defs>
      <rect width="512" height="256" fill="url(#sea)"/>
      <g stroke="#1e3a5f" stroke-width="0.6" opacity="0.65">
        <line x1="0" y1="64" x2="512" y2="64"/>
        <line x1="0" y1="128" x2="512" y2="128"/>
        <line x1="0" y1="192" x2="512" y2="192"/>
        <line x1="64" y1="0" x2="64" y2="256"/>
        <line x1="128" y1="0" x2="128" y2="256"/>
        <line x1="192" y1="0" x2="192" y2="256"/>
        <line x1="256" y1="0" x2="256" y2="256"/>
        <line x1="320" y1="0" x2="320" y2="256"/>
        <line x1="384" y1="0" x2="384" y2="256"/>
        <line x1="448" y1="0" x2="448" y2="256"/>
      </g>
      <g fill="#164e63" stroke="#22C55E" stroke-width="0.7" opacity="0.85">
        <path d="M55,55 Q95,40 135,62 L145,95 Q110,115 75,105 L52,82 Z"/>
        <path d="M110,125 Q138,125 152,155 L140,205 Q115,215 105,175 Z"/>
        <path d="M235,48 Q275,38 305,58 L295,88 Q255,95 232,78 Z"/>
        <path d="M245,95 Q285,92 308,132 L292,188 Q255,192 242,145 Z"/>
        <path d="M308,45 Q385,35 445,65 L432,115 Q385,130 332,110 L305,82 Z"/>
        <path d="M398,155 Q435,148 455,175 L442,202 Q408,205 395,180 Z"/>
      </g>
    </svg>`
  )

export const preset: PresetItem = {
  key: 'globe-airline',
  name: '3D 地球航线图',
  category: 'echarts',
  subCategory: '3D 地图',
  description: '参考 ECharts GL lines3d-airline-on-globe，展示三维地球与动态全球航线飞线',
  defaultSize: { width: 480, height: 340 },
  option: {
    title: {
      text: '3D 地球全球航线'
    },
    tooltip: {
      show: true
    },
    legend: {
      show: false
    },
    globe: {
      baseTexture: GLOBE_SVG_TEXTURE,
      shading: 'lambert',
      atmosphere: {
        show: true,
        offset: 4,
        color: '#22C55E'
      },
      viewControl: {
        autoRotate: true,
        autoRotateSpeed: 6,
        distance: 190
      },
      light: {
        main: {
          intensity: 1.4
        },
        ambient: {
          intensity: 0.65
        }
      }
    },
    series: [
      {
        name: '全球航线',
        type: 'lines3D',
        coordinateSystem: 'globe',
        effect: {
          show: true,
          trailWidth: 2.5,
          trailLength: 0.28,
          trailOpacity: 1,
          trailColor: '#22C55E'
        },
        lineStyle: {
          width: 1.2,
          color: '#38bdf8',
          opacity: 0.35
        },
        blendMode: 'lighter',
        data: [
          [[116.4, 39.9], [139.7, 35.7]],
          [[116.4, 39.9], [103.8, 1.35]],
          [[116.4, 39.9], [-0.12, 51.5]],
          [[116.4, 39.9], [-74.0, 40.7]],
          [[121.5, 31.2], [-122.4, 37.8]],
          [[121.5, 31.2], [151.2, -33.9]],
          [[-0.12, 51.5], [-74.0, 40.7]],
          [[103.8, 1.35], [55.3, 25.3]],
          [[55.3, 25.3], [2.35, 48.85]],
          [[-74.0, 40.7], [-46.6, -23.5]]
        ]
      }
    ]
  }
}

export default preset
