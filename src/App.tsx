import { useEffect } from 'react'
import { AppState, StageId } from './types'
import { useAppState } from './store'
import AspirationStage from './stages/AspirationStage'
import SwarmStage from './stages/SwarmStage'
import FocusMapStage from './stages/FocusMapStage'
import RecipeStage from './stages/RecipeStage'
import PracticeStage from './stages/PracticeStage'

const STAGES: { id: StageId; label: string }[] = [
  { id: 1, label: '1 · Aspiration' },
  { id: 2, label: '2 · Behavior Swarm' },
  { id: 3, label: '3 · Focus Map' },
  { id: 4, label: '4 · Recipes' },
  { id: 5, label: '5 · Daily Practice' },
]

export default function App() {
  const [state, setState] = useAppState()

  const goTo = (stage: StageId) => {
    setState((s) => ({ ...s, currentStage: stage }))
  }

  // Advance to `stage`, unlocking it if it's further than anything reached before.
  const advance = (stage: StageId, patch?: Partial<AppState>) => {
    setState((s) => ({
      ...s,
      ...patch,
      currentStage: stage,
      furthestStage: stage > s.furthestStage ? stage : s.furthestStage,
    }))
  }

  const stage = state.currentStage

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [stage])

  return (
    <div className="app">
      <header className="app-header">
        <h1>Tiny Habits</h1>
        <span className="tagline">start tiny, celebrate, let it grow</span>
      </header>

      <nav className="stage-nav" aria-label="Stages">
        {STAGES.map((s) => {
          const unlocked = s.id <= state.furthestStage
          return (
            <button
              key={s.id}
              disabled={!unlocked}
              className={
                (s.id === stage ? 'current ' : '') +
                (s.id < state.furthestStage ? 'done' : '')
              }
              onClick={() => goTo(s.id)}
              title={unlocked ? undefined : 'Complete the earlier stages first'}
            >
              {s.label}
            </button>
          )
        })}
      </nav>

      {stage === 1 && <AspirationStage state={state} setState={setState} advance={advance} />}
      {stage === 2 && <SwarmStage state={state} setState={setState} advance={advance} goTo={goTo} />}
      {stage === 3 && <FocusMapStage state={state} setState={setState} advance={advance} goTo={goTo} />}
      {stage === 4 && <RecipeStage state={state} setState={setState} advance={advance} goTo={goTo} />}
      {stage === 5 && <PracticeStage state={state} setState={setState} goTo={goTo} />}
    </div>
  )
}

export interface StageProps {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  advance: (stage: StageId, patch?: Partial<AppState>) => void
  goTo?: (stage: StageId) => void
}
