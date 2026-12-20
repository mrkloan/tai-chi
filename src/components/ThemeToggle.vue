<script setup lang="ts">
import { useTheme } from '../composables/useTheme'
import { useI18n } from '../i18n'

const { isDark, toggle } = useTheme()
const { t } = useI18n()
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="t('theme.dark')"
    :aria-pressed="isDark"
    :title="isDark ? t('theme.toLight') : t('theme.toDark')"
    @click="toggle"
  >
    <!-- Icon shows the mode the click will switch to. -->
    <span aria-hidden="true">{{ isDark ? '☀️' : '🌙' }}</span>
  </button>
</template>

<style scoped>
.theme-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: 0 calc(var(--space) * 0.25);
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}

.theme-toggle:hover {
  background: var(--accent-soft);
}
</style>
