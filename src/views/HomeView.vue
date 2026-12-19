<script setup lang="ts">
import { useCatalog } from '../data/store'
import FormCard from '../components/FormCard.vue'

const { forms, loading, error, retry } = useCatalog()
</script>

<template>
  <section>
    <h1 class="page-title">Forms</h1>
    <p v-if="loading" class="state">Loading…</p>
    <div v-else-if="error" class="state state--error">
      <p>{{ error }}</p>
      <button type="button" class="retry-button" @click="retry">Try again</button>
    </div>
    <p v-else-if="forms.length === 0" class="state">No forms declared yet.</p>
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
