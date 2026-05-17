<script setup lang="ts">
import { computed, ref } from 'vue'
import type {
  CaseData,
  EvidenceCategory,
  HistoricalParallel,
  HypothesisVerdict,
  InvestigateTab,
} from '../types/investigation'
import ParallelCaseModal from './ParallelCaseModal.vue'
import TimelinePuzzle from './TimelinePuzzle.vue'
import CvrDecoder from './CvrDecoder.vue'
import HypothesisBoard from './HypothesisBoard.vue'

const props = defineProps<{
  caseData: CaseData
  categoryLabels: Record<string, string>
  reviewedEvidence: Set<string>
  completedLinks: Set<string>
  selectedA: string | null
  selectedB: string | null
  activeParallel: HistoricalParallel | null
  progress: number
  canSubmitReport: boolean
  pendingTasks: string[]
  investigateTab: InvestigateTab
  timelineOrder: string[]
  timelineSolved: boolean
  foundCvrMarkers: Set<string>
  hypothesisVerdicts: Map<string, HypothesisVerdict>
  linkShake: boolean
}>()

const emit = defineEmits<{
  'update:investigateTab': [tab: InvestigateTab]
  selectEvidence: [id: string]
  clearSelection: []
  closeParallel: []
  goToReport: []
  moveTimeline: [index: number, direction: -1 | 1]
  submitTimeline: []
  discoverCvr: [id: string]
  submitHypothesis: [hypothesisId: string, verdict: HypothesisVerdict]
}>()

const activeCategory = ref<EvidenceCategory | 'all'>('all')

const tabs = computed(() => {
  const list: { id: InvestigateTab; label: string; done: boolean }[] = [
    { id: 'evidence', label: '证据墙', done: props.completedLinks.size >= props.caseData.causalLinks.length },
  ]
  if (props.caseData.features.includes('timeline')) {
    list.push({ id: 'timeline', label: '时间线', done: props.timelineSolved })
  }
  if (props.caseData.features.includes('cvr')) {
    list.push({
      id: 'cvr',
      label: 'CVR 声纹',
      done: props.foundCvrMarkers.size >= props.caseData.cvrMarkers.length,
    })
  }
  if (props.caseData.features.includes('hypothesis')) {
    list.push({
      id: 'hypothesis',
      label: '假设推演',
      done: props.caseData.hypotheses.every(
        (h) => props.hypothesisVerdicts.get(h.id) === h.correctVerdict,
      ),
    })
  }
  return list
})

const categories = computed(() => {
  const cats = new Set(props.caseData.evidences.map((e) => e.category))
  return ['all' as const, ...Array.from(cats)] as const
})

const filteredEvidences = computed(() => {
  if (activeCategory.value === 'all') return props.caseData.evidences
  return props.caseData.evidences.filter((e) => e.category === activeCategory.value)
})

const completedLinkDetails = computed(() =>
  props.caseData.causalLinks.filter((l) => props.completedLinks.has(l.id)),
)

function isSelected(id: string) {
  return props.selectedA === id || props.selectedB === id
}

function isReviewed(id: string) {
  return props.reviewedEvidence.has(id)
}

function categoryIcon(cat: string) {
  const icons: Record<string, string> = {
    cvr: '🎙',
    radar: '📡',
    weather: '⛅',
    maintenance: '🔧',
    wreckage: '🔬',
    operations: '📋',
    all: '📂',
  }
  return icons[cat] ?? '•'
}

function setTab(id: InvestigateTab) {
  emit('update:investigateTab', id)
}
</script>

