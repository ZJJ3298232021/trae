<script setup lang="ts">
import type { CvrMarker } from '../types/investigation'

defineProps<{
  markers: CvrMarker[]
  found: Set<string>
}>()

defineEmits<{
  discover: [id: string]
}>()
</script>

<template>
  <div class="cvr">
    <p class="cvr-hint">
      点击波形上的异常标记点，定位关键通话片段（{{ found.size }}/{{ markers.length }}）
    </p>
    <div class="wave-wrap">
      <svg viewBox="0 0 600 100" class="wave-svg" preserveAspectRatio="none">
        <path
          d="M0,50 Q30,20 60,55 T120,40 T180,60 T240,35 T300,58 T360,42 T420,62 T480,38 T540,55 T600,48"
          fill="none"
          stroke="rgba(45,212,191,0.4)"
          stroke-width="1.5"
        />
        <path
          d="M0,50 Q25,70 50,45 T100,65 T150,30 T200,70 T250,25 T300,75 T350,28 T400,68 T450,32 T500,72 T550,35 T600,50"
          fill="none"
          stroke="rgba(255,140,50,0.35)"
          stroke-width="1"
        />
      </svg>
      <button
        v-for="m in markers"
        :key="m.id"
        type="button"
        :class="['marker', { found: found.has(m.id) }]"
        :style="{ left: `${m.position}%` }"
        :title="m.label"
        @click="$emit('discover', m.id)"
      >
        <span class="marker-pulse" />
      </button>
    </div>
    <ul class="transcript-list">
      <li v-for="m in markers" :key="m.id" :class="{ revealed: found.has(m.id) }">
        <span class="tr-time">{{ m.label }}</span>
        <p v-if="found.has(m.id)">{{ m.transcript }}</p>
        <p v-else class="tr-hidden">████████ 未解码</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.cvr-hint {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--text-dim);
}

.wave-wrap {
  position: relative;
  height: 100px;
  background: rgba(0, 0, 0, 0.35);
  border-radius: 10px;
  margin-bottom: 20px;
  overflow: hidden;
}

.wave-svg {
  width: 100%;
  height: 100%;
}

.marker {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--amber);
  background: rgba(255, 140, 50, 0.3);
  cursor: pointer;
  padding: 0;
}

.marker.found {
  border-color: var(--teal);
  background: rgba(45, 212, 191, 0.35);
}

.marker-pulse {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

.marker.found .marker-pulse {
  animation: none;
}

@keyframes pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(255, 140, 50, 0.5);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(255, 140, 50, 0);
  }
}

.transcript-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.transcript-list li {
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  background: var(--panel-elevated);
  border: 1px solid var(--border);
}

.transcript-list li.revealed {
  border-color: var(--teal);
}

.tr-time {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--amber);
}

.transcript-list p {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--text-soft);
}

.tr-hidden {
  color: var(--text-dim) !important;
  letter-spacing: 0.1em;
}
</style>
