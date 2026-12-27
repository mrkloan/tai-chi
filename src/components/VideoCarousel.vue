<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import YouTubeFacade from './YouTubeFacade.vue'
import { useI18n } from '../i18n'

const props = defineProps<{ videoIds: readonly string[] }>()

const { t } = useI18n()

const isCarousel = computed(() => props.videoIds.length > 1)
const currentIndex = ref(0)
const track = ref<HTMLElement | null>(null)

watch(
  () => props.videoIds,
  () => {
    currentIndex.value = 0
    if (track.value) track.value.scrollLeft = 0
  },
)

function goTo(index: number) {
  const el = track.value
  if (!el) return
  const clamped = Math.max(0, Math.min(index, props.videoIds.length - 1))
  const left = clamped * el.clientWidth
  if (typeof el.scrollTo === 'function') {
    el.scrollTo({ left, behavior: 'smooth' })
  } else {
    el.scrollLeft = left
  }
}

function prev() {
  goTo(currentIndex.value - 1)
}

function next() {
  goTo(currentIndex.value + 1)
}

function onScroll() {
  const el = track.value
  if (!el || el.clientWidth === 0) return
  const index = Math.round(el.scrollLeft / el.clientWidth)
  currentIndex.value = Math.max(0, Math.min(index, props.videoIds.length - 1))
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    prev()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    next()
  }
}
</script>

<template>
  <YouTubeFacade v-if="!isCarousel && videoIds.length === 1" :video-id="videoIds[0]" />
  <div v-else-if="isCarousel" class="video-carousel" @keydown="onKeydown">
    <div ref="track" class="video-carousel__track" @scroll.passive="onScroll">
      <div v-for="(id, index) in videoIds" :key="id" class="video-carousel__slide">
        <YouTubeFacade
          :video-id="id"
          :active="index === currentIndex"
          :video-index="index"
          :video-count="videoIds.length"
        />
      </div>
    </div>
    <div class="video-carousel__controls">
      <button
        type="button"
        class="video-carousel__nav"
        :disabled="currentIndex === 0"
        :aria-label="t('videoPrevious')"
        @click="prev"
      >
        ‹
      </button>
      <span class="video-carousel__indicator" aria-live="polite">
        {{ currentIndex + 1 }} / {{ videoIds.length }}
      </span>
      <button
        type="button"
        class="video-carousel__nav"
        :disabled="currentIndex === videoIds.length - 1"
        :aria-label="t('videoNext')"
        @click="next"
      >
        ›
      </button>
    </div>
  </div>
</template>

<style scoped>
.video-carousel__track {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  border-radius: var(--radius);
}

.video-carousel__track::-webkit-scrollbar {
  display: none;
}

.video-carousel__slide {
  flex: 0 0 100%;
  scroll-snap-align: start;
  min-width: 0;
  padding-inline: calc(var(--space) * 0.25);
}

.video-carousel__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space);
  margin-top: calc(var(--space) * 0.5);
}

.video-carousel__nav {
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-carousel__nav:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.video-carousel__nav:disabled {
  opacity: 0.35;
  cursor: default;
}

.video-carousel__indicator {
  color: var(--text-muted);
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
  min-width: 4ch;
  text-align: center;
}
</style>
