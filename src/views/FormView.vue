<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCatalog } from '../data/store'
import { useOnline } from '../composables/useOnline'
import MovementItem from '../components/MovementItem.vue'
import YouTubeFacade from '../components/YouTubeFacade.vue'

const route = useRoute()
const { loading, error, retry, formById, movementById } = useCatalog()
const isOnline = useOnline()

const form = computed(() => formById(route.params.id as string))

const movements = computed(() =>
  (form.value?.movements ?? []).map((entry) => ({
    direction: entry.direction,
    movement: movementById(entry.movementId),
  })),
)

// The embed only renders when the form has a video and the user is online.
const videoId = computed(() => (isOnline.value ? form.value?.youtubeId : undefined))
</script>

<template>
  <p v-if="loading" class="state">Loading…</p>
  <div v-else-if="error" class="state state--error">
    <p>{{ error }}</p>
    <button type="button" class="retry-button" @click="retry">Try again</button>
  </div>
  <section v-else-if="!form" class="state">
    <p>Form not found.</p>
    <RouterLink to="/">Back to all forms</RouterLink>
  </section>
  <article v-else>
    <RouterLink to="/" class="back-link">← All forms</RouterLink>
    <header class="form-header">
      <span class="form-header__emoji" aria-hidden="true">{{ form.emoji }}</span>
      <h1 class="form-header__title">{{ form.title }}</h1>
      <p class="form-header__description">{{ form.description }}</p>
    </header>
    <YouTubeFacade v-if="videoId" :video-id="videoId" class="form-video" />
    <ol class="movement-list">
      <li v-for="(entry, index) in movements" :key="`${entry.movement?.id ?? 'unknown'}-${index}`">
        <MovementItem :index="index + 1" :movement="entry.movement" :direction="entry.direction" />
      </li>
    </ol>
  </article>
</template>

<style scoped>
.form-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: calc(var(--space) * 0.5);
  padding: calc(var(--space) * 1.5) 0 var(--space);
}

.form-header__emoji {
  font-size: 3.5rem;
  line-height: 1;
}

.form-header__title {
  font-size: 1.6rem;
}

.form-header__description {
  color: var(--text-muted);
  max-width: 46ch;
}

.form-video {
  margin-bottom: var(--space);
}

.movement-list {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0 var(--space);
}
</style>
