/**
 * Sanitizes raw SVG markup before rendering via `v-html` by stripping
 * `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`,
 * inline `on*` event handlers, and `javascript:`/`vbscript:`/`data:text/html` URLs.
 */
export function sanitizeSvgMarkup(raw?: string): string {
  if (!raw) return ''
  return raw
    .replace(/<(script|foreignObject|iframe|object|embed)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\s(?:xlink:)?(?:href|src)\s*=\s*("(?:\s*(?:javascript|vbscript):|\s*data:text\/html)[^"]*"|'(?:\s*(?:javascript|vbscript):|\s*data:text\/html)[^']*'|(?:\s*(?:javascript|vbscript):|\s*data:text\/html)[^\s>]+)/gi,
      ''
    )
}
