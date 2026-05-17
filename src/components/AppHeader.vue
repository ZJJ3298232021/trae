<script setup lang="ts">
defineProps<{
  progress: number
  phase: string
  muted: boolean
  speechOn: boolean
  showAudioControls?: boolean
}>()

defineEmits<{
  toggleMute: []
  toggleSpeech: []
}>()
</script>

<template>
  <header class="app-header">
    <div class="brand">
      <span class="brand-icon" aria-hidden="true">✈</span>
      <div>
        <span class="brand-name">黑匣子剧场</span>
        <span class="brand-sub">Black Box Theater</span>
      </div>
    </div>
    <div class="header-right">
      <div v-if="showAudioControls" class="audio-controls">
        <button
          type="button"
          class="audio-btn"
          :class="{ off: !speechOn }"
          :title="speechOn ? '关闭 CVR 人声' : '开启 CVR 人声'"
          aria-label="切换 CVR 语音"
          @click="$emit('toggleSpeech')"
        >
          {{ speechOn ? '🎙' : '🔇' }}
        </button>
        <button
          type="button"
          class="audio-btn"
          :class="{ off: muted }"
          :title="muted ? '开启音效' : '静音'"
          aria-label="切换音效"
          @click="$emit('toggleMute')"
        >
          {{ muted ? '🔕' : '🔊' }}
        </button>
      </div>
      <div v-if="phase" class="header-meta">
        <span class="phase-label">{{ phase }}</span>
        <span class="header-progress">{{ progress }}%</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
  background: rgba(10, 12, 18, 0.85);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 100;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  font-size: 1.5rem;
}

.brand-name {
  display: block;
  font-weight: 600;
  font-size: 15px;
  color: var(--text-bright);
}

.brand-sub {
  display: block;
  font-size: 10px;
  color: var(--text-dim);
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.audio-controls {
  display: flex;
  gap: 6px;
}

.audio-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--panel);
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  transition: border-color 0.2s;
}

.audio-btn:hover {
  border-color: var(--amber-dim);
}

.audio-btn.off {
  opacity: 0.45;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
}

.phase-label {
  color: var(--text-dim);
}

.header-progress {
  font-family: var(--mono);
  color: var(--amber);
}
</style>
