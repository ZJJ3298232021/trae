<script setup lang="ts">
import type { HistoricalParallel } from '../types/investigation'

defineProps<{
  parallel: HistoricalParallel | null
}>()

defineEmits<{
  close: []
}>()
</script>

<template>
  <Teleport to="body">
    <div v-if="parallel" class="modal-backdrop" @click.self="$emit('close')">
      <article class="modal" role="dialog" aria-labelledby="parallel-title">
        <header class="modal-header">
          <span class="modal-tag">历史对照 · 真实案例</span>
          <h2 id="parallel-title">{{ parallel.title }}</h2>
          <p class="modal-meta">{{ parallel.flight }} · {{ parallel.date }}</p>
        </header>
        <p class="modal-summary">{{ parallel.summary }}</p>
        <aside class="modal-lesson">
          <strong>教训</strong>
          <p>{{ parallel.lesson }}</p>
        </aside>
        <button type="button" class="btn-primary" @click="$emit('close')">
          继续调查
        </button>
      </article>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  animation: fadeIn 0.25s ease;
}

.modal {
  max-width: 520px;
  width: 100%;
  background: var(--panel-elevated);
  border: 1px solid var(--amber-dim);
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.3s ease;
}

.modal-tag {
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--amber);
}

.modal-header h2 {
  margin: 8px 0 4px;
  font-size: 1.4rem;
  color: var(--text-bright);
}

.modal-meta {
  margin: 0 0 16px;
  font-family: var(--mono);
  font-size: 13px;
  color: var(--text-dim);
}

.modal-summary {
  line-height: 1.7;
  color: var(--text-soft);
  margin: 0 0 16px;
}

.modal-lesson {
  background: rgba(255, 140, 50, 0.08);
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 24px;
}

.modal-lesson strong {
  display: block;
  font-size: 12px;
  color: var(--amber);
  margin-bottom: 6px;
}

.modal-lesson p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-muted);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
}
</style>
