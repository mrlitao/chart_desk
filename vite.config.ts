import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

const LIB_EXTERNALS = [
  'vue',
  'echarts',
  'echarts-gl',
  'monaco-editor',
  'mqtt',
  '@microsoft/fetch-event-source',
  '@vueuse/core',
  'lucide-vue-next',
  'html-to-image',
  'motion-v',
  'clsx',
  'tailwind-merge',
  'class-variance-authority'
]

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib'

  return {
    plugins: [
      vue(),
      ...(isLib
        ? [
            dts({
              include: ['src/**/*.ts', 'src/**/*.d.ts', 'src/**/*.vue'],
              exclude: ['src/playground/**'],
              copyDtsFiles: true,
              rollupTypes: false
            })
          ]
        : [])
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src')
      },
      dedupe: ['echarts', 'vue']
    },
    optimizeDeps: {
      include: ['echarts', 'echarts-gl']
    },
    ...(isLib
      ? {
          build: {
            lib: {
              entry: resolve(__dirname, 'src/index.ts'),
              name: 'ChartDesk',
              fileName: (format) => (format === 'es' ? 'chart-desk.js' : 'chart-desk.cjs'),
              cssFileName: 'chart-desk',
              formats: ['es', 'cjs']
            },
            rollupOptions: {
              external: (id) =>
                LIB_EXTERNALS.some((pkg) => id === pkg || id.startsWith(`${pkg}/`)),
              output: {
                exports: 'named',
                globals: {
                  vue: 'Vue',
                  echarts: 'echarts'
                }
              }
            }
          }
        }
      : {
          base: process.env.VITE_BASE || './',
          build: {
            outDir: 'dist-playground'
          },
          server: {
            port: 5173
          }
        })
  }
})
