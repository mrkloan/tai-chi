<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import Chip from '../components/Chip.vue'
import HintItem from '../components/HintItem.vue'
import MovementItem from '../components/MovementItem.vue'
import VideoCarousel from '../components/VideoCarousel.vue'
import { useOnline } from '../composables/useOnline'
import { useCatalog } from '../data/store'
import { formVideoIds, isFormMovement } from '../data/types'
import { typeEmoji } from '../data/vocabularies'
import { useI18n } from '../i18n'

const route = useRoute()
const { loading, error, retry, formById, movementById } = useCatalog()
const { t, keyLabel, resolveLocalized } = useI18n()
const isOnline = useOnline()

const form = computed(() => formById(route.params.id as string))

const errorText = computed(() => (error.value ? t(error.value) : ''))

// Map form entries to display data. Hints don't increment the movement number.
const entries = computed(() => {
  let movementNumber = 0
  return (form.value?.movements ?? []).map((entry, index) => {
    if (isFormMovement(entry)) {
      movementNumber++
      return {
        kind: 'movement' as const,
        key: `${entry.movementId}-${index}`,
        number: movementNumber,
        direction: entry.direction,
        side: entry.side,
        movement: movementById(entry.movementId),
      }
    }
    return {
      kind: 'hint' as const,
      key: `hint-${index}`,
      content: entry.hint,
    }
  })
})

// The embed only renders when the form has videos and the user is online.
const videoIds = computed(() => (isOnline.value && form.value ? formVideoIds(form.value) : []))
</script>

<template>
  <p v-if="loading" class="state">{{ t('loading') }}</p>
  <div v-else-if="error" class="state state--error">
    <p>{{ errorText }}</p>
    <button type="button" class="retry-button" @click="retry">{{ t('retry') }}</button>
  </div>
  <section v-else-if="!form" class="state">
    <p>{{ t('formNotFound') }}</p>
    <RouterLink to="/">{{ t('backToForms') }}</RouterLink>
  </section>
  <article v-else>
    <RouterLink to="/" class="back-link">{{ t('backToForms') }}</RouterLink>
    <header class="form-header">
      <span class="form-header__emoji" aria-hidden="true">{{ form.emoji }}</span>
      <h1 class="form-header__title">{{ resolveLocalized(form.title) }}</h1>
      <div class="form-header__chips">
        <Chip
          :emoji="typeEmoji(form.type)"
          :label="keyLabel(`type.${form.type}`)"
          :title="t('filter.type')"
        />
        <Chip
          v-for="family in form.families ?? []"
          :key="family"
          :label="keyLabel(`family.${family}`)"
          :title="t('filter.family')"
        />
        <Chip
          v-for="club in form.clubs ?? []"
          :key="club"
          :label="keyLabel(`club.${club}`)"
          :title="t('filter.club')"
        />
      </div>
      <p class="form-header__description">{{ resolveLocalized(form.description) }}</p>
    </header>
    <VideoCarousel
      v-if="videoIds.length > 0"
      :key="form.id"
      :video-ids="videoIds"
      class="form-video"
    />
    <ol class="movement-list">
      <li v-for="entry in entries" :key="entry.key">
        <MovementItem
          v-if="entry.kind === 'movement'"
          :index="entry.number"
          :movement="entry.movement"
          :direction="entry.direction"
          :side="entry.side"
        />
        <HintItem v-else :content="entry.content" />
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

.form-header__chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: calc(var(--space) * 0.75);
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
