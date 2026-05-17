import { ref, watch } from 'vue'

const STORAGE_KEY = 'blackbox-theater-progress'

export interface ProgressData {
  bestScores: Record<string, number>
  achievements: string[]
  totalCasesCompleted: number
}

const defaultProgress = (): ProgressData => ({
  bestScores: {},
  achievements: [],
  totalCasesCompleted: 0,
})

function load(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress()
    return { ...defaultProgress(), ...JSON.parse(raw) }
  } catch {
    return defaultProgress()
  }
}

function save(data: ProgressData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

const progress = ref<ProgressData>(load())

watch(progress, (v) => save(v), { deep: true })

export const ACHIEVEMENTS: Record<
  string,
  { id: string; name: string; desc: string }
> = {
  'first-case': { id: 'first-case', name: '初次结案', desc: '完成任意一起案件调查' },
  'perfect-847': { id: 'perfect-847', name: '云鹭专家', desc: '云鹭 847 获 90 分以上' },
  'triple-close': { id: 'triple-close', name: '三连结案', desc: '完成全部 3 起案件' },
  'sharp-eye': { id: 'sharp-eye', name: '火眼金睛', desc: '累计识破 5 次错误关联' },
  'timeline-pro': { id: 'timeline-pro', name: '时间线大师', desc: '首次尝试即还原时间线' },
  'no-red': { id: 'no-red', name: '排除干扰', desc: '未采纳任何干扰假设' },
}

export function useProgress() {
  function getBestScore(caseId: string) {
    return progress.value.bestScores[caseId] ?? null
  }

  function isCaseUnlocked(
    _caseId: string,
    unlock?: { caseId: string; minScore: number },
  ) {
    if (!unlock) return true
    const score = progress.value.bestScores[unlock.caseId]
    return score !== undefined && score >= unlock.minScore
  }

  function recordCaseComplete(caseId: string, score: number) {
    const prev = progress.value.bestScores[caseId] ?? 0
    if (score > prev) {
      progress.value.bestScores[caseId] = score
    }
    const completedIds = Object.keys(progress.value.bestScores).filter(
      (id) => (progress.value.bestScores[id] ?? 0) >= 50,
    )
    progress.value.totalCasesCompleted = completedIds.length

    const ach = new Set(progress.value.achievements)
    if (!ach.has('first-case')) ach.add('first-case')
    if (caseId === 'yunlu-847' && score >= 90) ach.add('perfect-847')
    if (completedIds.length >= 3) ach.add('triple-close')
    progress.value.achievements = [...ach]
  }

  function addAchievement(id: string) {
    if (!progress.value.achievements.includes(id)) {
      progress.value.achievements = [...progress.value.achievements, id]
    }
  }

  function incrementDecoyCaught() {
    const key = '__decoyCount'
    const n = Number(sessionStorage.getItem(key) ?? 0) + 1
    sessionStorage.setItem(key, String(n))
    if (n >= 5) addAchievement('sharp-eye')
  }

  function resetProgress() {
    progress.value = defaultProgress()
    sessionStorage.removeItem('__decoyCount')
  }

  return {
    progress,
    getBestScore,
    isCaseUnlocked,
    recordCaseComplete,
    addAchievement,
    incrementDecoyCaught,
    resetProgress,
    ACHIEVEMENTS,
  }
}
