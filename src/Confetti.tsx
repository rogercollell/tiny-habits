import { useEffect, useState } from 'react'

const COLORS = ['#e07a3f', '#f5c518', '#4a8f5c', '#5b8dd6', '#c95d9e']

interface Piece {
  id: number
  x: number
  y: number
  dx: number
  dy: number
  rot: number
  color: string
}

let nextId = 0

export function useConfetti() {
  const [pieces, setPieces] = useState<Piece[]>([])

  const burst = (clientX: number, clientY: number) => {
    const fresh: Piece[] = Array.from({ length: 18 }, () => ({
      id: nextId++,
      x: clientX,
      y: clientY,
      dx: (Math.random() - 0.5) * 220,
      dy: -40 - Math.random() * 140 + Math.random() * 220,
      rot: (Math.random() - 0.5) * 540,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))
    setPieces((p) => [...p, ...fresh])
  }

  useEffect(() => {
    if (pieces.length === 0) return
    const t = setTimeout(() => setPieces([]), 1000)
    return () => clearTimeout(t)
  }, [pieces.length])

  const confetti = (
    <>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={
            {
              left: p.x,
              top: p.y,
              background: p.color,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rot}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  )

  return { burst, confetti }
}
