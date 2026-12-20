<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { FORM_CLUBS, FORM_FAMILIES, FORM_TYPES } from '../data/vocabularies'
import type { FilterSelection } from '../data/types'
import { useI18n } from '../i18n'

const props = defineProps<{
  readonly selection: FilterSelection
}>()

const emit = defineEmits<{
  'update:selection': [value: FilterSelection]
}>()

const { t, keyLabel } = useI18n()

type Group = keyof FilterSelection

const rootEl = ref<HTMLElement>()
const openGroup = ref<Group | null>(null)
const activeIndex = ref(0)

const GROUP_ORDER: readonly Group[] = ['types', 'families', 'clubs']

function optionsOf(group: Group): readonly { key: string; emoji?: string }[] {
  if (group === 'types') return FORM_TYPES
  if (group === 'families') return FORM_FAMILIES.map((key) => ({ key }))
  return FORM_CLUBS.map((key) => ({ key }))
}

function countOf(group: Group): number {
  return props.selection[group].length
}

function isSelected(group: Group, key: string): boolean {
  return props.selection[group].includes(key)
}

function toggleSelection(group: Group, key: string) {
  const current = props.selection[group]
  const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key]
  emit('update:selection', { ...props.selection, [group]: next })
}

function openPopup(group: Group) {
  openGroup.value = group
  const options = optionsOf(group)
  const firstSelected = options.findIndex((o) => isSelected(group, o.key))
  activeIndex.value = firstSelected >= 0 ? firstSelected : 0
  void nextTick(() => rootEl.value?.querySelector<HTMLElement>('.filters__popup')?.focus())
}

function closePopup(refocus = false) {
  const group = openGroup.value
  openGroup.value = null
  if (refocus && group) {
    void nextTick(() => {
      const buttons = rootEl.value?.querySelectorAll<HTMLButtonElement>('.filters__button')
      buttons?.[GROUP_ORDER.indexOf(group)]?.focus()
    })
  }
}

function onButtonClick(group: Group) {
  if (openGroup.value === group) closePopup()
  else openPopup(group)
}

function onPopupKeydown(event: KeyboardEvent, group: Group) {
  const options = optionsOf(group)
  const last = options.length - 1
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      activeIndex.value = activeIndex.value === last ? 0 : activeIndex.value + 1
      break
    case 'ArrowUp':
      event.preventDefault()
      activeIndex.value = activeIndex.value === 0 ? last : activeIndex.value - 1
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      toggleSelection(group, options[activeIndex.value].key)
      break
    case 'Escape':
      event.preventDefault()
      closePopup(true)
      break
    case 'Tab':
      closePopup()
      break
  }
}

// Close on click/tap outside the filter bar.
function onDocumentPointerDown(event: PointerEvent) {
  if (openGroup.value && rootEl.value && !rootEl.value.contains(event.target as Node)) {
    closePopup()
  }
}

watch(openGroup, (open) => {
  if (open) document.addEventListener('pointerdown', onDocumentPointerDown)
  else document.removeEventListener('pointerdown', onDocumentPointerDown)
})

onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown))
</script>

