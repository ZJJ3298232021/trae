import { computed, ref } from 'vue'
import { getCaseById, ALL_CASES } from '../data/cases'
import type {
  CaseData,
  CausalLink,
  HistoricalParallel,
  HypothesisVerdict,
  InvestigateTab,
} from '../types/investigation'
import { useProgress } from './useProgress'
import { playSfx, speakCvr, useAudio } from './useAudio'

export type GamePhase =
  | 'landing'
  | 'levelSelect'
  | 'briefing'
  | 'investigate'
  | 'report'
  | 'result'

export function useInvestigation() {
  const progressStore = useProgress()
  const audio = useAudio()

  const phase = ref<GamePhase>('landing')
  const currentCaseId = ref<string>('yunlu-847')
  const investigateTab = ref<InvestigateTab>('evidence')

  const reviewedEvidence = ref<Set<string>>(new Set())
  const completedLinks = ref<Set<string>>(new Set())
  const activeParallel = ref<HistoricalParallel | null>(null)

  const selectedA = ref<string | null>(null)
  const selectedB = ref<string | null>(null)

  const timelineOrder = ref<string[]>([])
  const timelineSolved = ref(false)
  const timelineAttempts = ref(0)

  const foundCvrMarkers = ref<Set<string>>(new Set())
  const hypothesisVerdicts = ref<Map<string, HypothesisVerdict>>(new Map())
  const wrongHypothesisCount = ref(0)

  const reportSelections = ref<Set<string>>(new Set())
  const investigatorNote = ref('')

  const toastMessage = ref<string | null>(null)
  const toastType = ref<'error' | 'success' | 'info'>('info')
  const linkShake = ref(false)

  const caseData = computed(() => getCaseById(currentCaseId.value) ?? ALL_CASES[0])

  const categoryLabels: Record<string, string> = {
    cvr: '驾驶舱语音 CVR',
    radar: '雷达 / 空管',
    weather: '气象资料',
    maintenance: '维修记录',
    wreckage: '残骸 / 实验室',
    operations: '运行 / 签派',
  }

  function showToast(msg: string, type: 'error' | 'success' | 'info' = 'info') {
    toastMessage.value = msg
    toastType.value = type
    setTimeout(() => {
      toastMessage.value = null
    }, 3200)
  }

  function initCaseState(c: CaseData) {
    reviewedEvidence.value = new Set()
    completedLinks.value = new Set()
    selectedA.value = null
    selectedB.value = null
    activeParallel.value = null
    timelineOrder.value = [...c.timelineEvents.map((e) => e.id)].sort(
      () => Math.random() - 0.5,
    )
    timelineSolved.value = false
    timelineAttempts.value = 0
    foundCvrMarkers.value = new Set()
    hypothesisVerdicts.value = new Map()
    wrongHypothesisCount.value = 0
    reportSelections.value = new Set()
    investigatorNote.value = ''
    investigateTab.value = 'evidence'
  }

  const timelineCorrect = computed(() =>
    caseData.value.timelineEvents.map((e) => e.id),
  )

  const timelineDone = computed(
    () =>
      !caseData.value.features.includes('timeline') || timelineSolved.value,
  )

  const cvrDone = computed(() => {
    if (!caseData.value.features.includes('cvr')) return true
    return foundCvrMarkers.value.size >= caseData.value.cvrMarkers.length
  })

  const hypothesesDone = computed(() => {
    if (!caseData.value.features.includes('hypothesis')) return true
    return caseData.value.hypotheses.every((h) => {
      const v = hypothesisVerdicts.value.get(h.id)
      return v === h.correctVerdict
    })
  })

  const linksDone = computed(
    () => completedLinks.value.size >= caseData.value.causalLinks.length,
  )

  const progress = computed(() => {
    const c = caseData.value
    let p = 0
    if (c.features.includes('timeline') && timelineSolved.value) p += 18
    if (c.features.includes('cvr') && cvrDone.value) p += 12
    if (c.features.includes('hypothesis') && hypothesesDone.value) p += 18
    p += (completedLinks.value.size / c.causalLinks.length) * 32
    p += (reviewedEvidence.value.size / c.evidences.length) * 12
    if (phase.value === 'result') p += 8
    return Math.min(100, Math.round(p))
  })

  const canSubmitReport = computed(
    () => timelineDone.value && cvrDone.value && hypothesesDone.value && linksDone.value,
  )

  const pendingTasks = computed(() => {
    const tasks: string[] = []
    if (!timelineDone.value) tasks.push('还原时间线')
    if (!cvrDone.value) tasks.push('解码 CVR 声纹')
    if (!hypothesesDone.value) tasks.push('完成假设推演')
    if (!linksDone.value) tasks.push('建立全部因果链')
    return tasks
  })

  function goToLevelSelect() {
    void playSfx('click')
    phase.value = 'levelSelect'
  }

  function selectCase(caseId: string) {
    const c = getCaseById(caseId)
    if (!c) return
    if (
      c.unlock &&
      !progressStore.isCaseUnlocked(c.id, c.unlock)
    ) {
      void playSfx('linkFail')
      showToast(`需先完成「${getCaseById(c.unlock.caseId)?.title}」且得分 ≥ ${c.unlock.minScore}`, 'error')
      return
    }
    currentCaseId.value = caseId
    initCaseState(c)
    phase.value = 'briefing'
    void playSfx('briefing')
  }

  function startInvestigation() {
    phase.value = 'investigate'
    void playSfx('briefing')
  }

  function reviewEvidence(id: string) {
    reviewedEvidence.value = new Set([...reviewedEvidence.value, id])
  }

  function selectEvidence(id: string) {
    reviewEvidence(id)
    if (!selectedA.value) {
      selectedA.value = id
      void playSfx('select')
      return
    }
    if (selectedA.value === id) {
      selectedA.value = null
      return
    }
    if (!selectedB.value) {
      selectedB.value = id
      tryLink()
      return
    }
    selectedB.value = id
    tryLink()
  }

  function tryLink() {
    const c = caseData.value
    if (!selectedA.value || !selectedB.value) return
    const a = selectedA.value
    const b = selectedB.value

    const decoy = c.decoyPairs?.find(
      (d) =>
        (d.evidenceA === a && d.evidenceB === b) ||
        (d.evidenceA === b && d.evidenceB === a),
    )
    if (decoy) {
      progressStore.incrementDecoyCaught()
      void playSfx('decoy')
      linkShake.value = true
      setTimeout(() => (linkShake.value = false), 500)
      showToast(decoy.hint, 'error')
      selectedA.value = null
      selectedB.value = null
      return
    }

    const match = c.causalLinks.find(
      (l: CausalLink) =>
        (l.evidenceA === a && l.evidenceB === b) ||
        (l.evidenceA === b && l.evidenceB === a),
    )
    if (match && !completedLinks.value.has(match.id)) {
      completedLinks.value = new Set([...completedLinks.value, match.id])
      const parallel = c.parallels.find((p) => p.factorId === match.factorId)
      if (parallel) {
        activeParallel.value = parallel
        void playSfx('parallel')
      }
      void playSfx('linkSuccess')
      showToast(`因果链已建立：${match.label}`, 'success')
    } else if (!match) {
      void playSfx('linkFail')
      linkShake.value = true
      setTimeout(() => (linkShake.value = false), 500)
      showToast('这两条证据之间暂无已知因果关联，换个组合试试。', 'error')
    }
    selectedA.value = null
    selectedB.value = null
  }

  function clearSelection() {
    selectedA.value = null
    selectedB.value = null
  }

  function closeParallel() {
    activeParallel.value = null
    void playSfx('click')
  }

  function moveTimelineItem(index: number, direction: -1 | 1) {
    const arr = [...timelineOrder.value]
    const ni = index + direction
    if (ni < 0 || ni >= arr.length) return
    const tmp = arr[index]
    arr[index] = arr[ni]
    arr[ni] = tmp
    timelineOrder.value = arr
    void playSfx('click')
  }

  function submitTimeline() {
    timelineAttempts.value++
    const correct = timelineCorrect.value.every(
      (id, i) => timelineOrder.value[i] === id,
    )
    if (correct) {
      timelineSolved.value = true
      if (timelineAttempts.value === 1) progressStore.addAchievement('timeline-pro')
      void playSfx('timelineOk')
      showToast('时间线还原正确！', 'success')
    } else {
      void playSfx('timelineFail')
      showToast('顺序仍有误，对照证据时间戳再试。', 'error')
    }
  }

  function discoverCvrMarker(markerId: string) {
    const marker = caseData.value.cvrMarkers.find((m) => m.id === markerId)
    if (!marker || foundCvrMarkers.value.has(markerId)) return
    foundCvrMarkers.value = new Set([...foundCvrMarkers.value, markerId])
    if (marker.relatedEvidenceId) reviewEvidence(marker.relatedEvidenceId)
    void playSfx('cvrScan')
    speakCvr(marker.transcript)
    showToast(`声纹定位：${marker.label}`, 'success')
  }

  function submitHypothesis(hypothesisId: string, verdict: HypothesisVerdict) {
    const h = caseData.value.hypotheses.find((x) => x.id === hypothesisId)
    if (!h) return
    const missing = h.requiredEvidenceIds.filter((id) => !reviewedEvidence.value.has(id))
    if (missing.length > 0) {
      showToast('请先阅读相关证据后再做判断', 'info')
      return
    }
    hypothesisVerdicts.value = new Map(hypothesisVerdicts.value).set(hypothesisId, verdict)
    if (verdict !== h.correctVerdict) {
      wrongHypothesisCount.value++
      void playSfx('hypothesisFail')
      showToast(h.explanation, 'error')
    } else {
      void playSfx('hypothesisOk')
      showToast('判断正确：' + h.explanation.slice(0, 40) + '…', 'success')
    }
  }

  function goToReport() {
    if (canSubmitReport.value) {
      void playSfx('report')
      phase.value = 'report'
    } else {
      void playSfx('linkFail')
      showToast(`尚需完成：${pendingTasks.value.join('、')}`, 'info')
    }
  }

  function toggleReportOption(id: string) {
    const next = new Set(reportSelections.value)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    reportSelections.value = next
    void playSfx('type')
  }

  function submitReport() {
    void playSfx('complete')
    phase.value = 'result'
    progressStore.recordCaseComplete(currentCaseId.value, score.value)
    if (wrongHypothesisCount.value === 0 && caseData.value.features.includes('hypothesis')) {
      progressStore.addAchievement('no-red')
    }
  }

  const score = computed(() => {
    const c = caseData.value
    let pts = 0
    if (c.features.includes('timeline') && timelineSolved.value) {
      pts += timelineAttempts.value === 1 ? 15 : 10
    }
    if (c.features.includes('cvr') && cvrDone.value) pts += 10
    if (c.features.includes('hypothesis') && hypothesesDone.value) {
      pts += Math.max(0, 15 - wrongHypothesisCount.value * 4)
    }
    pts += (completedLinks.value.size / c.causalLinks.length) * 30
    const correctOpts = c.reportOptions.filter((o) => o.correct)
    const pickedCorrect = correctOpts.filter((o) =>
      reportSelections.value.has(o.id),
    ).length
    const pickedWrong = c.reportOptions.filter(
      (o) => !o.correct && reportSelections.value.has(o.id),
    ).length
    pts += (pickedCorrect / correctOpts.length) * 30
    pts -= pickedWrong * 6
    if (investigatorNote.value.trim().length >= 20) pts += 10
    return Math.max(0, Math.min(100, Math.round(pts)))
  })

  const scoreGrade = computed(() => {
    const s = score.value
    if (s >= 90) return { label: '优秀调查员', desc: '因果链完整，结论与证据高度一致。' }
    if (s >= 70) return { label: '合格调查员', desc: '主要因素已识别，仍有改进空间。' }
    if (s >= 50) return { label: '见习调查员', desc: '建议重新梳理证据关联与结论选项。' }
    return { label: '需复核', desc: '结论与证据链存在明显偏差，请回顾历史案例提示。' }
  })

  function resetToLanding() {
    void playSfx('click')
    phase.value = 'landing'
  }

  function resetToLevelSelect() {
    void playSfx('click')
    phase.value = 'levelSelect'
  }

  function retryCase() {
    initCaseState(caseData.value)
    phase.value = 'briefing'
    void playSfx('briefing')
  }

  function switchTab(tab: InvestigateTab) {
    if (investigateTab.value !== tab) void playSfx('tab')
    investigateTab.value = tab
  }

  return {
    phase,
    currentCaseId,
    caseData,
    investigateTab,
    categoryLabels,
    reviewedEvidence,
    completedLinks,
    selectedA,
    selectedB,
    activeParallel,
    reportSelections,
    investigatorNote,
    timelineOrder,
    timelineSolved,
    timelineEvents: computed(() => caseData.value.timelineEvents),
    foundCvrMarkers,
    hypothesisVerdicts,
    progress,
    canSubmitReport,
    pendingTasks,
    score,
    scoreGrade,
    toastMessage,
    toastType,
    linkShake,
    progressStore,
    audio,
    switchTab,
    goToLevelSelect,
    selectCase,
    startInvestigation,
    reviewEvidence,
    selectEvidence,
    clearSelection,
    closeParallel,
    moveTimelineItem,
    submitTimeline,
    discoverCvrMarker,
    submitHypothesis,
    goToReport,
    toggleReportOption,
    submitReport,
    resetToLanding,
    resetToLevelSelect,
    retryCase,
  }
}
