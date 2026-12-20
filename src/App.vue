<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import LanguageSelector from './components/LanguageSelector.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { loadCatalog } from './data/store'
import { useI18n } from './i18n'

// Start loading the catalog immediately; views react to the store state.
void loadCatalog()

const { t } = useI18n()
</script>

<template>
  <div class="app-shell">
    <header class="app-bar">
      <div class="app-bar__inner">
        <RouterLink to="/" class="app-bar__title">☯️ {{ t('appTitle') }}</RouterLink>
        <div class="app-bar__actions">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </div>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.app-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: calc(var(--space) * 0.75) var(--space);
  padding-top: calc(var(--space) * 0.75 + env(safe-area-inset-top));
}

.app-bar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--space) * 0.5);
  max-width: var(--max-width);
  margin: 0 auto;
}

.app-bar__title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text);
  text-decoration: none;
}

.app-bar__actions {
  display: flex;
  align-items: center;
  gap: calc(var(--space) * 0.5);
  flex-shrink: 0;
}

.app-main {
  flex: 1;
  width: 100%;
  max-width: var(--max-width);
  margin: 0 auto;
  padding: var(--space);
  padding-bottom: calc(var(--space) * 2 + env(safe-area-inset-bottom));
}
</style>
