<script setup lang="ts">
import type { TimelineEvent } from '../types/investigation'

const props = defineProps<{
  events: TimelineEvent[]
  order: string[]
  solved: boolean
}>()

const emit = defineEmits<{
  move: [index: number, direction: -1 | 1]
  submit: []
}>()

function labelFor(id: string) {
  return props.events.find((e) => e.id === id)
}
</script>

<template>
  <div class="timeline">
    <p class="timeline-hint">
      使用 ↑↓ 调整事件顺序，从早到晚排列。{{ solved ? '✓ 已还原' : '' }}
    </p>
    <ol class="timeline-list">
      <li v-for="(id, index) in order" :key="id" class="timeline-item">
        <span class="tl-index">{{ index + 1 }}</span>
        <div class="tl-body">
          <span class="tl-time">{{ labelFor(id)?.time }}</span>
          <strong>{{ labelFor(id)?.label }}</strong>
          <p>{{ labelFor(id)?.detail }}</p>
        </div>
        <div v-if="!solved" class="tl-actions">
          <button
            type="button"
            :disabled="index === 0"
            aria-label="上移"
            @click="emit('move', index, -1)"
          >
            ↑
          </button>
          <button
            type="button"
            :disabled="index === order.length - 1"
            aria-label="下移"
            @click="emit('move', index, 1)"
          >
            ↓
          </button>
        </div>
      </li>
    </ol>
    <button v-if="!solved" type="button" class="btn-secondary" @click="emit('submit')">
      校验时间线
    </button>
  </div>
</template>

<style scoped>
.timeline-hint {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--text-dim);
}

.timeline-list {
  list-style: none;
  margin: 0 0 16px;
  padding: 0;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  background: var(--panel-elevated);
  border: 1px solid var(--border);
  border-radius: 10px;
  margin-bottom: 8px;
}

.tl-index {
  font-family: var(--mono);
  font-size: 18px;
  color: var(--amber);
  min-width: 24px;
}

.tl-time {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--teal);
  display: block;
  margin-bottom: 4px;
}

.tl-body {
  flex: 1;
}

.tl-body strong {
  display: block;
  color: var(--text-bright);
  font-size: 14px;
  margin-bottom: 4px;
}

.tl-body p {
  margin: 0;
  font-size: 12px;
  color: var(--text-muted);
}

.tl-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tl-actions button {
  width: 32px;
  height: 28px;
  border: 1px solid var(--border);
  background: var(--panel);
  color: var(--text-soft);
  border-radius: 6px;
  cursor: pointer;
}

.tl-actions button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
