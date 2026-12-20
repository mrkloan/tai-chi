<script setup lang="ts">
import { useI18n } from '../i18n'
import { LOCALE_INFOS } from '../i18n/locales'

const { locale, setLocale, t } = useI18n()
</script>

<template>
  <div class="language-selector" role="group" :aria-label="t('language')">
    <button
      v-for="info in LOCALE_INFOS"
      :key="info.code"
      type="button"
      class="language-selector__button"
      :class="{ 'language-selector__button--active': locale === info.code }"
      :aria-label="info.label"
      :aria-pressed="locale === info.code"
      :title="info.label"
      @click="setLocale(info.code)"
    >
      <span aria-hidden="true">{{ info.flag }}</span>
    </button>
  </div>
</template>

<style scoped>
.language-selector {
  display: flex;
  flex-shrink: 0;
  gap: 2px;
}

.language-selector__button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: 0 calc(var(--space) * 0.25);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius);
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}

.language-selector__button:hover {
  background: var(--accent-soft);
}

.language-selector__button--active {
  border-color: var(--accent);
  background: var(--accent-soft);
}
</style>