<template>
  <div ref="rootEl" class="filters">
    <div class="filters__group">
      <button
        type="button"
        class="filters__button"
        :class="{ 'filters__button--open': openGroup === 'types' }"
        aria-haspopup="listbox"
        :aria-expanded="openGroup === 'types'"
        @click="onButtonClick('types')"
        @keydown.down.prevent="openPopup('types')"
      >
        <span class="filters__button-label">{{ t('filter.type') }}</span>
        <span v-if="countOf('types')" class="filters__count">{{ countOf('types') }}</span>
        <span class="filters__caret" aria-hidden="true">▾</span>
      </button>
      <ul
        v-if="openGroup === 'types'"
        class="filters__popup"
        role="listbox"
        aria-multiselectable="true"
        :aria-label="t('filter.type')"
        :aria-activedescendant="`filter-opt-types-${optionsOf('types')[activeIndex].key}`"
        tabindex="-1"
        @keydown="onPopupKeydown($event, 'types')"
      >
        <li
          v-for="(option, index) in optionsOf('types')"
          :id="`filter-opt-types-${option.key}`"
          :key="option.key"
          role="option"
          :aria-selected="isSelected('types', option.key)"
          class="filters__option"
          :class="{ 'filters__option--active': index === activeIndex }"
          @click="toggleSelection('types', option.key)"
          @mousemove="activeIndex = index"
        >
          <span class="filters__check" aria-hidden="true">
            {{ isSelected('types', option.key) ? '✓' : '' }}
          </span>
          <span v-if="option.emoji" aria-hidden="true">{{ option.emoji }}</span>
          {{ keyLabel(`type.${option.key}`) }}
        </li>
      </ul>
    </div>
    <div class="filters__group">
      <button
        type="button"
        class="filters__button"
        :class="{ 'filters__button--open': openGroup === 'families' }"
        aria-haspopup="listbox"
        :aria-expanded="openGroup === 'families'"
        @click="onButtonClick('families')"
        @keydown.down.prevent="openPopup('families')"
      >
        <span class="filters__button-label">{{ t('filter.family') }}</span>
        <span v-if="countOf('families')" class="filters__count">{{ countOf('families') }}</span>
        <span class="filters__caret" aria-hidden="true">▾</span>
      </button>
      <ul
        v-if="openGroup === 'families'"
        class="filters__popup"
        role="listbox"
        aria-multiselectable="true"
        :aria-label="t('filter.family')"
        :aria-activedescendant="`filter-opt-families-${optionsOf('families')[activeIndex].key}`"
        tabindex="-1"
        @keydown="onPopupKeydown($event, 'families')"
      >
        <li
          v-for="(option, index) in optionsOf('families')"
          :id="`filter-opt-families-${option.key}`"
          :key="option.key"
          role="option"
          :aria-selected="isSelected('families', option.key)"
          class="filters__option"
          :class="{ 'filters__option--active': index === activeIndex }"
          @click="toggleSelection('families', option.key)"
          @mousemove="activeIndex = index"
        >
          <span class="filters__check" aria-hidden="true">
            {{ isSelected('families', option.key) ? '✓' : '' }}
          </span>
          {{ keyLabel(`family.${option.key}`) }}
        </li>
      </ul>
    </div>
    <div class="filters__group">
      <button
        type="button"
        class="filters__button"
        :class="{ 'filters__button--open': openGroup === 'clubs' }"
        aria-haspopup="listbox"
        :aria-expanded="openGroup === 'clubs'"
        @click="onButtonClick('clubs')"
        @keydown.down.prevent="openPopup('clubs')"
      >
        <span class="filters__button-label">{{ t('filter.club') }}</span>
        <span v-if="countOf('clubs')" class="filters__count">{{ countOf('clubs') }}</span>
        <span class="filters__caret" aria-hidden="true">▾</span>
      </button>
      <ul
        v-if="openGroup === 'clubs'"
        class="filters__popup"
        role="listbox"
        aria-multiselectable="true"
        :aria-label="t('filter.club')"
        :aria-activedescendant="`filter-opt-clubs-${optionsOf('clubs')[activeIndex].key}`"
        tabindex="-1"
        @keydown="onPopupKeydown($event, 'clubs')"
      >
        <li
          v-for="(option, index) in optionsOf('clubs')"
          :id="`filter-opt-clubs-${option.key}`"
          :key="option.key"
          role="option"
          :aria-selected="isSelected('clubs', option.key)"
          class="filters__option"
          :class="{ 'filters__option--active': index === activeIndex }"
          @click="toggleSelection('clubs', option.key)"
          @mousemove="activeIndex = index"
        >
          <span class="filters__check" aria-hidden="true">
            {{ isSelected('clubs', option.key) ? '✓' : '' }}
          </span>
          {{ keyLabel(`club.${option.key}`) }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  gap: calc(var(--space) * 0.5);
  margin-bottom: var(--space);
}

.filters__group {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
}

.filters__button {
  display: flex;
  align-items: center;
  gap: calc(var(--space) * 0.25);
  width: 100%;
  min-height: var(--tap-min);
  padding: 0 calc(var(--space) * 0.5);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
}

.filters__button:hover {
  background: var(--accent-soft);
}

.filters__button--open {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.filters__button-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}

.filters__count {
  flex-shrink: 0;
  min-width: 1.25rem;
  padding: 0 calc(var(--space) * 0.25);
  background: var(--accent);
  color: #fff;
  border-radius: 999px;
  font-size: 0.75rem;
  text-align: center;
}

.filters__caret {
  flex-shrink: 0;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.filters__popup {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 20;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-height: 60vh;
  overflow-y: auto;
}

.filters__option {
  display: flex;
  align-items: center;
  gap: calc(var(--space) * 0.5);
  min-height: var(--tap-min);
  padding: 0 calc(var(--space) * 0.5);
  border-radius: calc(var(--radius) - 4px);
  font-size: 0.9rem;
  cursor: pointer;
  white-space: nowrap;
}

.filters__option--active {
  background: var(--accent-soft);
}

.filters__check {
  flex-shrink: 0;
  width: 1rem;
  color: var(--accent);
  font-weight: 700;
}
</style>
