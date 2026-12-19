<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { loadCatalog } from './data/store'

// Start loading the catalog immediately; views react to the store state.
void loadCatalog()
</script>

<template>
  <div class="app-shell">
    <header class="app-bar">
      <RouterLink to="/" class="app-bar__title">☯️ Taï Chi Forms</RouterLink>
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

.app-bar__title {
  display: block;
  max-width: var(--max-width);
  margin: 0 auto;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text);
  text-decoration: none;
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
