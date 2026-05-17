<script setup lang="ts">
import type { CaseData, ReportOption } from '../types/investigation'
import { ACHIEVEMENTS } from '../composables/useProgress'

defineProps<{
  caseData: CaseData
  score: number
  gradeLabel: string
  gradeDesc: string
  reportSelections: Set<string>
  investigatorNote: string
  achievements: string[]
  hasNextCase: boolean
}>()

defineEmits<{
  restart: []
  levels: []
  next: []
}>()

function wasSelected(selections: Set<string>, id: string) {
  return selections.has(id)
}

function feedbackFor(opt: ReportOption, selections: Set<string>) {
  if (!selections.has(opt.id)) return null
  return opt.feedback
}
</script>

<template>
  <section class="result">
    <div class="score-ring">
      <span class="score-num">{{ score }}</span>
      <span class="score-unit">分</span>
    </div>
    <h2>{{ gradeLabel }}</h2>
    <p class="grade-desc">{{ gradeDesc }}</p>

    <article v-if="investigatorNote.trim()" class="your-note">
      <h3>你的调查陈述</h3>
      <p>{{ investigatorNote }}</p>
    </article>

    <div class="feedback-block">
      <h3>选项反馈</h3>
      <ul>
        <template v-for="opt in caseData.reportOptions" :key="opt.id">
          <li
            v-if="wasSelected(reportSelections, opt.id)"
            :class="opt.correct ? 'ok' : 'warn'"
          >
            {{ feedbackFor(opt, reportSelections) }}
          </li>
        </template>
      </ul>
    </div>

    <div v-if="achievements.length" class="achievements">
      <h3>徽章</h3>
      <p v-for="id in achievements" :key="id">
        {{ ACHIEVEMENTS[id]?.name ?? id }}
      </p>
    </div>

    <p class="closing">
      「我们如何避免下一次？」—— 每一次调查的结论，都会写进下一位乘客的安全里。
    </p>

    <div class="result-actions">
      <button type="button" class="btn-secondary" @click="$emit('levels')">
        案件档案室
      </button>
      <button type="button" class="btn-secondary" @click="$emit('restart')">
        重新调查
      </button>
      <button v-if="hasNextCase" type="button" class="btn-primary" @click="$emit('next')">
        下一关 →
      </button>
    </div>
  </section>
</template>

<style scoped>
.result {
  max-width: 560px;
  margin: 0 auto;
  padding: 40px 24px 56px;
  text-align: center;
}

.score-ring {
  width: 120px;
  height: 120px;
  margin: 0 auto 20px;
  border-radius: 50%;
  border: 3px solid var(--amber);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: var(--amber-bg);
}

.score-num {
  font-size: 2.5rem;
  font-weight: 600;
  color: var(--amber);
  line-height: 1;
}

.score-unit {
  font-size: 14px;
  color: var(--text-dim);
}

.result h2 {
  margin: 0 0 8px;
  color: var(--text-bright);
}

.grade-desc {
  color: var(--text-muted);
  margin: 0 0 28px;
  line-height: 1.6;
}

.your-note {
  text-align: left;
  background: var(--panel);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 24px;
  border: 1px solid var(--border);
}

.your-note h3 {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--teal);
}

.your-note p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-soft);
}

.feedback-block {
  text-align: left;
  margin-bottom: 24px;
}

.feedback-block h3 {
  font-size: 14px;
  color: var(--text-bright);
  margin: 0 0 12px;
}

.feedback-block ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.feedback-block li {
  font-size: 13px;
  padding: 10px 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  line-height: 1.5;
}

.feedback-block li.ok {
  background: rgba(45, 212, 191, 0.1);
  color: var(--teal);
  border-left: 3px solid var(--teal);
}

.feedback-block li.warn {
  background: rgba(239, 68, 68, 0.1);
  color: #f87171;
  border-left: 3px solid #ef4444;
}

.achievements {
  text-align: left;
  margin-bottom: 24px;
  padding: 16px;
  background: var(--panel);
  border-radius: 10px;
  border: 1px solid var(--border);
}

.achievements h3 {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--amber);
}

.achievements p {
  margin: 4px 0;
  font-size: 13px;
  color: var(--text-muted);
}

.closing {
  font-style: italic;
  color: var(--text-dim);
  font-size: 14px;
  margin-bottom: 28px;
  line-height: 1.7;
}

.result-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}
</style>
