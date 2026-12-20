import { ref, watch } from 'vue'
import { FORM_CLUBS, FORM_FAMILIES, FORM_TYPES } from '../data/vocabularies'
import type { FilterSelection } from '../data/types'

const STORAGE_KEY = 'taichi-forms-filters'

const GROUPS = ['types', 'families', 'clubs'] as const

type Group = (typeof GROUPS)[number]

function validKeys(group: Group): readonly string[] {
  if (group === 'types') return FORM_TYPES.map((type) => type.key)
  if (group === 'families') return FORM_FAMILIES
  return FORM_CLUBS
}

function load(): FilterSelection {
  const empty: FilterSelection = { types: [], families: [], clubs: [] }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<Record<Group, unknown>>
    const loaded: { types: string[]; families: string[]; clubs: string[] } = {
      types: [],
      families: [],
      clubs: [],
    }
    for (const group of GROUPS) {
      const stored = parsed[group]
      if (!Array.isArray(stored)) continue
      const valid = validKeys(group)
      // Drop stored keys that are no longer in the vocabularies.
      loaded[group] = stored.filter(
        (key): key is string => typeof key === 'string' && valid.includes(key),
      )
    }
    return loaded
  } catch {
    // Storage unavailable or corrupted JSON: start with no filters.
    return empty
  }
}

/**
 * Homepage filter selection, persisted in localStorage and restored on launch.
 * Stored keys that are no longer in the vocabularies are dropped.
 */
export function useFilterSelection() {
  const selection = ref<FilterSelection>(load())

  watch(
    selection,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        // Persistence is best-effort; the selection still applies for this session.
      }
    },
    { deep: true },
  )

  return { selection }
}
