import type { CaseData, CaseSummary } from '../../types/investigation'
import { caseYunLu847 } from '../caseYunLu847'
import { caseHaiLin612 } from '../caseHaiLin612'
import { caseStarwing903 } from '../caseStarwing903'

export const ALL_CASES: CaseData[] = [caseYunLu847, caseHaiLin612, caseStarwing903]

export function getCaseById(id: string): CaseData | undefined {
  return ALL_CASES.find((c) => c.id === id)
}

export function buildCaseSummaries(
  isUnlocked: (c: CaseData) => boolean,
  getBestScore: (id: string) => number | null,
): CaseSummary[] {
  return ALL_CASES.map((c) => ({
    id: c.id,
    title: c.title,
    tagline: c.tagline,
    difficulty: c.difficulty,
    difficultyLabel: c.difficultyLabel,
    locked: !isUnlocked(c),
    bestScore: getBestScore(c.id),
    features: c.features,
  }))
}
