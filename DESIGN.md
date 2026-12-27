# Taï Chi PWA — Design Doc

A mobile-first, offline-capable progressive web app for a Taï Chi club: a public
catalog of Taï Chi forms to support the learning process. No accounts, no backend —
everything is static and publicly accessible.

## 1. Technical stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Vue 3 + Vite + TypeScript | Minimal boilerplate for a content-driven catalog, small bundle |
| PWA | `vite-plugin-pwa` (Workbox) | Precache everything (app shell, JSON data, assets) → full offline support |
| Routing | Vue Router, hash mode | GitHub Pages has no SPA fallback; hash URLs survive refresh and deep links |
| Styling | Hand-rolled CSS with custom properties | Two screens; no UI framework needed, keeps bundle tiny |
| i18n | Hand-rolled composable (`src/i18n/`) | Few strings, no pluralization/formatting needs; no new dependency, keeps bundle tiny |
| Data | Static JSON in `public/data/` | Fetched at runtime, precached by the service worker |
| Deploy | GitHub Actions → GitHub Pages | `actions/deploy-pages`, builds on every push to `main` |

## 2. Data model

Two statically declared JSON documents:

- `public/data/movements.json` — the fixed movement vocabulary:
  `{ id, name, emoji }`. Emojis are used instead of images for now (no assets yet);
  an optional `image` field can be added later without changing the forms.
- `public/data/forms.json` — the forms:
  `{ id, title, description, emoji, type, families, clubs?, youtubeIds?, movements: FormEntry[] }`

### Form entries: movements and hints

The `movements` array on a form is a list of **entries**, each of which is
either a **movement** or a **hint**, discriminated by which field is present:

- **Movement entry**: `{ movementId, direction, side? }` — references a movement
  from the vocabulary, with a direction key and an optional side (`left`/`right`)
  displayed in parentheses after the name.
- **Hint entry**: `{ hint: LocalizedString }` — a free-form localized text
  displayed between movements, providing context (breathing cues, key points,
  transitions). Hints have no number, no emoji, and no direction; they render
  as a visually distinct block (italic, muted, 💡 icon) in the movement list.

The discriminator is structural: an entry with `movementId` is a movement, an
entry with `hint` is a hint. Existing forms need no migration — entries without
a `hint` field are movements. The field name `movements` is kept for backward
compatibility even though it now also carries hints.

```json
// forms.json — movements array with interleaved hints
"movements": [
  { "movementId": "commencing", "direction": "north" },
  { "hint": { "fr-FR": "Respirez profondément, ancrez les pieds.", "en-GB": "Breathe deeply, root your feet." } },
  { "movementId": "brush-knee-twist-step", "direction": "west", "side": "left" },
  { "movementId": "brush-knee-twist-step", "direction": "west", "side": "right" },
  { "hint": { "fr-FR": "Gardez le dos droit pendant la transition." } },
  { "movementId": "closing", "direction": "north" }
]
```

All user-facing text in the data is a **localized string**: a record keyed by
locale code (`fr-FR`, `en-GB`, `zh-CN`, `uk-UA`) — see section 4. The **direction
lives on the form's movement entry**, not on the movement itself: the same movement
can face different directions in different forms. Directions are a closed
vocabulary stored as **keys** (`north`, `south`, `east`, `west`, `north-east`,
`north-west`, `south-east`, `south-west`), translated through the UI messages so
the JSON stays compact. The optional **side** (`left`/`right`) is also a key,
translated via `side.*` UI messages and displayed in parentheses after the
movement name.

The **classification** of a form uses the same key pattern:

- `type` — a single key from the closed vocabulary `qi-gong`, `fists`, `sword`,
  `staff`, `fan`. Each type carries its own emoji; labels are translated via
  `type.*` UI messages.
- `families` — a non-empty array of keys from `yang`, `chen`, translated via
  `family.*` UI messages.
- `clubs` — an optional array of keys (0, 1 or more) from the club vocabulary
  (currently `efmie` only), translated via `club.*` UI messages.

The allowed keys and the type emojis are declared in a typed vocabulary module
(`src/data/vocabularies.ts`). The catalog loader warns about unknown keys (like
it does for unknown direction keys and movement ids); an unknown or untranslated
key is displayed raw as a last resort.

### Video carousel

A form can reference **multiple YouTube videos** via the optional `youtubeIds`
field — an array of video id strings (replacing the previous single `youtubeId`
string). When a form has more than one video, they are displayed in a **carousel**
on the form page: a horizontally scrollable row of video facades with snap
points, one video visible at a time. When a form has exactly one video, it
renders as a single embed (no carousel chrome). The legacy `youtubeId` (singular)
field is still accepted at load time and normalized into `youtubeIds` for
backward compatibility with existing data.

