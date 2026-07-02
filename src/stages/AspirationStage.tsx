import { useState } from 'react'
import { StageProps } from '../App'
import { uid } from '../types'

// Heuristic: does this look like a concrete behavior rather than an outcome?
function looksLikeBehavior(text: string): boolean {
  const t = text.trim().toLowerCase()
  if (!t) return false
  if (/\b\d+\b/.test(t)) return true
  if (/\b(every day|daily|each morning|each night|every morning|every night|per day|a day|times a week|cada dia|cada día|diari|diario)\b/.test(t)) return true
  if (/^(do|go|run|walk|drink|eat|read|write|meditate|stretch|practice|take|wake|sleep|floss|journal|call|fer|anar|córrer|caminar|beure|menjar|llegir|escriure|meditar)\b/.test(t)) return true
  return false
}

export default function AspirationStage({ state, advance }: StageProps) {
  const [text, setText] = useState(state.aspiration?.text ?? '')
  const behaviorLike = looksLikeBehavior(text)

  const save = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    advance(2, {
      aspiration: state.aspiration
        ? { ...state.aspiration, text: trimmed }
        : { id: uid(), text: trimmed, createdAt: new Date().toISOString() },
    })
  }

  return (
    <section className="stage-card">
      <div className="stage-kicker">Stage 1</div>
      <h2>What do you want?</h2>
      <p className="stage-lead">
        Start with an aspiration — a broad, even vague, outcome you'd love in your
        life. Don't worry about <em>how</em> yet. "Be healthier," "reduce stress,"
        "be a better parent" are all perfect.
      </p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. Be healthier, sleep better, feel calmer…"
        aria-label="Your aspiration"
      />

      {behaviorLike && (
        <div className="hint">
          That sounds like a specific behavior already — try zooming out to the
          outcome behind it. What would doing that <em>give</em> you?
        </div>
      )}

      <div className="actions">
        <span className="note">You can refine this later.</span>
        <button className="btn" onClick={save} disabled={!text.trim()}>
          Continue → Behavior Swarm
        </button>
      </div>
    </section>
  )
}
