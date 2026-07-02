import { useState } from 'react'
import { AppState, Recipe, StageId, todayStr } from '../types'
import { useConfetti } from '../Confetti'
import { CELEBRATIONS } from './RecipeStage'

interface Props {
  state: AppState
  setState: React.Dispatch<React.SetStateAction<AppState>>
  goTo: (stage: StageId) => void
}

function dateNDaysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function streakFor(recipeId: string, logs: AppState['logs']): number {
  const doneDates = new Set(
    logs.filter((l) => l.recipeId === recipeId && l.completed).map((l) => l.date),
  )
  // Count consecutive days; a streak isn't broken if today just hasn't been logged yet.
  const start = doneDates.has(todayStr()) ? 0 : 1
  let streak = 0
  while (doneDates.has(dateNDaysAgo(start + streak))) streak++
  return streak
}

export default function PracticeStage({ state, setState, goTo }: Props) {
  const { burst, confetti } = useConfetti()
  const [iterating, setIterating] = useState<string | null>(null)
  const today = todayStr()
  const activeRecipes = state.recipes.filter((r) => r.active)

  const doneToday = (recipeId: string) =>
    state.logs.some((l) => l.recipeId === recipeId && l.date === today && l.completed)

  const logDone = (recipe: Recipe) => (e: React.MouseEvent) => {
    if (doneToday(recipe.id)) return
    burst(e.clientX, e.clientY)
    setState((s) => ({
      ...s,
      logs: [...s.logs, { recipeId: recipe.id, date: today, completed: true }],
    }))
  }

  const totalDone = (recipeId: string) =>
    state.logs.filter((l) => l.recipeId === recipeId && l.completed).length

  const niceToday = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <section className="stage-card">
      <div className="stage-kicker">Stage 5</div>
      <h2>Daily Practice</h2>
      <p className="practice-date">{niceToday}</p>

      {activeRecipes.length === 0 && (
        <div className="empty-practice">
          <p>No active recipes yet.</p>
          <button className="btn" onClick={() => goTo(3)}>
            Pick Golden Behaviors →
          </button>
        </div>
      )}

      {activeRecipes.map((r) => {
        const done = doneToday(r.id)
        const streak = streakFor(r.id, state.logs)
        const total = totalDone(r.id)
        const isIterating = iterating === r.id
        return (
          <div className="recipe-card" key={r.id}>
            <p className="recipe-sentence">
              After I <strong>{r.anchor}</strong>, I will <strong>{r.tinyBehavior}</strong>.
            </p>
            <p className="celebrate-with">Then celebrate: {r.celebration} ✨</p>

            <div className="recipe-card-actions">
              <button className={'did-it' + (done ? ' done' : '')} onClick={logDone(r)}>
                {done ? '✓ Done today' : 'Did it!'}
              </button>
              <span className="streak">
                {streak > 0 && (
                  <>
                    <strong>{streak}</strong> day streak ·{' '}
                  </>
                )}
                <strong>{total}</strong> total
              </span>
              <button
                className="iterate-link"
                onClick={() => setIterating(isIterating ? null : r.id)}
              >
                {isIterating ? 'close' : 'Not sticking? Iterate'}
              </button>
            </div>

            {total >= 7 && !isIterating && (
              <div className="grow-note">
                🌱 This one might be ready to grow naturally if it feels too easy — up to
                you. No pressure either way.
              </div>
            )}

            {isIterating && (
              <IteratePanel
                recipe={r}
                onSave={(patch) => {
                  setState((s) => ({
                    ...s,
                    recipes: s.recipes.map((rec) =>
                      rec.id === r.id
                        ? {
                            ...rec,
                            ...patch,
                            recipeText: `After I ${patch.anchor ?? rec.anchor}, I will ${patch.tinyBehavior ?? rec.tinyBehavior}.`,
                          }
                        : rec,
                    ),
                  }))
                  setIterating(null)
                }}
                onRetire={() => {
                  setState((s) => ({
                    ...s,
                    recipes: s.recipes.map((rec) =>
                      rec.id === r.id ? { ...rec, active: false } : rec,
                    ),
                    goldenBehaviors: s.goldenBehaviors.filter(
                      (g) => g.id !== r.goldenBehaviorId,
                    ),
                  }))
                  setIterating(null)
                }}
              />
            )}
          </div>
        )
      })}

      {activeRecipes.length > 0 && (
        <div className="actions">
          <button className="btn secondary" onClick={() => goTo(3)}>
            + Add another habit (back to Focus Map)
          </button>
          <span className="note">Your aspiration: {state.aspiration?.text}</span>
        </div>
      )}

      {confetti}
    </section>
  )
}

function IteratePanel({
  recipe,
  onSave,
  onRetire,
}: {
  recipe: Recipe
  onSave: (patch: Partial<Recipe>) => void
  onRetire: () => void
}) {
  const [anchor, setAnchor] = useState(recipe.anchor)
  const [tiny, setTiny] = useState(recipe.tinyBehavior)
  const [celebration, setCelebration] = useState(recipe.celebration)

  return (
    <div className="iterate-panel">
      <p className="note" style={{ margin: 0 }}>
        Not sticking? <strong>Try changing the anchor first, not trying harder.</strong>{' '}
        If the anchor is solid, shrink the behavior further. Willpower isn't the fix —
        design is.
      </p>
      <div className="field">
        <label>Anchor (the usual suspect — is it really something you do every day?)</label>
        <input type="text" value={anchor} onChange={(e) => setAnchor(e.target.value)} />
      </div>
      <div className="field">
        <label>Tiny behavior (can it be even smaller?)</label>
        <input type="text" value={tiny} onChange={(e) => setTiny(e.target.value)} />
      </div>
      <div className="field">
        <label>Celebration</label>
        <div className="chips" style={{ margin: 0 }}>
          {[...new Set([...CELEBRATIONS, recipe.celebration])].map((c) => (
            <button
              key={c}
              className={'chip' + (celebration === c ? ' selected' : '')}
              onClick={() => setCelebration(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={celebration}
          onChange={(e) => setCelebration(e.target.value)}
          aria-label="Celebration text"
        />
      </div>
      <div className="actions" style={{ marginTop: 4 }}>
        <button className="btn secondary" onClick={onRetire}>
          Retire this recipe
        </button>
        <button
          className="btn"
          onClick={() => onSave({ anchor: anchor.trim(), tinyBehavior: tiny.trim(), celebration: celebration.trim() })}
          disabled={!anchor.trim() || !tiny.trim() || !celebration.trim()}
        >
          Save changes
        </button>
      </div>
    </div>
  )
}
