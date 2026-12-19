<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ videoId: string }>()

const playing = ref(false)
const thumbnailError = ref(false)

const embedUrl = computed(
  () => `https://www.youtube-nocookie.com/embed/${props.videoId}?autoplay=1&rel=0`,
)
const thumbnailUrl = computed(() => `https://i.ytimg.com/vi/${props.videoId}/hqdefault.jpg`)
</script>

<template>
  <div class="youtube-facade">
    <iframe
      v-if="playing"
      :src="embedUrl"
      title="Form demonstration video"
      allow="autoplay; encrypted-media; picture-in-picture"
      allowfullscreen
      class="youtube-facade__frame"
    ></iframe>
    <button
      v-else
      type="button"
      class="youtube-facade__poster"
      aria-label="Play the form demonstration video"
      @click="playing = true"
    >
      <img
        v-if="!thumbnailError"
        :src="thumbnailUrl"
        alt=""
        class="youtube-facade__thumb"
        loading="lazy"
        @error="thumbnailError = true"
      />
      <span class="youtube-facade__play" aria-hidden="true">▶</span>
      <span class="youtube-facade__label">Watch the demonstration</span>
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
  background: #000;
  cursor: pointer;
  display: block;
}

.youtube-facade__thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0.85;
}

.youtube-facade__play {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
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
