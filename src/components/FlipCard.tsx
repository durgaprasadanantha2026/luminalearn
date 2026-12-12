import { useState } from 'react'

export function FlipCard({ front, back }: { front: string; back: string }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      style={{ perspective: '1000px' }}
      className="min-h-[120px] w-full rounded-[var(--radius-md)] border border-line bg-transparent p-0 text-left"
      aria-pressed={flipped}
    >
      <span
        className="relative block min-h-[120px] w-full transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        <span className="absolute inset-0 flex flex-col justify-between rounded-[var(--radius-md)] border border-line bg-cream p-4 [backface-visibility:hidden]">
          <p className="font-display text-lg">{front}</p>
          <p className="mt-2 text-xs text-muted">Click to reveal</p>
        </span>
        <span className="absolute inset-0 flex flex-col justify-between rounded-[var(--radius-md)] border border-line bg-sand p-4 [transform:rotateY(180deg)] [backface-visibility:hidden]">
          <p className="font-display text-lg">{back}</p>
          <p className="mt-2 text-xs text-muted">Click to flip back</p>
        </span>
      </span>
    </button>
  )
}