export type EvidenceCategory =
  | 'cvr'
  | 'radar'
  | 'weather'
  | 'maintenance'
  | 'wreckage'
  | 'operations'

export type CaseFeature = 'timeline' | 'cvr' | 'hypothesis' | 'decoy'

export type InvestigateTab = 'evidence' | 'timeline' | 'cvr' | 'hypothesis'

export type HypothesisVerdict = 'confirm' | 'reject'

export interface Evidence {
  id: string
  category: EvidenceCategory
  title: string
  time?: string
  content: string
  highlight?: string
  relatedFactorId?: string
  isRedHerring?: boolean
}

export interface CausalLink {
  id: string
  evidenceA: string
  evidenceB: string
  factorId: string
  label: string
  insight: string
}

export interface HistoricalParallel {
  factorId: string
  title: string
  date: string
  flight: string
  summary: string
  lesson: string
}

export interface ReportOption {
  id: string
  group: 'direct' | 'root' | 'contributing'
  label: string
  correct: boolean
  feedback: string
}

export interface TimelineEvent {
  id: string
  label: string
  time: string
  detail: string
}

export interface CvrMarker {
  id: string
  position: number
  label: string
  transcript: string
  relatedEvidenceId?: string
}

export interface Hypothesis {
  id: string
  statement: string
  correctVerdict: HypothesisVerdict
  requiredEvidenceIds: string[]
  explanation: string
}

export interface DecoyPair {
  evidenceA: string
  evidenceB: string
  hint: string
}

export interface CaseUnlock {
  caseId: string
  minScore: number
}

export interface CaseData {
  id: string
  title: string
  subtitle: string
  tagline: string
  flight: string
  route: string
  aircraft: string
  date: string
  briefing: string
  difficulty: 1 | 2 | 3
  difficultyLabel: string
  unlock?: CaseUnlock
  features: CaseFeature[]
  evidences: Evidence[]
  causalLinks: CausalLink[]
  parallels: HistoricalParallel[]
  reportOptions: ReportOption[]
  timelineEvents: TimelineEvent[]
  cvrMarkers: CvrMarker[]
  hypotheses: Hypothesis[]
  decoyPairs?: DecoyPair[]
}

export interface CaseSummary {
  id: string
  title: string
  tagline: string
  difficulty: 1 | 2 | 3
  difficultyLabel: string
  locked: boolean
  bestScore: number | null
  features: CaseFeature[]
}
