<script setup lang="ts">
import { computed } from 'vue'
import type { CaseData } from '../types/investigation'

const props = defineProps<{
  caseData: CaseData
  reportSelections: Set<string>
  investigatorNote: string
}>()

const emit = defineEmits<{
  toggleOption: [id: string]
  updateNote: [value: string]
  submit: []
}>()

const groups = [
  { key: 'direct' as const, title: '直接原因', hint: '导致事故发生的即时物理/机械因素' },
  { key: 'root' as const, title: '根本原因', hint: '组织、管理或设计层面的系统性缺陷' },
  {
    key: 'contributing' as const,
    title: '促成因素',
    hint: '加剧风险但未单独构成根因的因素',
  },
]

const optionsByGroup = computed(() =>
  groups.map((g) => ({
    ...g,
    options: props.caseData.reportOptions.filter((o) => o.group === g.key),
  })),
)

function isSelected(id: string) {
  return props.reportSelections.has(id)
}
</script>

<template>
  <section class="report">
    <header>
      <h2>调查结论报告</h2>
      <p>请选择所有你认为成立的结论（可多选），并撰写简要调查陈述。</p>
    </header>

    <div v-for="group in optionsByGroup" :key="group.key" class="report-group">
      <h3>{{ group.title }}</h3>
      <p class="group-hint">{{ group.hint }}</p>
      <ul class="option-list">
        <li
          v-for="opt in group.options"
          :key="opt.id"
          :class="['option-item', { selected: isSelected(opt.id) }]"
        >
          <label>
            <input
              type="checkbox"
              :checked="isSelected(opt.id)"
              @change="emit('toggleOption', opt.id)"
            />
            <span>{{ opt.label }}</span>
          </label>
        </li>
      </ul>
    </div>

    <div class="note-block">
      <label for="investigator-note">调查员陈述（≥20 字可获得完整评分）</label>
      <textarea
        id="investigator-note"
        :value="investigatorNote"
        rows="5"
        placeholder="请用 2–3 句话概括：直接原因、根本原因，以及应采取的系统性改进措施……"
        @input="
          emit('updateNote', ($event.target as HTMLTextAreaElement).value)
        "
      />
    </div>

    <button type="button" class="btn-primary" @click="emit('submit')">
      提交最终报告
    </button>
  </section>
</template>

<style scoped>
.report {
  max-width: 680px;
  margin: 0 auto;
  padding: 24px 20px 48px;
}

.report header h2 {
  margin: 0 0 8px;
  color: var(--text-bright);
}

.report header p {
  margin: 0 0 28px;
  color: var(--text-dim);
  font-size: 14px;
}

.report-group {
  margin-bottom: 28px;
}

.report-group h3 {
  margin: 0 0 4px;
  font-size: 15px;
  color: var(--amber);
}

.group-hint {
  margin: 0 0 12px;
  font-size: 12px;
  color: var(--text-dim);
}

.option-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.option-item {
  border: 1px solid var(--border);
  border-radius: 10px;
  margin-bottom: 8px;
  transition: all 0.2s;
}

.option-item.selected {
  border-color: var(--teal);
  background: rgba(45, 212, 191, 0.06);
}

.option-item label {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-soft);
}

.option-item input {
  margin-top: 3px;
  accent-color: var(--teal);
}

.note-block {
  margin-bottom: 28px;
}

.note-block label {
  display: block;
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.note-block textarea {
  width: 100%;
  box-sizing: border-box;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px;
  color: var(--text-soft);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
}

.note-block textarea:focus {
  outline: none;
  border-color: var(--amber-dim);
}
</style>
