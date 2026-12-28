/**
 * Closed classification vocabularies (see openspec/specs/catalog-data/spec.md).
 * Labels are translated via the `type.*`, `family.*` and `club.*` UI messages.
 */

export interface FormType {
  readonly key: string
  readonly emoji: string
}

export const FORM_TYPES: readonly FormType[] = [
  { key: 'qi-gong', emoji: '🧘' },
  { key: 'fists', emoji: '✊' },
  { key: 'sword', emoji: '🗡️' },
  { key: 'staff', emoji: '🪵' },
  { key: 'fan', emoji: '🪭' },
]

export const FORM_FAMILIES: readonly string[] = ['yang', 'chen']

export const FORM_CLUBS: readonly string[] = ['efmie']

/** Emoji of a type key; empty string when the key is unknown. */
export function typeEmoji(key: string): string {
  return FORM_TYPES.find((type) => type.key === key)?.emoji ?? ''
}
