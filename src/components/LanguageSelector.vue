<script setup lang="ts">
import { useI18n } from '../i18n'
import { isLocale, LOCALE_INFOS } from '../i18n/locales'

const { locale, setLocale, t } = useI18n()

function onChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  if (isLocale(value)) setLocale(value)
}
</script>

<template>
  <select
    class="language-selector"
    :value="locale"
    :aria-label="t('language')"
    @change="onChange"
  >
    <option
      v-for="info in LOCALE_INFOS"
      :key="info.code"
      :value="info.code"
      :aria-label="info.label"
      :title="info.label"
    >
      {{ info.flag }}
    </option>
  </select>
</template>

<style scoped>
.language-selector {
  flex-shrink: 0;
  min-height: var(--tap-min);
  padding: 0 calc(var(--space) * 0.25) 0 calc(var(--space) * 0.5);
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}
</style>
