import { readonly, ref } from 'vue'
import type { LocalizedString } from '../data/types'
import { DEFAULT_LOCALE, isLocale, type Locale } from './locales'
import { MESSAGES, type MessageKey } from './messages'

const STORAGE_KEY = 'taichi-forms-locale'

function initialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    // Storage unavailable (private mode, disabled cookies): fall back to default.
  }
  return DEFAULT_LOCALE
}

const locale = ref<Locale>(initialLocale())

function applyDocumentMetadata() {
  document.documentElement.lang = locale.value
  document.title = t('appTitle')
}

/** Translates a UI message key; falls back to the default locale, then the key. */
export function t(key: MessageKey): string {
  return MESSAGES[locale.value][key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? key
}

/** Whether a message key exists (used to validate data-driven keys like directions). */
export function te(key: string): boolean {
  return key in MESSAGES[locale.value] || key in MESSAGES[DEFAULT_LOCALE]
}

/**
 * Resolves a data-driven message key (direction.*, type.*, family.*, club.*):
 * the translated label, or the raw key when it has no translation.
 */
export function keyLabel(key: string): string {
  return te(key) ? t(key as MessageKey) : key
}

/**
 * Resolves a localized content string: active locale → default locale → first
 * available translation, so a missing translation never breaks the UI.
 * Reads the reactive locale, so templates re-render on locale change.
 */
export function resolveLocalized(text: LocalizedString | undefined): string {
  if (!text) return ''
  return text[locale.value] ?? text[DEFAULT_LOCALE] ?? Object.values(text)[0] ?? ''
}

export function setLocale(next: Locale) {
  locale.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Persistence is best-effort; the locale still applies for this session.
  }
  applyDocumentMetadata()
}

applyDocumentMetadata()

export function useI18n() {
  return {
    locale: readonly(locale),
    setLocale,
    t,
    te,
    keyLabel,
    resolveLocalized,
  }
}
