<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from '../i18n'

const props = withDefaults(
  defineProps<{
    videoId: string
    active?: boolean
    videoIndex?: number
    videoCount?: number
  }>(),
  { active: true, videoIndex: 0, videoCount: 1 },
)

const { t } = useI18n()

const playing = ref(false)

const embedUrl = computed(
  () => `https://www.youtube-nocookie.com/embed/${props.videoId}?autoplay=1&rel=0`,
)
const thumbnailUrl = computed(() => `https://i.ytimg.com/vi/${props.videoId}/hqdefault.jpg`)

function withPosition(label: string) {
  return props.videoCount > 1
    ? `${label} ${props.videoIndex + 1}/${props.videoCount}`
    : label
}

const playLabel = computed(() => withPosition(t('playDemo')))
const frameTitle = computed(() => withPosition(t('videoTitle')))

watch(
  () => props.active,
  (active) => {
    if (!active) playing.value = false
  },
)

function play() {
  if (props.active) playing.value = true
}
</script>

<template>
  <div class="youtube-facade">
    <iframe
      v-if="playing"
      :src="embedUrl"
      :title="frameTitle"
      allow="autoplay; encrypted-media; picture-in-picture"
      allowfullscreen
      class="youtube-facade__frame"
    ></iframe>
    <button
      v-else
      type="button"
      class="youtube-facade__poster"
      :aria-label="playLabel"
      @click="play"
    >
      <img
        class="youtube-facade__thumbnail"
        :src="thumbnailUrl"
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
      />
      <span class="youtube-facade__play" aria-hidden="true">▶</span>
      <span class="youtube-facade__label">{{ t('watchDemo') }}</span>
    </button>
  </div>
</template>

<style scoped>
.youtube-facade {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
}

.youtube-facade__frame {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}

.youtube-facade__poster {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  background: linear-gradient(135deg, var(--surface) 0%, var(--accent-soft) 100%);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.youtube-facade__thumbnail {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.youtube-facade__play {
  position: relative;
  z-index: 1;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  padding-left: 4px;
}

.youtube-facade__label {
  position: absolute;
  z-index: 1;
  left: 0;
  right: 0;
  bottom: 0;
  padding: calc(var(--space) * 0.5) var(--space);
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.75));
  color: #fff;
  font-size: 0.9rem;
  text-align: left;
}
</style>
