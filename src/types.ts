export interface Aspiration {
  id: string
  text: string
  createdAt: string
}

export interface CandidateBehavior {
  id: string
  aspirationId: string
  text: string
}

export interface FocusMapPosition {
  behaviorId: string
  impact: number // 0-100
  feasibility: number // 0-100
}

export interface GoldenBehavior {
  id: string
  behaviorId: string
  aspirationId: string
}

export interface Recipe {
  id: string
  goldenBehaviorId: string
  anchor: string
  tinyBehavior: string
  celebration: string
  recipeText: string
  createdAt: string
  active: boolean
}

export interface LogEntry {
  recipeId: string
  date: string // YYYY-MM-DD
  completed: boolean
}

export type StageId = 1 | 2 | 3 | 4 | 5

export interface AppState {
  aspiration: Aspiration | null
  candidateBehaviors: CandidateBehavior[]
  positions: FocusMapPosition[]
  goldenBehaviors: GoldenBehavior[]
  recipes: Recipe[]
  logs: LogEntry[]
  // Furthest stage the user has unlocked (stages 1-4 are linear).
  furthestStage: StageId
  currentStage: StageId
}

export const emptyState: AppState = {
  aspiration: null,
  candidateBehaviors: [],
  positions: [],
  goldenBehaviors: [],
  recipes: [],
  logs: [],
  furthestStage: 1,
  currentStage: 1,
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function todayStr(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}
