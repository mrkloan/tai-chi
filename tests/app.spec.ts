import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import forms from '../public/data/forms.json'
import movements from '../public/data/movements.json'

function stubFetchWith(formsData: unknown, movementsData: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => ({
      ok: true,
      json: async () => (url.includes('forms.json') ? formsData : movementsData),
    })),
  )
}

// jsdom does not implement matchMedia; stub it with a fixed system theme.
// The registered change listener is captured in systemChangeHandler so tests
// can simulate a system theme change.
let systemChangeHandler: ((event: { matches: boolean }) => void) | null = null

function stubMatchMedia(dark: boolean) {
  systemChangeHandler = null
  Object.defineProperty(window, 'matchMedia', {
    value: (query: string) => ({
      matches: dark && query.includes('dark'),
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
        systemChangeHandler = listener
      },
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
    writable: true,
    configurable: true,
  })
}

// Fresh module state per mount: the catalog store and the i18n locale are
// module-level; the locale is re-read from localStorage on each import.
async function mountApp(initialPath: string) {
  vi.resetModules()
  const [
    { default: App },
    { createRouter, createMemoryHistory },
    { default: HomeView },
    { default: FormView },
  ] = await Promise.all([
    import('../src/App.vue'),
    import('vue-router'),
    import('../src/views/HomeView.vue'),
    import('../src/views/FormView.vue'),
  ])
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: HomeView },
      { path: '/form/:id', component: FormView },
    ],
  })
  await router.push(initialPath)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] } })
  await flushPromises()
  return wrapper
}

async function mountMultiVideoForm() {
  stubFetchWith(
    forms.map((form) =>
      form.id === 'form-6'
        ? { ...form, youtubeIds: ['v1LK9rrX4-8', 'wDchdsmvYrY', 'a6qZnwdir0c'] }
        : form,
    ),
    movements,
  )
  return mountApp('/form/form-6')
}

