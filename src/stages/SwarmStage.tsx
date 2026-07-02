import { useRef, useState } from 'react'
import { StageProps } from '../App'
import { uid } from '../types'

const TARGET = 15

const CATEGORY_PROMPTS: { label: string; prompt: string }[] = [
  { label: 'Swaps', prompt: 'What could you swap for a better alternative? (e.g. soda → sparkling water)' },
  { label: 'Environment changes', prompt: 'What could you change about your space? (e.g. put fruit on the counter)' },
  { label: 'One-off purchases / setup', prompt: 'What single purchase or setup step would help? (e.g. buy a water bottle)' },
  { label: 'Social / accountability', prompt: 'Who could you involve? (e.g. walk with a neighbor on Tuesdays)' },
  { label: 'Reps of an existing skill', prompt: 'What do you already know how to do that you could do more of?' },
  { label: 'Unrealistic but fun', prompt: 'What would you do if time and money were no object? Write it anyway.' },
]

export default function SwarmStage({ state, setState, advance, goTo }: StageProps) {
  const [draft, setDraft] = useState('')
  const [activePrompt, setActivePrompt] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const behaviors = state.candidateBehaviors
  const count = behaviors.length

  const add = () => {
    const text = draft.trim()
    if (!text || !state.aspiration) return
    setState((s) => ({
      ...s,
      candidateBehaviors: [
        ...s.candidateBehaviors,
        { id: uid(), aspirationId: state.aspiration!.id, text },
      ],
    }))
    setDraft('')
    inputRef.current?.focus()
  }

  const remove = (id: string) => {
    setState((s) => ({
      ...s,
      candidateBehaviors: s.candidateBehaviors.filter((b) => b.id !== id),
      positions: s.positions.filter((p) => p.behaviorId !== id),
      goldenBehaviors: s.goldenBehaviors.filter((g) => g.behaviorId !== id),
    }))
  }

  return (
    <section className="stage-card">
      <div className="stage-kicker">Stage 2</div>
      <h2>Behavior Swarm</h2>
      {state.aspiration && (
        <div className="aspiration-banner">
          Aspiration: <strong>{state.aspiration.text}</strong>
        </div>
      )}
      <p className="stage-lead">
        Brainstorm lots of behaviors that could move you toward your aspiration —
        recurring habits <em>and</em> one-off actions. Aim for {TARGET}–20, including
        ones that seem unrealistic. Volume beats quality here; you'll sort them next.
      </p>

      <div className="swarm-counter">
        <div className="bar">
          <div className="fill" style={{ width: `${Math.min(100, (count / TARGET) * 100)}%` }} />
        </div>
        <span className="count">
          {count} / {TARGET}+ ideas
        </span>
      </div>

      <div className="chips" role="group" aria-label="Brainstorm prompts">
        {CATEGORY_PROMPTS.map((c) => (
          <button
            key={c.label}
            className={'chip' + (activePrompt === c.prompt ? ' selected' : '')}
            onClick={() => {
              setActivePrompt(activePrompt === c.prompt ? null : c.prompt)
              inputRef.current?.focus()
            }}
          >
            {c.label}
          </button>
        ))}
      </div>
      {activePrompt && <p className="note" style={{ marginBottom: 10 }}>💡 {activePrompt}</p>}

      <div className="swarm-add">
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Type a behavior and press Enter…"
          aria-label="New behavior"
        />
        <button className="btn subtle" onClick={add} disabled={!draft.trim()}>
          Add
        </button>
      </div>

      <ul className="swarm-list">
        {behaviors.map((b, i) => (
          <li key={b.id}>
            <span className="num">{i + 1}.</span>
            <span className="text">{b.text}</span>
            <button className="remove-btn" onClick={() => remove(b.id)} aria-label={`Remove ${b.text}`}>
              ×
            </button>
          </li>
        ))}
      </ul>

      {count > 0 && count < TARGET && (
        <div className="hint">
          Keep going — you have {count}. The magic of the swarm is quantity: wild ideas
          unlock realistic ones. Try the prompt chips above if you're stuck.
        </div>
      )}

      <div className="actions">
        <button className="btn secondary" onClick={() => goTo!(1)}>
          ← Back
        </button>
        <button className="btn" onClick={() => advance(3)} disabled={count === 0}>
          Continue → Focus Map
        </button>
      </div>
    </section>
  )
}
