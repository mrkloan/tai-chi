<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Form } from '../data/types'
import { useI18n } from '../i18n'

defineProps<{ form: Form }>()

const { resolveLocalized } = useI18n()
</script>

<template>
  <RouterLink :to="`/form/${form.id}`" class="form-card">
    <span class="form-card__emoji" aria-hidden="true">{{ form.emoji }}</span>
    <span class="form-card__body">
      <span class="form-card__title">{{ resolveLocalized(form.title) }}</span>
      <span class="form-card__description">{{ resolveLocalized(form.description) }}</span>
    </span>
    <span class="form-card__chevron" aria-hidden="true">›</span>
  </RouterLink>
</template>

<style scoped>
.form-card {
  display: flex;
  align-items: center;
  gap: var(--space);
  min-height: var(--tap-min);
  padding: var(--space);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  text-decoration: none;
  color: var(--text);
}

.form-card:active {
  background: var(--accent-soft);
}

.form-card__emoji {
  font-size: 2rem;
  line-height: 1;
}

.form-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.form-card__title {
  font-weight: 700;
}

.form-card__description {
  font-size: 0.9rem;
  color: var(--text-muted);
}

.form-card__chevron {
  font-size: 1.5rem;
  color: var(--text-muted);
}
</style>
