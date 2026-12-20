<script setup lang="ts">
import { computed, ref } from 'vue'
import FormCard from '../components/FormCard.vue'
import FormFilters from '../components/FormFilters.vue'
import { useCatalog } from '../data/store'
import type { FilterSelection } from '../data/types'
import { useI18n } from '../i18n'

const { forms, loading, error, retry } = useCatalog()
const { t } = useI18n()

const errorText = computed(() => (error.value ? t(error.value) : ''))

const selection = ref<FilterSelection>({ types: [], families: [], clubs: [] })

// AND across groups, OR within a group; a group with no selection is ignored.
const filteredForms = computed(() =>
  forms.value.filter((form) => {
    const { types, families, clubs } = selection.value
    if (types.length > 0 && !types.includes(form.type)) return false
    if (families.length > 0 && !(form.families ?? []).some((f) => families.includes(f))) {
      return false
    }
    if (clubs.length > 0 && !(form.clubs ?? []).some((c) => clubs.includes(c))) return false
    return true
  }),
)
</script>

<template>
  <section>
    <h1 class="page-title">{{ t('forms') }}</h1>
    <p v-if="loading" class="state">{{ t('loading') }}</p>
    <div v-else-if="error" class="state state--error">
      <p>{{ errorText }}</p>
      <button type="button" class="retry-button" @click="retry">{{ t('retry') }}</button>
    </div>
    <p v-else-if="forms.length === 0" class="state">{{ t('noForms') }}</p>
    <template v-else>
      <FormFilters v-model:selection="selection" />
      <p v-if="filteredForms.length === 0" class="state">{{ t('noMatchingForms') }}</p>
      <ul v-else class="card-list">
        <li v-for="form in filteredForms" :key="form.id">
          <FormCard :form="form" />
        </li>
      </ul>
    </template>
  </section>
</template>

<style scoped>
.card-list {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space) * 0.75);
}
</style>
