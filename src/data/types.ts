export interface Movement {
  readonly id: string
  readonly name: string
  readonly emoji: string
  /** Optional image path (e.g. under public/images/). Emoji is used when absent. */
  readonly image?: string
}

export interface FormMovement {
  readonly movementId: string
  /** Direction is specific to this form, not to the movement itself. */
  readonly direction: string
}

export interface Form {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly emoji: string
  /** Optional YouTube video id; the embed only shows when online. */
  readonly youtubeId?: string
  readonly movements: readonly FormMovement[]
}