<template>
  <section class="investigate" :class="{ shake: linkShake }">
    <header class="inv-header">
      <div>
        <h2>{{ caseData.title }} · 调查指挥席</h2>
        <p v-if="investigateTab === 'evidence'" class="inv-hint">
          已选：
          <span v-if="selectedA" class="chip">{{ selectedA }}</span>
          <span v-if="selectedB" class="chip">{{ selectedB }}</span>
          <span v-if="!selectedA && !selectedB">点选两条证据建立关联（注意干扰项）</span>
          <button
            v-if="selectedA || selectedB"
            type="button"
            class="link-btn"
            @click="emit('clearSelection')"
          >
            清除
          </button>
        </p>
      </div>
      <div class="inv-progress">
        <span>进度 {{ progress }}%</span>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: `${progress}%` }" />
        </div>
        <p v-if="pendingTasks.length" class="pending">
          待完成：{{ pendingTasks.join(' · ') }}
        </p>
        <button
          type="button"
          class="btn-secondary"
          :disabled="!canSubmitReport"
          @click="emit('goToReport')"
        >
          提交调查结论
        </button>
      </div>
    </header>

    <nav class="inv-tabs">
      <button
        v-for="t in tabs"
        :key="t.id"
        type="button"
        :class="['inv-tab', { active: investigateTab === t.id, done: t.done }]"
        @click="setTab(t.id)"
      >
        {{ t.label }}
        <span v-if="t.done" class="tab-check">✓</span>
      </button>
    </nav>

    <div v-show="investigateTab === 'evidence'" class="inv-layout">
      <aside class="evidence-panel">
        <nav class="cat-tabs">
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            :class="['cat-tab', { active: activeCategory === cat }]"
            @click="activeCategory = cat"
          >
            {{ categoryIcon(cat) }}
            {{ cat === 'all' ? '全部' : categoryLabels[cat] }}
          </button>
        </nav>
        <ul class="evidence-list">
          <li
            v-for="ev in filteredEvidences"
            :key="ev.id"
            :class="[
              'evidence-card',
              {
                selected: isSelected(ev.id),
                reviewed: isReviewed(ev.id),
                herring: ev.isRedHerring,
              },
            ]"
            @click="emit('selectEvidence', ev.id)"
          >
            <div class="ev-meta">
              <span class="ev-cat">{{ categoryLabels[ev.category] }}</span>
              <span v-if="ev.isRedHerring" class="ev-warn">⚠ 可能干扰</span>
              <span v-else-if="isReviewed(ev.id)" class="ev-badge">已阅</span>
            </div>
            <h3>{{ ev.title }}</h3>
            <p>{{ ev.content }}</p>
            <p v-if="ev.highlight" class="ev-highlight">{{ ev.highlight }}</p>
          </li>
        </ul>
      </aside>

      <main class="chain-panel">
        <h3>因果链还原</h3>
        <ul v-if="completedLinkDetails.length" class="chain-list">
          <li v-for="link in completedLinkDetails" :key="link.id" class="chain-item">
            <span class="chain-label">{{ link.label }}</span>
            <p>{{ link.insight }}</p>
          </li>
        </ul>
        <p v-else class="chain-empty">在证据墙关联线索，或先完成其他模块。</p>
      </main>
    </div>

    <div v-show="investigateTab === 'timeline'" class="module-panel">
      <TimelinePuzzle
        :events="caseData.timelineEvents"
        :order="timelineOrder"
        :solved="timelineSolved"
        @move="(i, d) => emit('moveTimeline', i, d)"
        @submit="emit('submitTimeline')"
      />
    </div>

    <div v-show="investigateTab === 'cvr'" class="module-panel">
      <CvrDecoder
        :markers="caseData.cvrMarkers"
        :found="foundCvrMarkers"
        @discover="emit('discoverCvr', $event)"
      />
    </div>

    <div v-show="investigateTab === 'hypothesis'" class="module-panel">
      <HypothesisBoard
        :hypotheses="caseData.hypotheses"
        :verdicts="hypothesisVerdicts"
        :reviewed-evidence="reviewedEvidence"
        @submit="(id, v) => emit('submitHypothesis', id, v)"
      />
    </div>

    <ParallelCaseModal :parallel="activeParallel" @close="emit('closeParallel')" />
  </section>
</template>

<style scoped>
.investigate.shake {
  animation: shake 0.45s ease;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-6px);
  }
  75% {
    transform: translateX(6px);
  }
}

.investigate {
  padding: 0 20px 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.inv-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.inv-header h2 {
  margin: 0;
  font-size: 1.2rem;
  color: var(--text-bright);
}

.inv-hint {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--text-dim);
}

.chip {
  font-family: var(--mono);
  font-size: 11px;
  background: var(--amber-bg);
  color: var(--amber);
  padding: 2px 8px;
  border-radius: 4px;
  margin-right: 4px;
}

.link-btn {
  background: none;
  border: none;
  color: var(--teal);
  cursor: pointer;
  font-size: 12px;
  margin-left: 8px;
  text-decoration: underline;
}

.inv-progress {
  min-width: 200px;
  text-align: right;
}

.inv-progress span {
  font-size: 12px;
  color: var(--text-dim);
}

.progress-bar {
  height: 4px;
  background: var(--border);
  border-radius: 2px;
  margin: 8px 0 8px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--amber), var(--teal));
  transition: width 0.4s ease;
}

.pending {
  margin: 0 0 10px;
  font-size: 11px;
  color: var(--amber);
}

.inv-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 12px;
}

.inv-tab {
  padding: 8px 16px;
  border-radius: 8px 8px 0 0;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 13px;
}

.inv-tab.active {
  background: var(--panel);
  border-color: var(--border);
  border-bottom-color: var(--panel);
  color: var(--amber);
  margin-bottom: -1px;
}

.inv-tab.done .tab-check {
  color: var(--teal);
  margin-left: 4px;
}

.inv-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

@media (max-width: 900px) {
  .inv-layout {
    grid-template-columns: 1fr;
  }
}

.module-panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
}

.cat-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.cat-tab {
  font-size: 11px;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--panel);
  color: var(--text-muted);
  cursor: pointer;
}

.cat-tab.active {
  border-color: var(--amber);
  color: var(--amber);
  background: var(--amber-bg);
}

.evidence-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 55vh;
  overflow-y: auto;
}

.evidence-card {
  background: var(--panel-elevated);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.2s;
}

.evidence-card.selected {
  border-color: var(--amber);
}

.evidence-card.herring {
  border-style: dashed;
}

.ev-meta {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.ev-cat {
  font-size: 10px;
  text-transform: uppercase;
  color: var(--text-dim);
}

.ev-warn {
  font-size: 10px;
  color: #fbbf24;
}

.ev-badge {
  font-size: 10px;
  color: var(--teal);
}

.evidence-card h3 {
  margin: 0 0 8px;
  font-size: 14px;
  color: var(--text-bright);
}

.evidence-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-muted);
}

.ev-highlight {
  margin-top: 8px !important;
  color: var(--amber) !important;
  font-size: 12px !important;
}

.chain-panel {
  background: var(--panel-elevated);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
}

.chain-panel h3 {
  margin: 0 0 12px;
  font-size: 15px;
  color: var(--text-bright);
}

.chain-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.chain-item {
  border-left: 2px solid var(--teal);
  padding: 10px 0 10px 14px;
  margin-bottom: 12px;
}

.chain-label {
  font-size: 11px;
  color: var(--teal);
  text-transform: uppercase;
}

.chain-item p {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--text-soft);
}

.chain-empty {
  color: var(--text-dim);
  font-size: 14px;
  font-style: italic;
}
</style>
