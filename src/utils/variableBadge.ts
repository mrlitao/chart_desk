/**
 * Shared Tailwind badge color classes for runtime variable types and sources
 * across GlobalVariablesEditor and VariableSelect.
 */
export const COMPONENT_VAR_BADGE_CLASS =
  'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'

export const GLOBAL_VAR_BADGE_CLASS =
  'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30'

export function getVariableTypeBadgeClass(typeLabel: string): string {
  const key = typeLabel.toLowerCase()
  if (key.includes('number')) {
    return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
  }
  if (key.includes('string')) {
    return 'bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30'
  }
  if (key.includes('boolean')) {
    return 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30'
  }
  if (key.includes('array')) {
    return 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30'
  }
  if (key.includes('object')) {
    return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30'
  }
  return 'bg-muted text-muted-foreground border-border'
}