describe('catalog app', () => {
  beforeEach(() => {
    localStorage.clear()
    stubFetchWith(forms, movements)
    stubMatchMedia(false)
    Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true })
  })

  it('lists all forms on the home page, in French by default', async () => {
    const wrapper = await mountApp('/')
    const text = wrapper.text()
    expect(text).toContain('Formes')
    expect(text).toContain('Forme 6')
    expect(text).toContain('Forme 8')
  })

  it('shows the movements of a form with their directions', async () => {
    const wrapper = await mountApp('/form/form-6')
    const text = wrapper.text()
    expect(text).toContain('Forme 6')
    expect(text).toContain('Séparer la crinière du cheval sauvage')
    expect(text).toContain('Ouest')
    expect(text).toContain('Sao Shi (Fermeture)')
  })

  it('shows hints interleaved between movements', async () => {
    const wrapper = await mountApp('/form/form-6')
    const text = wrapper.text()
    expect(text).toContain('Applatir la main droite')
    expect(text).toContain('Prendre le ballon à droite')
  })

  it('offers the video facade on a form with a YouTube id, when online', async () => {
    const wrapper = await mountApp('/form/form-8')
    expect(wrapper.text()).toContain('Voir la démonstration')
  })

  it('shows a direct thumbnail without loading the player before interaction', async () => {
    const wrapper = await mountApp('/form/form-8')
    const thumbnail = wrapper.find('.youtube-facade__thumbnail')
    expect(thumbnail.exists()).toBe(true)
    expect(thumbnail.attributes('src')).toBe(
      'https://i.ytimg.com/vi/wDchdsmvYrY/hqdefault.jpg',
    )
    expect(thumbnail.attributes('alt')).toBe('')
    expect(thumbnail.attributes('loading')).toBe('lazy')
    expect(thumbnail.attributes('referrerpolicy')).toBe('no-referrer')
    expect(wrapper.find('.youtube-facade__poster').attributes('aria-label')).toBe(
      'Lire la vidéo de démonstration de la forme',
    )
    expect(wrapper.find('iframe').exists()).toBe(false)

    await wrapper.find('.youtube-facade__poster').trigger('click')
    expect(wrapper.find('iframe').attributes('src')).toBe(
      'https://www.youtube-nocookie.com/embed/wDchdsmvYrY?autoplay=1&rel=0',
    )
  })

  it('hides the video facade when offline', async () => {
    Object.defineProperty(window.navigator, 'onLine', { value: false, configurable: true })
    const wrapper = await mountApp('/form/form-6')
    expect(wrapper.text()).not.toContain('Voir la démonstration')
    expect(wrapper.text()).toContain('Qi Shi (Ouverture)')
  })

  it('renders only the initial video on form 6 without carousel chrome', async () => {
    const wrapper = await mountApp('/form/form-6')
    expect(wrapper.find('.video-carousel').exists()).toBe(false)
    expect(wrapper.find('.youtube-facade').exists()).toBe(true)
    expect(wrapper.find('.youtube-facade__thumbnail').attributes('src')).toBe(
      'https://i.ytimg.com/vi/v1LK9rrX4-8/hqdefault.jpg',
    )
    expect(wrapper.text()).toContain('Voir la démonstration')
  })

  it('renders a carousel with navigation when a form has multiple videos', async () => {
    const wrapper = await mountMultiVideoForm()
    const carousel = wrapper.find('.video-carousel')
    expect(carousel.exists()).toBe(true)
    // One slide per video id.
    expect(wrapper.findAll('.video-carousel__slide')).toHaveLength(3)
    expect(
      wrapper.findAll('.youtube-facade__poster').map((poster) => poster.attributes('aria-label')),
    ).toEqual([
      'Lire la vidéo de démonstration de la forme 1/3',
      'Lire la vidéo de démonstration de la forme 2/3',
      'Lire la vidéo de démonstration de la forme 3/3',
    ])
    // Position indicator starts at 1 / 3.
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('1 / 3')
    // Prev is disabled on the first slide, next is enabled.
    const navButtons = wrapper.findAll('.video-carousel__nav')
    expect(navButtons).toHaveLength(2)
    expect(navButtons[0].attributes('disabled')).toBeDefined()
    expect(navButtons[1].attributes('disabled')).toBeUndefined()
  })

  it('updates the position indicator on scroll', async () => {
    const wrapper = await mountMultiVideoForm()
    const track = wrapper.find('.video-carousel__track')
    Object.defineProperty(track.element, 'clientWidth', { value: 600, configurable: true })
    // Simulate scrolling to the second slide.
    Object.defineProperty(track.element, 'scrollLeft', { value: 600, configurable: true })
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('2 / 3')
    const navButtons = wrapper.findAll('.video-carousel__nav')
    expect(navButtons[0].attributes('disabled')).toBeUndefined()
    // Scroll to the last slide: next becomes disabled.
    Object.defineProperty(track.element, 'scrollLeft', { value: 1200, configurable: true })
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('3 / 3')
    expect(navButtons[1].attributes('disabled')).toBeDefined()
    // Scroll back to the first slide.
    Object.defineProperty(track.element, 'scrollLeft', { value: 0, configurable: true })
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('1 / 3')
    expect(navButtons[0].attributes('disabled')).toBeDefined()
  })

  it('navigates the carousel with the next/prev buttons', async () => {
    const wrapper = await mountMultiVideoForm()
    const track = wrapper.find('.video-carousel__track')
    Object.defineProperty(track.element, 'clientWidth', { value: 600, configurable: true })
    const navButtons = wrapper.findAll('.video-carousel__nav')
    // Clicking next scrolls the track; jsdom lacks smooth scroll so the
    // component falls back to setting scrollLeft directly.
    await navButtons[1].trigger('click')
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('2 / 3')
    await navButtons[1].trigger('click')
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('3 / 3')
    expect(navButtons[1].attributes('disabled')).toBeDefined()
    await navButtons[0].trigger('click')
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('2 / 3')
  })

  it('supports keyboard navigation in the carousel', async () => {
    const wrapper = await mountMultiVideoForm()
    const carousel = wrapper.find('.video-carousel')
    const track = wrapper.find('.video-carousel__track')
    Object.defineProperty(track.element, 'clientWidth', { value: 600, configurable: true })
    await carousel.trigger('keydown', { key: 'ArrowRight' })
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('2 / 3')
    await carousel.trigger('keydown', { key: 'ArrowLeft' })
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('1 / 3')
  })

  it('stops playback when leaving the active slide', async () => {
    const wrapper = await mountMultiVideoForm()
    await wrapper.findAll('.youtube-facade__poster')[0].trigger('click')
    expect(wrapper.findAll('iframe')).toHaveLength(1)
    expect(wrapper.find('iframe').attributes('src')).toContain('/v1LK9rrX4-8?')

    const track = wrapper.find('.video-carousel__track')
    Object.defineProperty(track.element, 'clientWidth', { value: 600, configurable: true })
    Object.defineProperty(track.element, 'scrollLeft', {
      value: 600,
      configurable: true,
      writable: true,
    })
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('2 / 3')
    expect(wrapper.findAll('iframe')).toHaveLength(0)
    expect(wrapper.findAll('.youtube-facade__poster')).toHaveLength(3)

    await wrapper.findAll('.youtube-facade__poster')[0].trigger('click')
    expect(wrapper.findAll('iframe')).toHaveLength(0)
    await wrapper.findAll('.youtube-facade__poster')[1].trigger('click')
    expect(wrapper.findAll('iframe')).toHaveLength(1)
    expect(wrapper.find('iframe').attributes('src')).toContain('/wDchdsmvYrY?')

    Object.defineProperty(track.element, 'scrollLeft', {
      value: 0,
      configurable: true,
      writable: true,
    })
    await track.trigger('scroll')
    expect(wrapper.findAll('iframe')).toHaveLength(0)
  })

  it('resets position when the video list changes', async () => {
    vi.resetModules()
    const { default: VideoCarousel } = await import('../src/components/VideoCarousel.vue')
    const wrapper = mount(VideoCarousel, { props: { videoIds: ['a', 'b', 'c'] } })
    const track = wrapper.find('.video-carousel__track')
    Object.defineProperty(track.element, 'clientWidth', { value: 600, configurable: true })
    Object.defineProperty(track.element, 'scrollLeft', {
      value: 1200,
      configurable: true,
      writable: true,
    })
    await track.trigger('scroll')
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('3 / 3')

    await wrapper.setProps({ videoIds: ['x', 'y'] })
    expect(wrapper.find('.video-carousel__indicator').text()).toBe('1 / 2')
    expect(track.element.scrollLeft).toBe(0)
  })

  it('normalizes a legacy singular youtubeId into youtubeIds', async () => {
    const legacyForms = [
      { ...forms[0], youtubeIds: undefined, youtubeId: 'v1LK9rrX4-8' },
    ]
    stubFetchWith(legacyForms, movements)
    const wrapper = await mountApp('/form/form-6')
    // Single legacy id renders as a plain embed, not a carousel.
    expect(wrapper.find('.video-carousel').exists()).toBe(false)
    expect(wrapper.find('.youtube-facade').exists()).toBe(true)
    expect(wrapper.text()).toContain('Voir la démonstration')
  })

  it('shows a not-found state for an unknown form', async () => {
    const wrapper = await mountApp('/form/does-not-exist')
    expect(wrapper.text()).toContain('Forme introuvable')
  })

  it('shows an error state when the catalog data is malformed', async () => {
    stubFetchWith({ invalid: true }, movements)
    const wrapper = await mountApp('/')
    expect(wrapper.text()).toContain('format invalide')
  })

  it('warns about references to unknown movements', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubFetchWith(
      [{ ...forms[0], movements: [{ movementId: 'typo-movement', direction: 'east' }] }],
      movements,
    )
    await mountApp('/')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('typo-movement'))
    warn.mockRestore()
  })

  it('warns about unknown direction keys', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubFetchWith(
      [{ ...forms[0], movements: [{ movementId: 'commencing', direction: 'up' }] }],
      movements,
    )
    await mountApp('/')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('up'))
    warn.mockRestore()
  })

  it('filters the forms by type, combining selections within a group (OR)', async () => {
    const wrapper = await mountApp('/')
    const button = (label: string) =>
      wrapper.findAll('.filters__button').find((b) => b.text().includes(label))!
    const option = (label: string) =>
      wrapper.findAll('.filters__option').find((o) => o.text().includes(label))!
    // All catalog forms are "fists"; selecting "Épée" (sword) matches nothing.
    await button('Type').trigger('click')
    await option('Épée').trigger('click')
    expect(wrapper.text()).toContain('Aucune forme ne correspond')
    expect(wrapper.text()).not.toContain('Forme 6')
    // The popup stays open: adding "Poings" to the same group widens the match (OR).
    await option('Poings').trigger('click')
    expect(wrapper.text()).toContain('Forme 6')
    expect(wrapper.text()).toContain('Forme 8')
  })

  it('applies every active filter group together (AND across groups)', async () => {
    const wrapper = await mountApp('/')
    const button = (label: string) =>
      wrapper.findAll('.filters__button').find((b) => b.text().includes(label))!
    const option = (label: string) =>
      wrapper.findAll('.filters__option').find((o) => o.text().includes(label))!
    await button('Type').trigger('click')
    await option('Poings').trigger('click') // type matches all forms
    await button('Famille').trigger('click') // switches to the family dropdown
    await option('Chen').trigger('click') // family matches only form-12-turkey and form-12-interactive
    expect(wrapper.text()).toContain('Forme 12 de Turquie')
    expect(wrapper.text()).not.toContain('Forme 6')
    // Deselecting the family option ignores the group again.
    await option('Chen').trigger('click')
    expect(wrapper.text()).toContain('Forme 6')
  })

  it('supports keyboard interaction in the filter dropdowns', async () => {
    const wrapper = await mountApp('/')
    const button = (label: string) =>
      wrapper.findAll('.filters__button').find((b) => b.text().includes(label))!
    await button('Type').trigger('click')
    const popup = wrapper.find('.filters__popup')
    expect(popup.exists()).toBe(true)
    // Active option starts at the first (qi-gong); ArrowDown moves to fists, Enter toggles it.
    await popup.trigger('keydown', { key: 'ArrowDown' })
    await popup.trigger('keydown', { key: 'Enter' })
    const stored = JSON.parse(localStorage.getItem('taichi-forms-filters') ?? '{}')
    expect(stored.types).toEqual(['fists'])
    // Escape closes the popup.
    await popup.trigger('keydown', { key: 'Escape' })
    await flushPromises()
    expect(wrapper.find('.filters__popup').exists()).toBe(false)
  })

  it('closes the filter dropdown on click outside', async () => {
    const wrapper = await mountApp('/')
    await wrapper.findAll('.filters__button')[0].trigger('click')
    expect(wrapper.find('.filters__popup').exists()).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(wrapper.find('.filters__popup').exists()).toBe(false)
  })

  it('persists the selected filters in localStorage', async () => {
    const wrapper = await mountApp('/')
    const button = (label: string) =>
      wrapper.findAll('.filters__button').find((b) => b.text().includes(label))!
    const option = (label: string) =>
      wrapper.findAll('.filters__option').find((o) => o.text().includes(label))!
    await button('Type').trigger('click')
    await option('Poings').trigger('click')
    const stored = JSON.parse(localStorage.getItem('taichi-forms-filters') ?? '{}')
    expect(stored.types).toEqual(['fists'])
  })

  it('restores the stored filters on the next launch', async () => {
    localStorage.setItem(
      'taichi-forms-filters',
      JSON.stringify({ types: ['sword'], families: [], clubs: [] }),
    )
    const wrapper = await mountApp('/')
    // The stored type filter applies immediately: no fists form matches "sword".
    expect(wrapper.text()).toContain('Aucune forme ne correspond')
    const counts = wrapper.findAll('.filters__count')
    expect(counts).toHaveLength(1)
    expect(counts[0].text()).toBe('1')
  })

  it('drops stored filter keys that are not in the vocabularies', async () => {
    localStorage.setItem(
      'taichi-forms-filters',
      JSON.stringify({ types: ['laser'], families: [], clubs: [] }),
    )
    const wrapper = await mountApp('/')
    expect(wrapper.text()).toContain('Forme 6')
    expect(wrapper.findAll('.filters__count')).toHaveLength(0)
  })

  it('shows classification chips on the form page', async () => {
    const wrapper = await mountApp('/form/form-6')
    const labels = wrapper.findAll('.chip').map((c) => c.text())
    expect(labels.some((l) => l.includes('Poings'))).toBe(true)
    expect(labels.some((l) => l.includes('Yang'))).toBe(true)
    expect(labels.some((l) => l.includes('EFMIE'))).toBe(true)
  })

  it('warns about unknown classification keys', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubFetchWith(
      [{ ...forms[0], type: 'laser', families: ['yang'], clubs: ['efmie'] }],
      movements,
    )
    await mountApp('/')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('laser'))
    warn.mockRestore()
  })
})

