import type { PresetItem } from '@/types/schema'

/**
 * Automatically scans all component folders grouped by left-panel top tabs:
 * - src/presets/echarts/<component-name>/index.ts     (图表)
 * - src/presets/text/<component-name>/index.ts        (文字)
 * - src/presets/svg/<component-name>/index.ts         (SVG)
 * - src/presets/components/<component-name>/index.ts  (组件)
 *
 * Thumbnails placed in the same folder are discovered automatically:
 *   - `*.light.(svg|png|webp|jpg)`  -> shown in light theme
 *   - `*.dark.(svg|png|webp|jpg)`   -> shown in dark theme
 *   - any other image               -> fallback for both themes
 */
const modules = import.meta.glob<{ default?: PresetItem; preset?: PresetItem }>(
  './*/*/index.ts',
  { eager: true }
)

const thumbModules = import.meta.glob<string>(
  './*/*/*.{webp,png,jpg,jpeg,svg}',
  { eager: true, import: 'default' }
)

export const BUILTIN_MODULAR_PRESETS: PresetItem[] = Object.entries(modules)
  .map(([modPath, mod]): PresetItem | null => {
    const rawItem = mod.default || mod.preset
    if (!rawItem || !rawItem.key || !rawItem.category) return null
    const folderPrefix = modPath.slice(0, modPath.lastIndexOf('/') + 1)
    let light: string | undefined
    let dark: string | undefined
    let plain: string | undefined
    for (const [imgPath, url] of Object.entries(thumbModules)) {
      if (!imgPath.startsWith(folderPrefix)) continue
      const name = imgPath.toLowerCase()
      if (name.includes('.dark.')) dark = url
      else if (name.includes('.light.')) light = url
      else plain = plain ?? url
    }
    return {
      ...rawItem,
      thumbnail: rawItem.thumbnail || plain || light || dark,
      thumbnailLight: rawItem.thumbnailLight || light || plain || dark,
      thumbnailDark: rawItem.thumbnailDark || dark || plain || light
    }
  })
  .filter((item): item is PresetItem => item !== null)