```json
// movements.json
{
  "id": "part-wild-horses-mane",
  "name": {
    "fr-FR": "Séparer la crinière du cheval sauvage (Peng)",
    "en-GB": "Part the Wild Horse's Mane (Peng)",
    "zh-CN": "野马分鬃 (掤)",
    "uk-UA": "Розділити гриву дикого коня (Пен)"
  },
  "emoji": "🐴"
}

// forms.json
{
  "id": "forme-6",
  "title": { "fr-FR": "Forme 6", "en-GB": "Form 6", "zh-CN": "六式", "uk-UA": "Форма 6" },
  "description": { "fr-FR": "…", "en-GB": "…", "zh-CN": "…", "uk-UA": "…" },
  "emoji": "6️⃣",
  "type": "fists",
  "families": ["yang"],
  "clubs": ["efmie"],
  "youtubeIds": ["v1LK9rrX4-8", "abc123def45"],
  "movements": [
    { "movementId": "commencing", "direction": "north" },
    { "hint": { "fr-FR": "Respirez profondément.", "en-GB": "Breathe deeply." } },
    { "movementId": "brush-knee-twist-step", "direction": "west", "side": "left" },
    { "movementId": "closing", "direction": "north" }
  ]
}
```

## 3. Architecture

```
src/
  i18n/            # locales, UI messages, locale state + persistence, helpers
    locales.ts     # supported locales, flags, native labels, default locale
    messages.ts    # typed UI string dictionaries per locale (incl. direction and classification keys)
    index.ts       # reactive locale, setLocale (persists), t/te, keyLabel, resolveLocalized
  data/            # JSON loading + typed accessors (forms, movements)
    vocabularies.ts # allowed type/family/club keys + type emojis
  composables/     # useOnline (connectivity), useFilterSelection (persisted filters), useTheme (persisted theme)
  views/
    HomeView.vue   # filter bar + list of forms: emoji, title, description
    FormView.vue   # header (emoji, title, chips, description) → video carousel → entry list (movements + hints)
  components/
    FormCard.vue, MovementItem.vue, HintItem.vue, YouTubeFacade.vue, VideoCarousel.vue,
    LanguageSelector.vue, FormFilters.vue, Chip.vue, ThemeToggle.vue
public/
  data/forms.json, movements.json
```

Flows:

- **Home** (`/#/`): a filter bar above the list of all existing forms — emoji
  icon, title, description. Three compact dropdowns on a single row (type,
  family, club); each dropdown opens a multi-select option list (options stay
  checked and the list stays open while toggling) and the button shows the
  number of selected values. A form is displayed when it matches **every**
  group that has at least one selected value (AND across groups, OR within a
  group); a group with no selection is ignored. When nothing matches, a
  localized empty state is shown. Filter state is persisted in `localStorage`
  (`taichi-forms-filters`) and restored on the next launch — stored keys that
  are no longer in the vocabularies are dropped. It is not part of the URL.
- **Form page** (`/#/form/:id`): page header with emoji, title, then
  classification chips (type with its emoji, families, clubs) between the
  title and the description; each chip shows its category name (type, family,
  club — localized) as a hover tooltip; then the video carousel (when the
  form has videos and the user is online); then the list of all entries
  composing the form. **Movement entries** render with emoji, name, optional
  side in parentheses, and direction (specific to this form), numbered
  sequentially. **Hint entries** render as a visually distinct block —
  italic, muted color, 💡 icon, no number — interleaved between movements at
  the position declared in the data.
- **Video carousel** (optional per form): rendered between the header and the
  movement list, only when `youtubeIds` is non-empty *and* the user is online
  (`navigator.onLine`). Each video uses a click-to-load facade with a
  lazy-loaded thumbnail from `https://i.ytimg.com/vi/<videoId>/hqdefault.jpg`
  (`referrerpolicy="no-referrer"`), a play button, and a caption. No YouTube
  iframe or player JS loads until the user taps play; the player then uses
  `youtube-nocookie.com`. The thumbnail is still a third-party Google request:
  this avoids loading the YouTube player by default, but does not guarantee
  that the thumbnail host sets no cookies. A strict no-third-party-cookie
  guarantee would require serving build-time thumbnail copies from the app's
  own origin. When there are **multiple videos**, they are laid out in a
  horizontally scrollable row with CSS scroll-snap (one video per "page"),
  with prev/next navigation buttons and a position indicator (e.g. "1 / 3").
  When there is **exactly one video**, it renders as a plain single embed
  with no carousel chrome. Swiping and arrow-key navigation are supported.
  Only the active slide can start playback; leaving a slide resets its player
  so audio does not continue offscreen. Each play control's accessible name
  and iframe title includes its position (for example, `1/3`). Changing forms
  or replacing the video list resets the carousel position.
- **Offline**: the service worker precaches the entire app (shell + JSON). The
  only online-dependent feature is the video carousel, which degrades gracefully
  (hidden entirely when offline).

