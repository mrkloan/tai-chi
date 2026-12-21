<script setup lang="ts">
import { computed } from 'vue'
import type { LocalizedString } from '../data/types'
import { useI18n } from '../i18n'

const props = defineProps<{
  content: LocalizedString
}>()

const { resolveLocalized } = useI18n()

const text = computed(() => resolveLocalized(props.content))
</script>

<template>
  <div class="hint-item">
    <span class="hint-item__icon" aria-hidden="true">💡</span>
    <span class="hint-item__text">{{ text }}</span>
  </div>
</template>

<style scoped>
.hint-item {
  display: flex;
  align-items: flex-start;
  gap: calc(var(--space) * 0.75);
  padding: calc(var(--space) * 0.75) 0;
  border-bottom: 1px solid var(--border);
}

.hint-item:last-child {
  border-bottom: none;
}

.hint-item__icon {
  flex-shrink: 0;
  font-size: 1.1rem;
  line-height: 1.4;
}

.hint-item__text {
  flex: 1;
  font-style: italic;
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1.5;
}
</style>
