<script setup lang="ts">
import { computed } from 'vue'
import { useInvestigation } from './composables/useInvestigation'
import { buildCaseSummaries, getCaseById } from './data/cases'
import AppHeader from './components/AppHeader.vue'
import LandingView from './components/LandingView.vue'
import LevelSelectView from './components/LevelSelectView.vue'
import BriefingView from './components/BriefingView.vue'
import InvestigationView from './components/InvestigationView.vue'
import ReportView from './components/ReportView.vue'
import ResultView from './components/ResultView.vue'
import ToastBar from './components/ToastBar.vue'
import { unlockAudio } from './composables/useAudio'

const inv = useInvestigation()

const CASE_ORDER = ['yunlu-847', 'hailin-612', 'starwing-903']

const caseSummaries = computed(() =>
  buildCaseSummaries(
    (c) => !c.unlock || inv.progressStore.isCaseUnlocked(c.id, c.unlock),
    (id) => inv.progressStore.getBestScore(id),
  ),
)

const phaseLabel = computed(() => {
  const map: Record<string, string> = {
    levelSelect: '档案室',
    briefing: '简报',
    investigate: '调查中',
    report: '撰写报告',
    result: '结案',
  }
  return map[inv.phase.value] ?? ''
})

const nextCaseId = computed(() => {
  const idx = CASE_ORDER.indexOf(inv.currentCaseId.value)
  if (idx < 0 || idx >= CASE_ORDER.length - 1) return null
  const nextId = CASE_ORDER[idx + 1]!
  const nextCase = getCaseById(nextId)
  if (!nextCase) return null
  if (!nextCase.unlock) return nextId
  return inv.progressStore.isCaseUnlocked(nextId, nextCase.unlock)
    ? nextId
    : null
})

function onLandingStart() {
  unlockAudio()
  inv.goToLevelSelect()
}
</script>

<template>
  <div class="app-root">
    <AppHeader
      :progress="inv.progress.value"
      :phase="phaseLabel"
      :muted="inv.audio.muted.value"
      :speech-on="inv.audio.speechOn.value"
      :show-audio-controls="inv.phase.value !== 'landing'"
      @toggle-mute="inv.audio.toggleMute"
      @toggle-speech="inv.audio.toggleSpeech"
    />

    <LandingView v-if="inv.phase.value === 'landing'" @start="onLandingStart" />

    <LevelSelectView
      v-else-if="inv.phase.value === 'levelSelect'"
      :cases="caseSummaries"
      :achievements="inv.progressStore.progress.value.achievements"
      @select="inv.selectCase"
      @back="inv.resetToLanding"
    />

    <BriefingView
      v-else-if="inv.phase.value === 'briefing'"
      :case-data="inv.caseData.value"
      @begin="inv.startInvestigation"
      @back="inv.resetToLevelSelect"
    />

    <InvestigationView
      v-else-if="inv.phase.value === 'investigate'"
      :investigate-tab="inv.investigateTab.value"
      :case-data="inv.caseData.value"
      :category-labels="inv.categoryLabels"
      :reviewed-evidence="inv.reviewedEvidence.value"
      :completed-links="inv.completedLinks.value"
      :selected-a="inv.selectedA.value"
      :selected-b="inv.selectedB.value"
      :active-parallel="inv.activeParallel.value"
      :progress="inv.progress.value"
      :can-submit-report="inv.canSubmitReport.value"
      :pending-tasks="inv.pendingTasks.value"
      :timeline-order="inv.timelineOrder.value"
      :timeline-solved="inv.timelineSolved.value"
      :found-cvr-markers="inv.foundCvrMarkers.value"
      :hypothesis-verdicts="inv.hypothesisVerdicts.value"
      :link-shake="inv.linkShake.value"
      @update:investigate-tab="inv.switchTab"
      @select-evidence="inv.selectEvidence"
      @clear-selection="inv.clearSelection"
      @close-parallel="inv.closeParallel"
      @go-to-report="inv.goToReport"
      @move-timeline="inv.moveTimelineItem"
      @submit-timeline="inv.submitTimeline"
      @discover-cvr="inv.discoverCvrMarker"
      @submit-hypothesis="inv.submitHypothesis"
    />

    <ReportView
      v-else-if="inv.phase.value === 'report'"
      :case-data="inv.caseData.value"
      :report-selections="inv.reportSelections.value"
      :investigator-note="inv.investigatorNote.value"
      @toggle-option="inv.toggleReportOption"
      @update-note="(v) => (inv.investigatorNote.value = v)"
      @submit="inv.submitReport"
    />

    <ResultView
      v-else-if="inv.phase.value === 'result'"
      :case-data="inv.caseData.value"
      :score="inv.score.value"
      :grade-label="inv.scoreGrade.value.label"
      :grade-desc="inv.scoreGrade.value.desc"
      :report-selections="inv.reportSelections.value"
      :investigator-note="inv.investigatorNote.value"
      :achievements="inv.progressStore.progress.value.achievements"
      :has-next-case="nextCaseId !== null"
      @restart="inv.retryCase"
      @levels="inv.resetToLevelSelect"
      @next="nextCaseId && inv.selectCase(nextCaseId)"
    />

    <ToastBar :message="inv.toastMessage.value" :type="inv.toastType.value" />
  </div>
</template>

<style scoped>
.app-root {
  min-height: 100vh;
  background: var(--bg);
}
</style>
