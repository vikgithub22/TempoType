import type { Mode } from '../types'

type CounterProps = {
  mode: Mode
  elapsedMs: number
  completedWords: number
  totalWords: number
  running: boolean
}

export function Counter({
  mode,
  elapsedMs,
  completedWords,
  totalWords,
  running,
}: CounterProps) {
  const label =
    mode.type === 'time'
      ? String(
          Math.max(0, Math.ceil((mode.value * 1000 - elapsedMs) / 1000)),
        )
      : `${completedWords} / ${totalWords}`

  return (
    <div
      className={`mb-6 font-semibold text-[var(--accent)] ${
        running ? 'text-2xl' : 'text-xl'
      }`}
      aria-live="polite"
    >
      {label}
    </div>
  )
}
