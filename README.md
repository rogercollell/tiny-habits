# Tiny Habits

A guided webapp that walks you through BJ Fogg's full Tiny Habits methodology —
from a vague aspiration down to concrete, ritualized daily habit recipes.

## Run it

```bash
npm install
npm run dev      # http://localhost:5183
npm run build    # production build in dist/
```

## The flow

1. **Aspiration** — capture a broad outcome ("be healthier"). If it looks like a
   concrete behavior, the app gently nudges you to zoom out.
2. **Behavior Swarm** — brainstorm 15–20 candidate behaviors (habits *and*
   one-off actions), with optional category prompt chips. Soft nudge, never a
   hard block.
3. **Focus Mapping** — drag each behavior onto an impact × feasibility map.
   Feasibility is explicitly *"how easy for YOU, right now"* — never benchmarked.
   Star 1–3 Golden Behaviors from the highlighted top-right zone.
4. **Recipe Builder** — for each Golden Behavior: shrink it to under 30 seconds,
   anchor it to an existing routine, and choose a celebration (given equal
   visual weight — celebration is what wires the habit in). Recipes render live
   as *"After I [anchor], I will [tiny behavior]."*
5. **Daily Practice** — one-tap "Did it!" logging with confetti, per-recipe
   streaks, and an *iterate* option ("change the anchor, don't try harder").
   No auto-escalation ever: after 7+ completions a passive note says the habit
   *might* be ready to grow — up to you.

Stages 1–4 are a linear wizard; Daily Practice is freely revisitable, and you
can return to the Focus Map anytime to star new behaviors and add recipes
without restarting your aspiration.

## Tech

- React 18 + TypeScript + Vite
- All state persisted to `localStorage` (`tiny-habits-state-v1`) — leave and
  resume anytime; no backend, no accounts
- Focus map is a plain SVG with custom pointer-event dragging (no drag libs)