describe('i18n', () => {
  beforeEach(() => {
    localStorage.clear()
    stubFetchWith(forms, movements)
    stubMatchMedia(false)
    Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true })
  })

  it('shows a language dropdown with one flag option per locale', async () => {
    const wrapper = await mountApp('/')
    const select = wrapper.find('select.language-selector')
    expect(select.exists()).toBe(true)
    const options = select.findAll('option')
    expect(options).toHaveLength(4)
    const labels = options.map((o) => o.attributes('aria-label'))
    expect(labels).toEqual(['Français', 'English', '中文 (普通话)', 'Українська'])
    const flags = options.map((o) => o.text())
    expect(flags).toEqual(['🇫🇷', '🇬🇧', '🇨🇳', '🇺🇦'])
    // French is the default locale: it is the selected option.
    expect((select.element as HTMLSelectElement).value).toBe('fr-FR')
  })

  it('switches the whole UI and content to English when the dropdown changes', async () => {
    const wrapper = await mountApp('/form/form-6')
    await wrapper.find('select.language-selector').setValue('en-GB')
    const text = wrapper.text()
    expect(text).toContain('Taï Chi')
    expect(text).toContain('Form 6')
    expect(text).toContain("Part the Wild Horse's Mane")
    expect(text).toContain('West')
    expect(text).toContain('Closing')
    expect(text).toContain('← All forms')
    expect((wrapper.find('select.language-selector').element as HTMLSelectElement).value).toBe('en-GB')
  })

  it('remembers the selected language in localStorage', async () => {
    const wrapper = await mountApp('/')
    await wrapper.find('select.language-selector').setValue('en-GB')
    expect(localStorage.getItem('taichi-forms-locale')).toBe('en-GB')
  })

  it('restores the stored language on the next launch', async () => {
    localStorage.setItem('taichi-forms-locale', 'uk-UA')
    const wrapper = await mountApp('/')
    const text = wrapper.text()
    expect(text).toContain('Форми')
    expect(text).toContain('Форма 6')
    expect(text).toContain('Форма 8')
    expect((wrapper.find('select.language-selector').element as HTMLSelectElement).value).toBe('uk-UA')
  })

  it('supports Chinese (standard Mandarin)', async () => {
    localStorage.setItem('taichi-forms-locale', 'zh-CN')
    const wrapper = await mountApp('/form/form-6')
    const text = wrapper.text()
    expect(text).toContain('六式')
    expect(text).toContain('野马分鬃')
    expect(text).toContain('西')
    expect(text).toContain('观看演示')
  })

  it('ignores a stored value that is not a supported locale', async () => {
    localStorage.setItem('taichi-forms-locale', 'de-DE')
    const wrapper = await mountApp('/')
    expect(wrapper.text()).toContain('Forme 6')
  })

  it('updates the document language and title with the locale', async () => {
    const wrapper = await mountApp('/')
    expect(document.documentElement.lang).toBe('fr-FR')
    await wrapper.find('select.language-selector').setValue('en-GB')
    expect(document.documentElement.lang).toBe('en-GB')
    expect(document.title).toBe('Taï Chi')
  })
})

