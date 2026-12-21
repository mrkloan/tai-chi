import type { Locale } from '../i18n/locales'

/**
 * A user-facing string translated per locale. Resolution order at display time:
 * active locale → default locale (fr-FR) → first available translation.
 */
export type LocalizedString = Partial<Record<Locale, string>>

export interface Movement {
  readonly id: string
  readonly name: LocalizedString
  readonly emoji: string
  /** Optional image path (e.g. under public/images/). Emoji is used when absent. */
  readonly image?: string
}

export interface FormMovement {
  readonly movementId: string
  /**
   * Direction key (north, south, east, west, north-east, north-west,
   * south-east, south-west), translated via the `direction.*` UI messages.
   * Direction is specific to this form, not to the movement itself.
   */
  readonly direction: string
  /**
   * Optional side key (left, right), translated via the `side.*` UI messages.
   * Displayed in parentheses after the movement name when specified.
   */
  readonly side?: string
}

/**
 * A free-form localized hint displayed between movements in a form.
 * Provides context (breathing cues, key points, transitions).
 * Discriminated from FormMovement by the presence of `hint` vs `movementId`.
 */
export interface FormHint {
  readonly hint: LocalizedString
}

/** An entry in a form's movements array: either a movement or a hint. */
export type FormEntry = FormMovement | FormHint

/** Type guard: true when the entry is a movement (has `movementId`). */
export function isFormMovement(entry: FormEntry): entry is FormMovement {
  return 'movementId' in entry
}

export interface Form {
  readonly id: string
  readonly title: LocalizedString
  readonly description: LocalizedString
  readonly emoji: string
  /** Type key (qi-gong, fists, sword, staff, fan), translated via `type.*` messages. */
  readonly type: string
  /** Family keys (yang, chen) — at least one — translated via `family.*` messages. */
  readonly families: readonly string[]
  /** Optional club keys (currently efmie), translated via `club.*` messages. */
  readonly clubs?: readonly string[]
  /** Optional YouTube video id; the embed only shows when online. */
  readonly youtubeId?: string
  readonly movements: readonly FormEntry[]
}

/** Homepage filter state: selected keys per criterion (an empty group is ignored). */
export interface FilterSelection {
  readonly types: readonly string[]
  readonly families: readonly string[]
  readonly clubs: readonly string[]
}
