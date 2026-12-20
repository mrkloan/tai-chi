<script setup lang="ts">
import { computed } from 'vue'
import FormCard from '../components/FormCard.vue'
import { useCatalog } from '../data/store'
import { useI18n } from '../i18n'

const { forms, loading, error, retry } = useCatalog()
const { t } = useI18n()

const errorText = computed(() => (error.value ? t(error.value) : ''))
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
    <ul v-else class="card-list">
      <li v-for="form in forms" :key="form.id">
        <FormCard :form="form" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.card-list {
  display: flex;
  flex-direction: column;
  gap: calc(var(--space) * 0.75);
}
</style>
