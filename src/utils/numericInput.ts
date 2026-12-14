/**
 * Helpers for smooth multi-digit numeric input editing with blur/commit clamping.
 */

export function parseIntegerInput(
  raw: string | number,
  min: number,
  max?: number
): { valid: boolean; value: number } {
  if (raw === '') return { valid: false, value: min }
  const num = Number(raw)
  if (!Number.isFinite(num)) return { valid: false, value: min }
  const val = Math.floor(num)
  const inRange = val >= min && (max === undefined || val <= max)
  return { valid: inRange, value: val }
}

export function clampIntegerValue(
  raw: unknown,
  min: number,
  max: number | undefined,
  fallback: number,
  event?: Event | string | number
): number {
  const num = Number(raw ?? fallback)
  let next = Number.isFinite(num) ? Math.floor(num) : fallback
  next = Math.max(min, next)
  if (max !== undefined) next = Math.min(max, next)
  if (
    event &&
    typeof event === 'object' &&
    'target' in event &&
    event.target instanceof HTMLInputElement &&
    event.target.value !== String(next)
  ) {
    event.target.value = String(next)
  }
  return next
}
