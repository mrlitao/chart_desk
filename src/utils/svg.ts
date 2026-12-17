/**
 * Sanitizes raw SVG markup before rendering via `v-html` by stripping
 * `<script>`, `<foreignObject>`, inline `on*` event handlers, and `javascript:`/`vbscript:` hrefs.
 */
export function sanitizeSvgMarkup(raw?: string): string {
  if (!raw) return ''
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\s(?:xlink:)?href\s*=\s*("(?:\s*javascript:|\s*vbscript:)[^"]*"|'(?:\s*javascript:|\s*vbscript:)[^']*')/gi,
      ''
    )
}
