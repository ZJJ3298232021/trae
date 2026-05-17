<script setup lang="ts">
import type { Hypothesis, HypothesisVerdict } from '../types/investigation'

const props = defineProps<{
  hypotheses: Hypothesis[]
  verdicts: Map<string, HypothesisVerdict>
  reviewedEvidence: Set<string>
}>()

const emit = defineEmits<{
  submit: [hypothesisId: string, verdict: HypothesisVerdict]
}>()

function status(id: string, correct: HypothesisVerdict) {
  const v = props.verdicts.get(id)
  if (!v) return 'pending'
  return v === correct ? 'ok' : 'wrong'
}

function hasEvidence(h: Hypothesis) {
  return h.requiredEvidenceIds.every((id) => props.reviewedEvidence.has(id))
}
</script>

<template>
  <div class="hypo-board">
    <p class="hypo-hint">
      阅读相关证据后，对每条假设选择「成立」或「排除」。错误判断会扣分。
    </p>
    <article
      v-for="h in hypotheses"
      :key="h.id"
      :class="['hypo-card', status(h.id, h.correctVerdict)]"
    >
      <p class="hypo-statement">{{ h.statement }}</p>
      <p class="hypo-req">
        依据证据：
        <code v-for="eid in h.requiredEvidenceIds" :key="eid">{{ eid }}</code>
        <span v-if="!hasEvidence(h)" class="warn">（尚未全部阅读）</span>
      </p>
      <div
        v-if="status(h.id, h.correctVerdict) === 'pending'"
        class="hypo-actions"
      >
        <button type="button" class="btn-confirm" @click="emit('submit', h.id, 'confirm')">
          成立
        </button>
        <button type="button" class="btn-reject" @click="emit('submit', h.id, 'reject')">
          排除
        </button>
      </div>
      <p v-else-if="status(h.id, h.correctVerdict) === 'ok'" class="hypo-result ok">
        ✓ {{ h.explanation }}
      </p>
      <p v-else class="hypo-result wrong">✗ {{ h.explanation }}</p>
    </article>
  </div>
</template>

<style scoped>
.hypo-hint {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--text-dim);
}

.hypo-card {
  background: var(--panel-elevated);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.hypo-card.ok {
  border-color: var(--teal);
}
.hypo-card.wrong {
  border-color: #ef4444;
}

.hypo-statement {
  margin: 0 0 10px;
  font-size: 15px;
  color: var(--text-bright);
  line-height: 1.5;
}

.hypo-req {
  margin: 0 0 12px;
  font-size: 12px;
  color: var(--text-dim);
}

.hypo-req code {
  font-family: var(--mono);
  font-size: 10px;
  background: var(--panel);
  padding: 2px 6px;
  border-radius: 4px;
  margin-right: 4px;
}

.warn {
  color: var(--amber);
}

.hypo-actions {
  display: flex;
  gap: 10px;
}

.btn-confirm,
.btn-reject {
  flex: 1;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}

.btn-confirm {
  background: rgba(45, 212, 191, 0.12);
  color: var(--teal);
  border-color: rgba(45, 212, 191, 0.4);
}

.btn-reject {
  background: rgba(239, 68, 68, 0.08);
  color: #f87171;
  border-color: rgba(239, 68, 68, 0.35);
}

.hypo-result {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
}

.hypo-result.ok {
  color: var(--teal);
}
.hypo-result.wrong {
  color: #f87171;
}
</style>