## 4. Internationalization (i18n)

- **Locales**: `fr-FR` (default), `en-GB`, `zh-CN` (standard Mandarin), `uk-UA`.
- **Language selector**: in the app header, on the right — a single dropdown
  list (native `<select>`), not one flag button per locale. Each option shows
  the locale's flag emoji only (🇫🇷 🇬🇧 🇨🇳 🇺🇦); the native language name is
  kept as the option's `aria-label`/`title` so each choice stays accessible
  and unambiguous. The select shows the active locale's flag, carries
  `t('language')` as `aria-label`, and keeps a tap target ≥ 48px. The header
  title truncates on very narrow screens. Known limitation: embedded Chromium
  contexts without full system font support (e.g. Electron-based app panels)
  render flag emoji as letter pairs ("FR", "GB"); system browsers on
  Windows 11+ and mobile OSes render the flags correctly.
- **App name**: the header title and the document title show the localized
  short name via the `appTitle` message — `Taï Chi` (fr-FR, en-GB), `太极拳`
  (zh-CN), `Тай Чі` (uk-UA). The static `index.html` title matches the default
  locale.
- **Persistence**: the explicit choice is stored in `localStorage`
  (`taichi-forms-locale`) and restored on the next launch. With no stored
  preference, the app uses the default locale `fr-FR`. The `<html lang>`
  attribute and the document title follow the active locale.
- **UI strings**: typed dictionaries in `src/i18n/messages.ts` (every locale must
  define every key — checked at compile time). `t(key)` resolves against the
  active locale, falling back to `fr-FR`.
- **Content strings** (form titles/descriptions, movement names, hint text):
  localized records in the JSON data. Resolution order: active locale → `fr-FR`
  → first available locale, so a missing translation never breaks the UI.
- **Directions**: stored as keys on each form movement entry and translated via
  `direction.*` UI messages. The catalog loader warns about unknown direction
  keys (like it does for unknown movement ids); an untranslated key is displayed
  raw as a last resort.
- **Classification strings**: filter group labels (`filter.type`,
  `filter.family`, `filter.club` — "club" localizes to "association" in
  French), type labels (`type.*`), family labels (`family.*`), club labels
  (`club.*`), and the no-match empty state (`noMatchingForms`) are UI messages
  like any other: every locale defines every key. Proper nouns (Yang, Chen,
  EFMIE) may stay identical across locales.
- **Adding a locale**: add the code to `src/i18n/locales.ts` (code, flag, native
  label), a complete dictionary in `src/i18n/messages.ts`, and the translations
  in the JSON data.

## 5. Design system

- **Layout**: single column, max-width ~640px centered, generous whitespace;
  mobile-first.
- **Color**: one accent (deep red `#B03A2E`) on neutral gray/white. Light/dark
  theme via a header toggle (🌙/☀️, icon shows the mode the click switches to)
  right of the language selector: the choice is persisted in `localStorage`
  (`taichi-forms-theme`), defaults to the system preference
  (`prefers-color-scheme`, tracked live until an explicit choice), and tokens
  switch through `data-theme` on `<html>` plus `color-scheme` (set pre-paint by
  an inline script in `index.html`); the accessible label is the `theme.dark`
  message and the hover title matches the icon (`theme.toDark` for 🌙,
  `theme.toLight` for ☀️).
- **Type**: system font stack (no webfont download, instant offline), large
  readable sizes — readable outdoors, mid-practice.
- **Components**: form cards (emoji + title + description, full-width tap targets
  ≥ 48px), movement list items (emoji in a fixed-size circle where an image would
  go, name + optional side in parentheses + direction), hint blocks (💡 icon +
  italic muted text, no number, visually distinct from movements, full-width),
  sticky back button on the form page, header with title
  on the left and the language selector on the right, classification chips
  (small rounded labels — type with emoji, family, club — read-only on the form
  page between title and description, with the category name as hover tooltip),
  the homepage filter bar (three
  compact dropdowns on a single row, each opening a multi-select option list
  with checkmarks; the button shows the selected count, tap targets ≥ 48px),
  and the video carousel (horizontal scroll-snap row of YouTube facades with
  prev/next buttons and a position indicator, shown only when a form has
  multiple videos; a single video renders without carousel chrome).
- **Icons**: emoji only in the UI — no icon library (flags included). The app
  icon itself (favicon + PWA icons) is the ☯️ emoji: `favicon.svg` renders it
  as centered SVG text; the PNG icons are generated from an embedded master
  bitmap of the Twemoji ☯️ artwork (CC-BY 4.0), recolored to the app accent.

## 6. Deployment

GitHub Actions workflow on push to `main`: install → `vite build` (with
`base: '/tai-chi/'`, matching the repository name — project Pages serves from
`https://<owner>.github.io/<repo>/`; switch back to `'/'` if a custom domain is
configured) → `actions/deploy-pages`.
