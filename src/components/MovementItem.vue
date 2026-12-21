<script setup lang="ts">
import { computed } from 'vue'
import type { Movement } from '../data/types'
import { useI18n } from '../i18n'
import type { MessageKey } from '../i18n/messages'

const props = defineProps<{
  index: number
  movement: Movement | undefined
  direction: string
  side?: string
}>()

const { t, te, resolveLocalized } = useI18n()

const name = computed(() =>
  props.movement ? resolveLocalized(props.movement.name) : t('unknownMovement'),
)

// Directions are data-driven keys; show the raw key if it has no translation.
const directionLabel = computed(() => {
  const key = `direction.${props.direction}`
  return te(key) ? t(key as MessageKey) : props.direction
})

// Optional side (left/right), displayed in parentheses after the name.
const sideLabel = computed(() => {
  if (!props.side) return ''
  const key = `side.${props.side}`
  return te(key) ? t(key as MessageKey) : props.side
})
</script>

<template>
  <div class="movement-item">
    <span class="movement-item__index">{{ index }}</span>
    <span v-if="movement?.image" class="movement-item__media">
      <img :src="movement.image" :alt="name" class="movement-item__image" loading="lazy" />
    </span>
    <span v-else class="movement-item__media movement-item__media--emoji" aria-hidden="true">
      {{ movement?.emoji ?? '❓' }}
    </span>
    <span class="movement-item__body">
      <span class="movement-item__name">{{ name }}<template v-if="sideLabel"> ({{ sideLabel }})</template></span>
      <span class="movement-item__direction">{{ directionLabel }}</span>
    </span>
  </div>
</template>

<style scoped>
.movement-item {
  display: flex;
  align-items: center;
  gap: calc(var(--space) * 0.75);
  padding: calc(var(--space) * 0.75) 0;
  border-bottom: 1px solid var(--border);
}

.movement-item:last-child {
  border-bottom: none;
}

.movement-item__index {
  width: 1.5rem;
  text-align: right;
  font-size: 0.85rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.movement-item__media {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--accent-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.movement-item__media--emoji {
  font-size: 1.5rem;
}

.movement-item__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.movement-item__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.movement-item__name {
  font-weight: 600;
}

.movement-item__direction {
  font-size: 0.85rem;
  color: var(--text-muted);
}
</style>
