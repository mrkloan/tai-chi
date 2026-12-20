<script setup lang="ts">
defineProps<{
  readonly label: string
  readonly emoji?: string
  /** Hover tooltip; typically the category name (type, family, club). */
  readonly title?: string
}>()
</script>

<template>
  <span class="chip" :title="title">
    <span v-if="emoji" class="chip__emoji" aria-hidden="true">{{ emoji }}</span>
    <span>{{ label }}</span>
  </span>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--space) * 0.25);
  padding: calc(var(--space) * 0.25) calc(var(--space) * 0.5);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 0.85rem;
  white-space: nowrap;
}

.chip__emoji {
  line-height: 1;
}
</style>
