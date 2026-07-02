import { useEffect, useRef, useState } from 'react'
import { StageProps } from '../App'
import { CandidateBehavior, uid } from '../types'

// SVG geometry (viewBox units)
const VB_W = 620
const VB_H = 460
const PLOT = { x: 46, y: 16, w: 550, h: 396 }

const inGoldenZone = (p: { impact: number; feasibility: number }) =>
  p.impact >= 50 && p.feasibility >= 50

interface DragState {
  behaviorId: string
  fromTray: boolean
  clientX: number
  clientY: number
  moved: boolean
}

export default function FocusMapStage({ state, setState, advance, goTo }: StageProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<DragState | null>(null)

  const positions = state.positions
  const posOf = (id: string) => positions.find((p) => p.behaviorId === id)
  const placed = state.candidateBehaviors.filter((b) => posOf(b.id))
  const unplaced = state.candidateBehaviors.filter((b) => !posOf(b.id))
  const selectedIds = state.goldenBehaviors.map((g) => g.behaviorId)
  const pendingSelectedCount = state.goldenBehaviors.filter(
    (g) => !state.recipes.some((r) => r.goldenBehaviorId === g.id && r.active),
  ).length
  const inZone = placed.filter((b) => inGoldenZone(posOf(b.id)!))
  const allPlaced = unplaced.length === 0

  // Convert a pointer event to {feasibility, impact} in 0-100, or null if outside the plot.
  const toCoords = (clientX: number, clientY: number, clampInside: boolean) => {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    const sx = ((clientX - rect.left) / rect.width) * VB_W
    const sy = ((clientY - rect.top) / rect.height) * VB_H
    const margin = clampInside ? 40 : 0
    if (
      !clampInside &&
      (sx < PLOT.x - margin || sx > PLOT.x + PLOT.w + margin || sy < PLOT.y - margin || sy > PLOT.y + PLOT.h + margin)
    ) {
      return null
    }
    const feasibility = Math.max(0, Math.min(100, ((sx - PLOT.x) / PLOT.w) * 100))
    const impact = Math.max(0, Math.min(100, (1 - (sy - PLOT.y) / PLOT.h) * 100))
    return { feasibility: Math.round(feasibility), impact: Math.round(impact) }
  }

  const setPosition = (behaviorId: string, coords: { impact: number; feasibility: number }) => {
    setState((s) => {
      const others = s.positions.filter((p) => p.behaviorId !== behaviorId)
      return { ...s, positions: [...others, { behaviorId, ...coords }] }
    })
  }

  const startDrag = (behaviorId: string, fromTray: boolean) => (e: React.PointerEvent) => {
    e.preventDefault()
    setDrag({ behaviorId, fromTray, clientX: e.clientX, clientY: e.clientY, moved: false })
  }

  useEffect(() => {
    if (!drag) return
    const onMove = (e: PointerEvent) => {
      setDrag((d) => (d ? { ...d, clientX: e.clientX, clientY: e.clientY, moved: true } : d))
      if (!drag.fromTray) {
        const coords = toCoords(e.clientX, e.clientY, true)
        if (coords) setPosition(drag.behaviorId, coords)
      }
    }
    const onUp = (e: PointerEvent) => {
      if (drag.fromTray) {
        const coords = toCoords(e.clientX, e.clientY, false)
        if (coords) setPosition(drag.behaviorId, coords)
      } else if (!drag.moved) {
        toggleGolden(drag.behaviorId)
      }
      setDrag(null)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag?.behaviorId, drag?.fromTray, drag?.moved])

  const recipeFor = (behaviorId: string) => {
    const golden = state.goldenBehaviors.find((g) => g.behaviorId === behaviorId)
    if (!golden) return undefined
    return state.recipes.find((r) => r.goldenBehaviorId === golden.id && r.active)
  }

  const toggleGolden = (behaviorId: string) => {
    setState((s) => {
      const existing = s.goldenBehaviors.find((g) => g.behaviorId === behaviorId)
      if (existing) {
        const hasRecipe = s.recipes.some((r) => r.goldenBehaviorId === existing.id && r.active)
        if (hasRecipe) return s // guarded: manage it from Daily Practice instead
        return { ...s, goldenBehaviors: s.goldenBehaviors.filter((g) => g.behaviorId !== behaviorId) }
      }
      // Cap of 3 applies to new picks only — behaviors that already became
      // recipes don't count, so users can come back and add habits later.
      const pendingCount = s.goldenBehaviors.filter(
        (g) => !s.recipes.some((r) => r.goldenBehaviorId === g.id && r.active),
      ).length
      if (pendingCount >= 3) return s
      return {
        ...s,
        goldenBehaviors: [
          ...s.goldenBehaviors,
          { id: uid(), behaviorId, aspirationId: s.aspiration!.id },
        ],
      }
    })
  }

  const label = (b: CandidateBehavior) => (b.text.length > 24 ? b.text.slice(0, 23) + '…' : b.text)

  const draggedBehavior = drag ? state.candidateBehaviors.find((b) => b.id === drag.behaviorId) : null

  return (
    <section className="stage-card">
      <div className="stage-kicker">Stage 3</div>
      <h2>Focus Mapping</h2>
      {state.aspiration && (
        <div className="aspiration-banner">
          Aspiration: <strong>{state.aspiration.text}</strong>
        </div>
      )}
      <p className="stage-lead">
        Drag each behavior onto the map. <strong>Right</strong> = easy <em>for you, right
        now</em>, given your actual time, skills and resources — not how hard it is in
        general. <strong>Up</strong> = how much it would actually move you toward your
        aspiration. Behaviors landing in the golden top-right corner are your best bets.
      </p>

      <div className="map-layout">
        {unplaced.length > 0 && (
          <div>
            <div className="tray-label">
              To place ({unplaced.length} left) — drag onto the map:
            </div>
            <div className="tray">
              {unplaced.map((b) => (
                <div key={b.id} className="tray-chip" onPointerDown={startDrag(b.id, true)}>
                  {b.text}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="map-svg-wrap">
          <svg ref={svgRef} className="map-svg" viewBox={`0 0 ${VB_W} ${VB_H}`} role="img"
            aria-label="Impact versus feasibility map">
            {/* plot background */}
            <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} fill="#fffdfa" stroke="#e7e0d6" rx="8" />
            {/* golden zone: top-right quadrant */}
            <rect
              x={PLOT.x + PLOT.w / 2}
              y={PLOT.y}
              width={PLOT.w / 2}
              height={PLOT.h / 2}
              fill="#fdf6dc"
              stroke="#f5c518"
              strokeDasharray="6 4"
              rx="8"
            />
            <text x={PLOT.x + PLOT.w * 0.75} y={PLOT.y + 26} textAnchor="middle" fontSize="13" fill="#b8930f" fontWeight="700">
              ★ Golden Behaviors
            </text>
            {/* quadrant guides */}
            <line x1={PLOT.x + PLOT.w / 2} y1={PLOT.y} x2={PLOT.x + PLOT.w / 2} y2={PLOT.y + PLOT.h} stroke="#e7e0d6" />
            <line x1={PLOT.x} y1={PLOT.y + PLOT.h / 2} x2={PLOT.x + PLOT.w} y2={PLOT.y + PLOT.h / 2} stroke="#e7e0d6" />
            {/* axis labels */}
            <text x={PLOT.x + PLOT.w / 2} y={VB_H - 8} textAnchor="middle" fontSize="13" fill="#6b645c" fontWeight="600">
              Feasibility — how easy for YOU, right now →
            </text>
            <text
              x={16} y={PLOT.y + PLOT.h / 2} textAnchor="middle" fontSize="13" fill="#6b645c" fontWeight="600"
              transform={`rotate(-90 16 ${PLOT.y + PLOT.h / 2})`}
            >
              Impact — moves you toward your aspiration →
            </text>
            <text x={PLOT.x + 6} y={PLOT.y + PLOT.h + 16} fontSize="11" fill="#a49c92">low</text>
            <text x={PLOT.x + PLOT.w - 26} y={PLOT.y + PLOT.h + 16} fontSize="11" fill="#a49c92">high</text>

            {/* placed dots */}
            {placed.map((b) => {
              const p = posOf(b.id)!
              const cx = PLOT.x + (p.feasibility / 100) * PLOT.w
              const cy = PLOT.y + (1 - p.impact / 100) * PLOT.h
              const selected = selectedIds.includes(b.id)
              const golden = inGoldenZone(p)
              return (
                <g
                  key={b.id}
                  className={'map-dot' + (drag?.behaviorId === b.id ? ' dragging' : '')}
                  onPointerDown={startDrag(b.id, false)}
                >
                  <circle
                    cx={cx} cy={cy} r={selected ? 10 : 8}
                    fill={selected ? '#f5c518' : golden ? '#f0d060' : '#e07a3f'}
                    stroke={selected ? '#2d2a26' : '#fff'}
                    strokeWidth={selected ? 2.5 : 1.5}
                  />
                  {selected && (
                    <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" pointerEvents="none">★</text>
                  )}
                  <text
                    x={cx} y={cy - 14} textAnchor="middle" fontSize="11" fill="#2d2a26" pointerEvents="none"
                    style={{ paintOrder: 'stroke', stroke: '#fffdfa', strokeWidth: 3 }}
                  >
                    {label(b)}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {placed.length > 0 && (
          <div>
            <div className="tray-label">
              Pick 1–3 Golden Behaviors to carry forward ({pendingSelectedCount}/3 new picks — tap a dot or the list):
            </div>
            <div className="golden-picker">
              {[...placed]
                .sort((a, b) => Number(inGoldenZone(posOf(b.id)!)) - Number(inGoldenZone(posOf(a.id)!)))
                .map((b) => {
                  const p = posOf(b.id)!
                  const selected = selectedIds.includes(b.id)
                  const zone = inGoldenZone(p)
                  const lockedByRecipe = selected && !!recipeFor(b.id)
                  return (
                    <button
                      key={b.id}
                      className={'golden-option' + (selected ? ' selected' : '') + (zone ? ' in-zone' : '')}
                      onClick={() => toggleGolden(b.id)}
                      disabled={(!selected && pendingSelectedCount >= 3) || lockedByRecipe}
                      title={lockedByRecipe ? 'This one already has a recipe — manage it in Daily Practice' : undefined}
                    >
                      <span className="star">★</span>
                      <span>{b.text}</span>
                      <span className="coords">
                        impact {p.impact} · feasibility {p.feasibility}
                        {lockedByRecipe ? ' · has recipe' : ''}
                      </span>
                    </button>
                  )
                })}
            </div>
          </div>
        )}
      </div>

      {allPlaced && inZone.length === 0 && placed.length > 0 && (
        <div className="hint">
          Nothing scored high on both axes — consider whether your Behavior Swarm needs
          more options, or whether you're underestimating feasibility. You can still
          select the closest candidates and continue.
        </div>
      )}
      {!allPlaced && (
        <p className="note" style={{ marginTop: 14 }}>
          {unplaced.length} behavior{unplaced.length === 1 ? '' : 's'} not placed yet — mapping
          them all gives you a truer picture, but you can continue once you've starred at least one.
        </p>
      )}

      <div className="actions">
        <button className="btn secondary" onClick={() => goTo!(2)}>
          ← Back to Swarm
        </button>
        <button className="btn" onClick={() => advance(4)} disabled={selectedIds.length === 0}>
          Continue → Build Recipes
        </button>
      </div>

      {drag?.fromTray && draggedBehavior && (
        <div className="drag-ghost" style={{ left: drag.clientX, top: drag.clientY }}>
          {draggedBehavior.text}
        </div>
      )}
    </section>
  )
}
