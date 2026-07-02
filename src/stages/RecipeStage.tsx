import { useState } from 'react'
import { StageProps } from '../App'
import { uid } from '../types'

export const CELEBRATIONS = ['Say "Yes!"', 'Fist pump', 'Smile big', 'Say "I did it!"', 'Pat on the shoulder']

const SHRINK_EXAMPLES = [
  '"exercise more" → "do 2 push-ups"',
  '"read more" → "read one paragraph"',
  '"meditate" → "take 3 slow breaths"',
]

export default function RecipeStage({ state, setState, advance, goTo }: StageProps) {
  // Golden behaviors that don't have an active recipe yet.
  const pending = state.goldenBehaviors.filter(
    (g) => !state.recipes.some((r) => r.goldenBehaviorId === g.id && r.active),
  )
  const done = state.goldenBehaviors.length - pending.length
  const current = pending[0]
  const behavior = current
    ? state.candidateBehaviors.find((b) => b.id === current.behaviorId)
    : null

  const [tiny, setTiny] = useState('')
  const [anchor, setAnchor] = useState('')
  const [celebration, setCelebration] = useState('')
  const [customCelebration, setCustomCelebration] = useState('')

  const chosenCelebration = celebration === '__custom__' ? customCelebration.trim() : celebration
  const canSave = tiny.trim() && anchor.trim() && chosenCelebration

  const save = () => {
    if (!current || !canSave) return
    const anchorText = anchor.trim()
    const tinyText = tiny.trim()
    setState((s) => ({
      ...s,
      recipes: [
        ...s.recipes,
        {
          id: uid(),
          goldenBehaviorId: current.id,
          anchor: anchorText,
          tinyBehavior: tinyText,
          celebration: chosenCelebration,
          recipeText: `After I ${anchorText}, I will ${tinyText}.`,
          createdAt: new Date().toISOString(),
          active: true,
        },
      ],
    }))
    setTiny('')
    setAnchor('')
    setCelebration('')
    setCustomCelebration('')
    if (pending.length === 1) {
      // that was the last one
      advance(5)
    }
  }

  if (!current || !behavior) {
    return (
      <section className="stage-card">
        <div className="stage-kicker">Stage 4</div>
        <h2>Recipes ready 🎉</h2>
        <p className="stage-lead">
          All your Golden Behaviors have recipes. Head to Daily Practice — or go back to
          the Focus Map to star another behavior.
        </p>
        <div className="actions">
          <button className="btn secondary" onClick={() => goTo!(3)}>
            ← Focus Map
          </button>
          <button className="btn" onClick={() => advance(5)}>
            Go to Daily Practice →
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="stage-card">
      <div className="stage-kicker">Stage 4</div>
      <h2>Build your recipe</h2>
      <p className="recipe-progress">
        Recipe {done + 1} of {state.goldenBehaviors.length}
      </p>
      <div className="recipe-original">
        Golden Behavior: <strong>{behavior.text}</strong>
      </div>

      <div className="recipe-step">
        <h3><span className="step-badge">1</span> Shrink it</h3>
        <p>What's the smallest possible version of this you could do in under 30 seconds?</p>
        <input
          type="text"
          value={tiny}
          onChange={(e) => setTiny(e.target.value)}
          placeholder="e.g. do 2 push-ups"
          aria-label="Tiny behavior"
        />
        <div className="examples">Examples: {SHRINK_EXAMPLES.join(' · ')}</div>
      </div>

      <div className="recipe-step">
        <h3><span className="step-badge">2</span> Anchor it</h3>
        <p>
          What's something you already do reliably, every day, around the time you want
          this to happen?
        </p>
        <input
          type="text"
          value={anchor}
          onChange={(e) => setAnchor(e.target.value)}
          placeholder="e.g. pour my morning coffee"
          aria-label="Anchor routine"
        />
        <div className="examples">
          Examples: "brush my teeth" · "sit down at my desk" · "turn off my alarm"
        </div>
      </div>

      <div className="recipe-live" aria-live="polite">
        After I{' '}
        <span className={'slot' + (anchor.trim() ? '' : ' empty')}>
          {anchor.trim() || '[anchor]'}
        </span>
        , I will{' '}
        <span className={'slot' + (tiny.trim() ? '' : ' empty')}>
          {tiny.trim() || '[tiny behavior]'}
        </span>
        .
      </div>

      <div className="celebration-step">
        <h3>3 · Celebrate — this is the step that wires it in</h3>
        <p style={{ color: 'var(--ink-soft)', fontSize: 14, margin: '0 0 12px' }}>
          Habits form through positive emotion, not repetition. The instant you finish
          your tiny behavior, do something that makes you feel genuinely good. Pick one
          that isn't awkward for you:
        </p>
        <div className="chips">
          {CELEBRATIONS.map((c) => (
            <button
              key={c}
              className={'chip' + (celebration === c ? ' selected' : '')}
              onClick={() => setCelebration(c)}
            >
              {c}
            </button>
          ))}
          <button
            className={'chip' + (celebration === '__custom__' ? ' selected' : '')}
            onClick={() => setCelebration('__custom__')}
          >
            My own…
          </button>
        </div>
        {celebration === '__custom__' && (
          <input
            type="text"
            value={customCelebration}
            onChange={(e) => setCustomCelebration(e.target.value)}
            placeholder="Your celebration — anything that sparks a real 'shine' feeling"
            aria-label="Custom celebration"
          />
        )}
      </div>

      <div className="actions">
        <button className="btn secondary" onClick={() => goTo!(3)}>
          ← Focus Map
        </button>
        <button className="btn" onClick={save} disabled={!canSave}>
          {pending.length > 1 ? 'Save recipe → next behavior' : 'Save recipe → Daily Practice'}
        </button>
      </div>
    </section>
  )
}
