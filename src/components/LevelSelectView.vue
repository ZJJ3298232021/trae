<script setup lang="ts">
import type { CaseSummary } from '../types/investigation'
import { ACHIEVEMENTS } from '../composables/useProgress'

defineProps<{
  cases: CaseSummary[]
  achievements: string[]
}>()

defineEmits<{
  select: [caseId: string]
  back: []
}>()

const featureLabels: Record<string, string> = {
  timeline: '时间线',
  cvr: '声纹',
  hypothesis: '假设',
  decoy: '干扰项',
}
</script>

<template>
  <section class="levels">
    <header class="levels-header">
      <button type="button" class="back-btn" @click="$emit('back')">← 返回</button>
      <h2>案件档案室</h2>
      <p>完成前一关且得分 ≥ 50 即可解锁下一关</p>
    </header>

    <div class="case-grid">
      <article
        v-for="c in cases"
        :key="c.id"
        :class="['case-card', `diff-${c.difficulty}`, { locked: c.locked }]"
        @click="!c.locked && $emit('select', c.id)"
      >
        <div class="case-top">
          <span class="diff-badge">{{ c.difficultyLabel }}</span>
          <span v-if="c.bestScore !== null" class="best-score">{{ c.bestScore }} 分</span>
          <span v-else-if="c.locked" class="lock-icon">🔒</span>
        </div>
        <h3>{{ c.title }}</h3>
        <p class="case-tag">{{ c.tagline }}</p>
        <div class="feature-tags">
          <span v-for="f in c.features" :key="f">{{ featureLabels[f] ?? f }}</span>
        </div>
        <button
          v-if="!c.locked"
          type="button"
          class="case-btn"
          @click.stop="$emit('select', c.id)"
        >
          {{ c.bestScore !== null ? '重新调查' : '开始调查' }}
        </button>
        <p v-else class="lock-hint">尚未解锁</p>
      </article>
    </div>

    <aside v-if="achievements.length" class="achievements">
      <h3>已获得徽章</h3>
      <ul>
        <li v-for="id in achievements" :key="id">
          <strong>{{ ACHIEVEMENTS[id]?.name ?? id }}</strong>
          <span>{{ ACHIEVEMENTS[id]?.desc }}</span>
        </li>
      </ul>
    </aside>
  </section>
</template>

<style scoped>
.levels {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 20px 48px;
}

.levels-header {
  margin-bottom: 28px;
}

.back-btn {
  background: none;
  border: none;
  color: var(--text-dim);
  cursor: pointer;
  font-size: 14px;
  padding: 0;
  margin-bottom: 12px;
}

.back-btn:hover {
  color: var(--amber);
}

.levels-header h2 {
  margin: 0 0 8px;
  color: var(--text-bright);
  font-size: 1.6rem;
}

.levels-header p {
  margin: 0;
  color: var(--text-dim);
  font-size: 14px;
}

.case-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.case-card {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 20px;
  cursor: pointer;
  transition:
    transform 0.2s,
    border-color 0.2s;
}

.case-card:not(.locked):hover {
  transform: translateY(-3px);
  border-color: var(--amber-dim);
}

.case-card.locked {
  opacity: 0.55;
  cursor: not-allowed;
}

.case-card.diff-1 {
  border-top: 3px solid var(--teal);
}
.case-card.diff-2 {
  border-top: 3px solid var(--amber);
}
.case-card.diff-3 {
  border-top: 3px solid #f472b6;
}

.case-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.diff-badge {
  font-size: 11px;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--amber-bg);
  color: var(--amber);
}

.best-score {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--teal);
}

.case-card h3 {
  margin: 0 0 6px;
  font-size: 1.1rem;
  color: var(--text-bright);
}

.case-tag {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--text-muted);
}

.feature-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.feature-tags span {
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 4px;
  background: var(--panel-elevated);
  color: var(--text-dim);
}

.case-btn {
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 8px;
  background: var(--amber-bg);
  color: var(--amber);
  font-weight: 500;
  cursor: pointer;
}

.case-btn:hover {
  background: rgba(255, 140, 50, 0.2);
}

.lock-hint {
  margin: 0;
  font-size: 12px;
  color: var(--text-dim);
  text-align: center;
}

.achievements {
  background: var(--panel-elevated);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid var(--border);
}

.achievements h3 {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--amber);
}

.achievements ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.achievements li {
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.achievements li:last-child {
  border-bottom: none;
}

.achievements strong {
  display: block;
  color: var(--text-bright);
  margin-bottom: 2px;
}

.achievements span {
  color: var(--text-dim);
}
</style>
