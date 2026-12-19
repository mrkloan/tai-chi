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

// Fresh module state per mount: the catalog store is module-level and loads once.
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

describe('catalog app', () => {
  beforeEach(() => {
    stubFetchWith(forms, movements)
    Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true })
  })

  it('lists all forms on the home page', async () => {
    const wrapper = await mountApp('/')
    const text = wrapper.text()
    expect(text).toContain('24 Form')
    expect(text).toContain('Beginner Short Form')
  })

  it('shows the movements of a form with their directions', async () => {
    const wrapper = await mountApp('/form/beginner-short-form')
    const text = wrapper.text()
    expect(text).toContain('Beginner Short Form')
    expect(text).toContain("Part the Wild Horse's Mane")
    expect(text).toContain('East')
    expect(text).toContain('Closing')
  })

  it('offers the video facade on a form with a YouTube id, when online', async () => {
    const wrapper = await mountApp('/form/24-form')
    expect(wrapper.text()).toContain('Watch the demonstration')
  })

  it('hides the video facade when offline', async () => {
    Object.defineProperty(window.navigator, 'onLine', { value: false, configurable: true })
    const wrapper = await mountApp('/form/24-form')
    expect(wrapper.text()).not.toContain('Watch the demonstration')
    expect(wrapper.text()).toContain('Commencing')
  })

  it('shows a not-found state for an unknown form', async () => {
    const wrapper = await mountApp('/form/does-not-exist')
    expect(wrapper.text()).toContain('Form not found')
  })

  it('shows an error state when the catalog data is malformed', async () => {
    stubFetchWith({ invalid: true }, movements)
    const wrapper = await mountApp('/')
    expect(wrapper.text()).toContain('invalid format')
  })

  it('warns about references to unknown movements', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    stubFetchWith(
      [{ ...forms[0], movements: [{ movementId: 'typo-movement', direction: 'East' }] }],
      movements,
    )
    await mountApp('/')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('typo-movement'))
    warn.mockRestore()
  })
})
