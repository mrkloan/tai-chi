import { readonly, ref } from 'vue'
import { te } from '../i18n'
import type { MessageKey } from '../i18n/messages'
import { isFormMovement, type Form, type Movement } from './types'

const forms = ref<Form[]>([])
const movements = ref<Movement[]>([])
const loading = ref(true)
const error = ref<MessageKey | null>(null)

let loadPromise: Promise<void> | null = null

class CatalogError extends Error {
  constructor(readonly key: MessageKey) {
    super(key)
  }
}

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
          throw new CatalogError('errorLoad')
        }
        const formsData: unknown = await formsRes.json()
        const movementsData: unknown = await movementsRes.json()
        if (!Array.isArray(formsData) || !Array.isArray(movementsData)) {
          throw new CatalogError('errorFormat')
        }
        const loadedForms = formsData as Form[]
        // Normalize legacy singular `youtubeId` into `youtubeIds` array.
        forms.value = loadedForms.map((form) =>
          form.youtubeId && !form.youtubeIds
            ? { ...form, youtubeIds: [form.youtubeId] }
            : form,
        )
        movements.value = movementsData as Movement[]
        // Warn about references to unknown movements or directions so data
        // editors notice typos.
        const knownMovementIds = new Set(movements.value.map((m) => m.id))
        for (const form of forms.value) {
          if (!te(`type.${form.type}`)) {
            console.warn(`Form "${form.id}" uses unknown type "${form.type}".`)
          }
          for (const family of form.families ?? []) {
            if (!te(`family.${family}`)) {
              console.warn(`Form "${form.id}" uses unknown family "${family}".`)
            }
          }
          for (const club of form.clubs ?? []) {
            if (!te(`club.${club}`)) {
              console.warn(`Form "${form.id}" uses unknown club "${club}".`)
            }
          }
          for (const entry of form.movements ?? []) {
            if (!isFormMovement(entry)) continue
            if (!knownMovementIds.has(entry.movementId)) {
              console.warn(
                `Form "${form.id}" references unknown movement "${entry.movementId}".`,
              )
            }
            if (!te(`direction.${entry.direction}`)) {
              console.warn(
                `Form "${form.id}" uses unknown direction "${entry.direction}".`,
              )
            }
            if (entry.side && !te(`side.${entry.side}`)) {
              console.warn(
                `Form "${form.id}" uses unknown side "${entry.side}".`,
              )
            }
          }
        }
      } catch (e) {
        error.value = e instanceof CatalogError ? e.key : 'errorLoad'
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
