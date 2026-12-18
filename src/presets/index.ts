import type { PresetItem } from '../types/schema'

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

interface FolderThumbs {
  light?: string
  dark?: string
  plain?: string
}

const thumbsByFolder = new Map<string, FolderThumbs>()
for (const [imgPath, url] of Object.entries(thumbModules)) {
  const folderPrefix = imgPath.slice(0, imgPath.lastIndexOf('/') + 1)
  const entry = thumbsByFolder.get(folderPrefix) ?? {}
  const name = imgPath.toLowerCase()
  if (name.includes('.dark.')) entry.dark = url
  else if (name.includes('.light.')) entry.light = url
  else entry.plain = entry.plain ?? url
  thumbsByFolder.set(folderPrefix, entry)
}

export const BUILTIN_MODULAR_PRESETS: PresetItem[] = Object.entries(modules)
  .map(([modPath, mod]): PresetItem | null => {
    const rawItem = mod.default || mod.preset
    if (!rawItem || !rawItem.key || !rawItem.category) return null
    const folderPrefix = modPath.slice(0, modPath.lastIndexOf('/') + 1)
    const { light, dark, plain } = thumbsByFolder.get(folderPrefix) ?? {}
    return {
      ...rawItem,
      thumbnail: rawItem.thumbnail || plain || light || dark,
      thumbnailLight: rawItem.thumbnailLight || light || plain || dark,
      thumbnailDark: rawItem.thumbnailDark || dark || plain || light
    }
  })
  .filter((item): item is PresetItem => item !== null)