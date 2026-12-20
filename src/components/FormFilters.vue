<script setup lang="ts">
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

function toggle(group: Group, key: string) {
  const current = props.selection[group]
  const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key]
  emit('update:selection', { ...props.selection, [group]: next })
}

function isSelected(group: Group, key: string): boolean {
  return props.selection[group].includes(key)
}
</script>

<template>
  <div class="filters">
    <div class="filters__group" role="group" :aria-label="t('filter.type')">
      <span class="filters__label" aria-hidden="true">{{ t('filter.type') }}</span>
      <div class="filters__chips">
        <button
          v-for="type in FORM_TYPES"
          :key="type.key"
          type="button"
          class="filters__chip"
          :class="{ 'filters__chip--selected': isSelected('types', type.key) }"
          :aria-pressed="isSelected('types', type.key)"
          @click="toggle('types', type.key)"
        >
          <span aria-hidden="true">{{ type.emoji }}</span>
          {{ keyLabel(`type.${type.key}`) }}
        </button>
      </div>
    </div>
    <div class="filters__group" role="group" :aria-label="t('filter.family')">
      <span class="filters__label" aria-hidden="true">{{ t('filter.family') }}</span>
      <div class="filters__chips">
        <button
          v-for="family in FORM_FAMILIES"
          :key="family"
          type="button"
          class="filters__chip"
          :class="{ 'filters__chip--selected': isSelected('families', family) }"
          :aria-pressed="isSelected('families', family)"
          @click="toggle('families', family)"
        >
          {{ keyLabel(`family.${family}`) }}
        </button>
      </div>
    </div>
    <div class="filters__group" role="group" :aria-label="t('filter.club')">
      <span class="filters__label" aria-hidden="true">{{ t('filter.club') }}</span>
      <div class="filters__chips">
        <button
          v-for="club in FORM_CLUBS"
          :key="club"
          type="button"
          class="filters__chip"
          :class="{ 'filters__chip--selected': isSelected('clubs', club) }"
          :aria-pressed="isSelected('clubs', club)"
          @click="toggle('clubs', club)"
        >
          {{ keyLabel(`club.${club}`) }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space) * 0.75);
  margin-bottom: var(--space);
}

.filters__group {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space) * 0.25);
}

.filters__label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
}

.filters__chips {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--space) * 0.5);
}

.filters__chip {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space) * 0.25);
  min-height: var(--tap-min);
  padding: 0 calc(var(--space) * 0.75);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 999px;
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
}

.filters__chip:hover {
  background: var(--accent-soft);
}

.filters__chip--selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}
</style>
