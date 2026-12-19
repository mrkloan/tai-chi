# Taï Chi Forms PWA — Design Doc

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
| Data | Static JSON in `public/data/` | Fetched at runtime, precached by the service worker |
| Deploy | GitHub Actions → GitHub Pages | `actions/deploy-pages`, builds on every push to `main` |

## 2. Data model

Two statically declared JSON documents:

- `public/data/movements.json` — the fixed movement vocabulary:
  `{ id, name, emoji }`. Emojis are used instead of images for now (no assets yet);
  an optional `image` field can be added later without changing the forms.
- `public/data/forms.json` — the forms:
  `{ id, title, description, emoji, youtubeId?, movements: [{ movementId, direction }] }`

The **direction lives on the form's movement entry**, not on the movement itself:
the same movement can face different directions in different forms.

```json
// movements.json
{ "id": "part-wild-horse-mane", "name": "Part the Wild Horse's Mane", "emoji": "🐴" }

// forms.json
{
  "id": "24-form",
  "title": "24 Form",
  "description": "The classic short form.",
  "emoji": "☯️",
  "youtubeId": "...",
  "movements": [{ "movementId": "part-wild-horse-mane", "direction": "East" }]
}
```

## 3. Architecture

```
src/
  data/            # JSON loading + typed accessors (forms, movements)
  views/
    HomeView.vue   # list of all forms: emoji, title, description
    FormView.vue   # header (emoji, title, description) → YouTube embed → movement list
  components/
    FormCard.vue, MovementItem.vue, YouTubeFacade.vue
public/
  data/forms.json, movements.json
```

Flows:

- **Home** (`/#/`): list of all existing forms — emoji icon, title, description.
- **Form page** (`/#/form/:id`): page header with emoji, title, description; then
  the list of all movements composing the form, each with emoji, name and
  direction (specific to this form).
- **YouTube embed** (optional per form): rendered between the header and the
  movement list, only when `youtubeId` is present *and* the user is online
  (`navigator.onLine`). Click-to-load facade (thumbnail + play button): no
  YouTube iframe or JS loads until the user taps play.
- **Offline**: the service worker precaches the entire app (shell + JSON). The
  only online-dependent feature is the YouTube embed, which degrades gracefully.

## 4. Design system

- **Layout**: single column, max-width ~640px centered, generous whitespace;
  mobile-first.
- **Color**: one accent (deep red `#B03A2E`) on neutral gray/white; dark mode via
  `prefers-color-scheme`.
- **Type**: system font stack (no webfont download, instant offline), large
  readable sizes — readable outdoors, mid-practice.
- **Components**: form cards (emoji + title + description, full-width tap targets
  ≥ 48px), movement list items (emoji in a fixed-size circle where an image would
  go, name + direction), sticky back button on the form page.
- **Icons**: emoji only — no icon library.

## 5. Deployment

GitHub Actions workflow on push to `main`: install → `vite build` (with
`base: '/tai-chi/'`, matching the repository name — project Pages serves from
`https://<owner>.github.io/<repo>/`; switch back to `'/'` if a custom domain is
configured) → `actions/deploy-pages`.