describe('theme', () => {
  beforeEach(() => {
    localStorage.clear()
    stubFetchWith(forms, movements)
    stubMatchMedia(false)
    Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true })
  })

  it('follows the system theme when no choice is stored', async () => {
    stubMatchMedia(true)
    await mountApp('/')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('taichi-forms-theme')).toBeNull()
  })

  it('toggles the theme and persists the choice', async () => {
    const wrapper = await mountApp('/')
    expect(document.documentElement.dataset.theme).toBe('light')
    const button = wrapper.find('.theme-toggle')
    expect(button.attributes('aria-pressed')).toBe('false')
    expect(button.attributes('title')).toBe('Basculer en mode sombre') // moon, FR default locale
    await button.trigger('click')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('taichi-forms-theme')).toBe('dark')
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(button.attributes('title')).toBe('Basculer en mode clair') // sun, FR default locale
    await button.trigger('click')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('taichi-forms-theme')).toBe('light')
  })

  it('restores the stored theme on the next launch, over the system one', async () => {
    localStorage.setItem('taichi-forms-theme', 'dark')
    stubMatchMedia(false)
    await mountApp('/')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('ignores a stored value that is not a theme', async () => {
    localStorage.setItem('taichi-forms-theme', 'blue')
    stubMatchMedia(false)
    await mountApp('/')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('tracks system theme changes until an explicit choice is made', async () => {
    const wrapper = await mountApp('/')
    expect(document.documentElement.dataset.theme).toBe('light')
    systemChangeHandler?.({ matches: true })
    await flushPromises()
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('taichi-forms-theme')).toBeNull()
    // After an explicit choice, later system changes are ignored.
    await wrapper.find('.theme-toggle').trigger('click') // dark -> light, stored
    systemChangeHandler?.({ matches: true })
    await flushPromises()
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
