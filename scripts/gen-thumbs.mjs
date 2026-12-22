// Generates theme-aware (light/dark) SVG thumbnails for every ECharts preset folder.
//   node scripts/gen-thumbs.mjs
// Output: src/presets/echarts/<key>/thumb.light.svg + thumb.dark.svg
// Folders that already contain a hand-picked plain image (e.g. bar-simple.webp) keep it
// as the light thumbnail and only get a generated dark one.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const echarts = require('echarts')
const ROOT = path.resolve('src/presets/echarts')
const W = 320
const H = 200
const PALETTE = ['#22C55E', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4']
const GL = new Set(['bar3D', 'scatter3D', 'map3D'])

const THEMES = {
  light: { bg: '#ffffff', text: '#334155', sub: '#64748b', line: '#e2e8f0' },
  dark: { bg: '#0b1220', text: '#cbd5e1', sub: '#94a3b8', line: '#1e293b' }
}
const LIGHT_MAP = { '#27272a': '#e2e8f0', '#52525b': '#94a3b8', '#a1a1aa': '#64748b', '#e4e4e7': '#334155', '#f4f4f5': '#1e293b', '#d4d4d8': '#475569', '#3f3f46': '#cbd5e1', '#18181b': '#ffffff', '#0b1220': '#ffffff' }

function prepare(option, theme) {
  let json = JSON.stringify(option)
  if (theme === 'light') for (const [a, b] of Object.entries(LIGHT_MAP)) json = json.split(a).join(b)
  const o = JSON.parse(json)
  const t = THEMES[theme]
  for (const k of ['title', 'toolbox', 'dataZoom', 'tooltip']) delete o[k]
  o.legend = { show: false }
  o.animation = false
  o.color = PALETTE
  o.backgroundColor = t.bg
  o.textStyle = { color: t.text, fontSize: 10, fontFamily: 'sans-serif' }
  if ((o.xAxis || o.yAxis) && !o.matrix && !Array.isArray(o.grid)) {
    o.grid = { top: 14, left: 10, right: 12, bottom: 12, containLabel: true }
  }
  for (const k of ['calendar', 'parallel', 'singleAxis', 'matrix']) if (o[k] && typeof o[k].top === 'number') o[k].top = 10
  if (o.matrix && Array.isArray(o.grid)) {
    o.matrix.bottom = 10
    o.matrix.left = 8
    o.matrix.right = 8
    delete o.matrix.width
    if (o.matrix.x) {
      o.matrix.x.levelSize = 20
      o.matrix.x.label = { ...(o.matrix.x.label || {}), fontSize: 9, color: t.text }
    }
    if (o.matrix.y) {
      o.matrix.y.levelSize = 42
      o.matrix.y.label = { ...(o.matrix.y.label || {}), fontSize: 8, color: t.sub }
      if (Array.isArray(o.matrix.y.data)) {
        o.matrix.y.data = o.matrix.y.data.map((d) =>
          d && typeof d === 'object' && d.size ? { ...d, size: 18 } : d
        )
      }
    }
    if (o.matrix.corner) {
      o.matrix.corner.label = { ...(o.matrix.corner.label || {}), fontSize: 9, color: t.sub }
    }
    if (o.matrix.body && Array.isArray(o.matrix.body.data)) {
      o.matrix.body.data = o.matrix.body.data.map((d) =>
        d && typeof d === 'object'
          ? { ...d, label: { ...(d.label || {}), fontSize: 10 } }
          : d
      )
    }
    for (const g of o.grid) {
      g.top = 3
      g.bottom = 3
      g.containLabel = false
    }
    if (Array.isArray(o.yAxis)) {
      for (const y of o.yAxis) {
        y.axisLabel = { show: false }
        y.splitLine = { show: false }
      }
    }
  }
  if (o.calendar) { o.calendar.cellSize = ['auto', 8]; o.calendar.top = 18; delete o.calendar.yearLabel }
  if (o.visualMap && !Array.isArray(o.visualMap)) o.visualMap = { ...o.visualMap, show: false }
  const series = Array.isArray(o.series) ? o.series : []
  for (const s of series) {
    if (typeof s.top === 'number' && s.top > 20) s.top = 8
    if (typeof s.bottom === 'number' && s.bottom > 30) s.bottom = 8
    if (s.label && typeof s.label === 'object' && s.label.fontSize) s.label.fontSize = 9
    if (Array.isArray(s.center) && typeof s.center[1] === 'string') s.center[1] = '52%'
  }
  return o
}

// ---------- hand drawn 3D thumbnails ----------
function iso(x, y, h, c) {
  const w = 16, d = 8
  const px = 40 + x * 22 + y * 14
  const py = 150 + y * 8 - x * 4
  const top = `${px},${py - h} ${px + w},${py - h - d} ${px + w + 14},${py - h} ${px + 14},${py - h + d}`
  const left = `${px},${py - h} ${px + 14},${py - h + d} ${px + 14},${py + d} ${px},${py}`
  const right = `${px + 14},${py - h + d} ${px + w + 14},${py - h} ${px + w + 14},${py} ${px + 14},${py + d}`
  return `<polygon points="${left}" fill="${c}" opacity=".78"/><polygon points="${right}" fill="${c}" opacity=".55"/><polygon points="${top}" fill="${c}"/>`
}
function svg3d(kind, theme) {
  const t = THEMES[theme]
  let body = ''
  if (kind === 'bar3d-basic') {
    const hs = [[30, 52, 40, 66], [46, 24, 58, 36], [20, 62, 34, 48]]
    hs.forEach((row, y) => row.forEach((h, x) => { body += iso(x, y, h, PALETTE[(x + y) % 3]) }))
  } else if (kind === 'scatter3d-basic') {
    body += `<path d="M60 160 L200 160 L270 118 M60 160 L60 40" stroke="${t.line}" stroke-width="1.5" fill="none"/>`
    const pts = []
    let s = 5
    for (let i = 0; i < 46; i++) { s = (s * 9301 + 49297) % 233280; const a = s / 233280; s = (s * 9301 + 49297) % 233280; const b = s / 233280; pts.push([70 + a * 180, 150 - b * 100 - a * 28, 2 + b * 3.5, PALETTE[i % 3]]) }
    pts.forEach(([x, y, r, c]) => { body += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity=".85"/>` })
  } else {
    const polys = [['M70 120 L130 100 L150 130 L100 150 Z', 0], ['M135 98 L195 86 L210 118 L152 128 Z', 1], ['M110 70 L170 56 L190 84 L132 96 Z', 2], ['M70 118 L108 66 L128 96 L72 122 Z', 3]]
    polys.forEach(([d, i]) => { body += `<path d="${d}" transform="translate(0 7)" fill="${PALETTE[i % 3]}" opacity=".45"/><path d="${d}" fill="${PALETTE[i % 3]}" stroke="${t.bg}" stroke-width="1.5"/>` })
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${t.bg}"/>${body}</svg>`
}

let done = 0
for (const key of fs.readdirSync(ROOT)) {
  const dir = path.join(ROOT, key)
  if (!fs.statSync(dir).isDirectory() || !fs.existsSync(path.join(dir, 'index.ts'))) continue
  const files = fs.readdirSync(dir)
  const hasPlain = files.some((f) => /\.(webp|png|jpe?g|svg)$/i.test(f) && !/\.(light|dark)\./i.test(f))
  const mod = await import(pathToFileURL(path.join(dir, 'index.ts')).href)
  const preset = mod.default || mod.preset
  const is3d = (Array.isArray(preset.option.series) ? preset.option.series : []).some((s) => GL.has(s.type))
  for (const theme of ['light', 'dark']) {
    if (theme === 'light' && hasPlain) continue
    let out
    if (is3d) out = svg3d(key, theme)
    else {
      const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width: W, height: H })
      try {
        chart.setOption(prepare(preset.option, theme))
        out = chart.renderToSVGString()
      } catch (e) {
        console.warn(`! ${key} (${theme}) failed: ${e.message}`)
        out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${THEMES[theme].bg}"/></svg>`
      }
      chart.dispose()
    }
    fs.writeFileSync(path.join(dir, `thumb.${theme}.svg`), out)
    done++
  }
}
console.log(`Generated ${done} thumbnails`)
