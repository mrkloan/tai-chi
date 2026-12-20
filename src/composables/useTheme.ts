import { computed, onScopeDispose, ref } from 'vue'

const STORAGE_KEY = 'taichi-forms-theme'

type Theme = 'light' | 'dark'

function storedTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : null
  } catch {
    return null
  }
}

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  // Keep the browser UI color in sync (single theme-color meta, see index.html).
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#141513' : '#B03A2E')
}

/**
 * Light/dark theme, persisted in localStorage. Without a stored choice the
 * system preference applies (tracked live); an explicit toggle wins over it.
 * data-theme on <html> drives the CSS tokens (see style.css).
 */
export function useTheme() {
  const theme = ref<Theme>(storedTheme() ?? systemTheme())
  apply(theme.value)

  // Follow the system theme live until the user makes an explicit choice.
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onSystemChange = (event: MediaQueryListEvent) => {
    if (storedTheme() === null) {
      theme.value = event.matches ? 'dark' : 'light'
      apply(theme.value)
    }
  }
  media.addEventListener('change', onSystemChange)
  onScopeDispose(() => media.removeEventListener('change', onSystemChange))

  const isDark = computed(() => theme.value === 'dark')

  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(STORAGE_KEY, theme.value)
    } catch {
      // Persistence is best-effort; the theme still applies for this session.
    }
    apply(theme.value)
  }

  return { isDark, toggle }
}
