/**
 * Helpers for smooth multi-digit numeric input editing with blur/commit clamping.
 */

/** 24-hour cap to prevent 32-bit setTimeout/setInterval overflow (2,147,483,647 ms). */
export const MAX_TIMER_INTERVAL_MS = 86_400_000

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

export function parseFloatInput(
  raw: string | number,
  min: number,
  max?: number
): { valid: boolean; value: number } {
  if (raw === '') return { valid: false, value: min }
  const num = Number(raw)
  if (!Number.isFinite(num)) return { valid: false, value: min }
  const inRange = num >= min && (max === undefined || num <= max)
  return { valid: inRange, value: num }
}

function syncInputEventValue(event: Event | string | number | undefined, next: number): void {
  if (
    event &&
    typeof event === 'object' &&
    'target' in event &&
    event.target instanceof HTMLInputElement &&
    event.target.value !== String(next)
  ) {
    event.target.value = String(next)
  }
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
  syncInputEventValue(event, next)
  return next
}

export function clampFloatValue(
  raw: unknown,
  min: number,
  max: number | undefined,
  fallback: number,
  event?: Event | string | number
): number {
  const num = Number(raw ?? fallback)
  let next = Number.isFinite(num) ? num : fallback
  next = Math.max(min, next)
  if (max !== undefined) next = Math.min(max, next)
  syncInputEventValue(event, next)
  return next
}

/**
 * Clamps an integer that must be either `0` (disabled / conditional) or within `[minPositive, max]`.
 */
export function clampZeroOrMinInteger(
  raw: unknown,
  minPositive: number,
  event?: Event | string | number,
  max?: number
): number {
  const num = Number(raw ?? 0)
  let next = !Number.isFinite(num) || num <= 0 ? 0 : Math.max(minPositive, Math.floor(num))
  if (next > 0 && max !== undefined) {
    next = Math.min(max, next)
  }
  syncInputEventValue(event, next)
  return next
}
