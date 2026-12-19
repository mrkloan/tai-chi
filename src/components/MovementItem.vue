<script setup lang="ts">
import type { Movement } from '../data/types'

defineProps<{
  index: number
  movement: Movement | undefined
  direction: string
}>()
</script>

<template>
  <div class="movement-item">
    <span class="movement-item__index">{{ index }}</span>
    <span v-if="movement?.image" class="movement-item__media">
      <img :src="movement.image" :alt="movement.name" class="movement-item__image" loading="lazy" />
    </span>
    <span v-else class="movement-item__media movement-item__media--emoji" aria-hidden="true">
      {{ movement?.emoji ?? '❓' }}
    </span>
    <span class="movement-item__body">
      <span class="movement-item__name">{{ movement?.name ?? 'Unknown movement' }}</span>
      <span class="movement-item__direction">{{ direction }}</span>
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
