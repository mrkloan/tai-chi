import { readonly, ref } from 'vue'
import type { Form, Movement } from './types'

const forms = ref<Form[]>([])
const movements = ref<Movement[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

let loadPromise: Promise<void> | null = null

/** Fetches and holds the static catalog (forms + movements). Runs once. */
export function loadCatalog(): Promise<void> {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        error.value = null
        loading.value = true
        const base = import.meta.env.BASE_URL
        const [formsRes, movementsRes] = await Promise.all([
          fetch(`${base}data/forms.json`),
          fetch(`${base}data/movements.json`),
        ])
        if (!formsRes.ok || !movementsRes.ok) {
          throw new Error('Could not load the catalog data.')
        }
        const formsData: unknown = await formsRes.json()
        const movementsData: unknown = await movementsRes.json()
        if (!Array.isArray(formsData) || !Array.isArray(movementsData)) {
          throw new Error('Catalog data has an invalid format.')
        }
        forms.value = formsData as Form[]
        movements.value = movementsData as Movement[]
        // Warn about references to unknown movements so data editors notice typos.
        const knownMovementIds = new Set(movements.value.map((m) => m.id))
        for (const form of forms.value) {
          for (const entry of form.movements ?? []) {
            if (!knownMovementIds.has(entry.movementId)) {
              console.warn(
                `Form "${form.id}" references unknown movement "${entry.movementId}".`,
              )
            }
          }
        }
      } catch (e) {
        error.value = e instanceof Error ? e.message : 'Could not load the catalog data.'
        loadPromise = null
      } finally {
        loading.value = false
      }
    })()
  }
  return loadPromise
}

export function useCatalog() {
  return {
    forms: readonly(forms),
    movements: readonly(movements),
    loading: readonly(loading),
    error: readonly(error),
    retry: () => loadCatalog(),
    formById: (id: string) => forms.value.find((f) => f.id === id),
    movementById: (id: string) => movements.value.find((m) => m.id === id),
  }
}
