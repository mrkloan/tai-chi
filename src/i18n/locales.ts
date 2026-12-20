export const LOCALES = ['fr-FR', 'en-GB', 'zh-CN', 'uk-UA'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'fr-FR'

export interface LocaleInfo {
  readonly code: Locale
  /** Flag emoji shown in the language selector. */
  readonly flag: string
  /** Native language name, used as accessible label (not translated). */
  readonly label: string
}

export const LOCALE_INFOS: readonly LocaleInfo[] = [
  { code: 'fr-FR', flag: '🇫🇷', label: 'Français' },
  { code: 'en-GB', flag: '🇬🇧', label: 'English' },
  { code: 'zh-CN', flag: '🇨🇳', label: '中文 (普通话)' },
  { code: 'uk-UA', flag: '🇺🇦', label: 'Українська' },
]

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}
