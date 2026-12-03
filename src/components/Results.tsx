import type { Mode, Stats } from '../types'
import { formatDuration } from '../utils/stats'

type ResultsProps = {
  stats: Stats
  mode: Mode
  best: number | null
  isNewBest: boolean
  onRetry: () => void
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[7rem]">
      <div className="text-xs tracking-[0.2em] text-[var(--untyped)] uppercase">
        {label}
      </div>
      <div className="mt-1 text-lg text-[var(--typed)]">{value}</div>
    </div>
  )
}

export function Results({ stats, mode, best, isNewBest, onRetry }: ResultsProps) {
  const wpm = Math.round(stats.wpm)
  const raw = Math.round(stats.rawWpm)
  const accuracy = Math.round(stats.accuracy)
  const modeLabel = `${mode.type} ${mode.value}${mode.type === 'time' ? 's' : ''}`

  return (
    <section className="w-full" aria-label="Test results">
      <div className="flex flex-wrap items-end gap-10">
        <div>
          <div className="text-sm tracking-[0.25em] text-[var(--untyped)] uppercase">
            wpm
          </div>
          <div className="text-6xl font-semibold text-[var(--accent)] sm:text-8xl">
            {wpm}
          </div>
        </div>
        <div>
          <div className="text-sm tracking-[0.25em] text-[var(--untyped)] uppercase">
            acc
          </div>
          <div className="text-6xl font-semibold text-[var(--accent)] sm:text-8xl">
            {accuracy}%
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
        <Stat label="raw" value={String(raw)} />
        <Stat label="mistakes left" value={String(stats.mistakesLeft)} />
        <Stat label="time" value={formatDuration(stats.timeTakenMs)} />
        <Stat label="mode" value={modeLabel} />
      </div>

      <p className="mt-8 text-sm text-[var(--untyped)]">
        {isNewBest ? (
          <span className="font-semibold text-[var(--accent)]">New personal best</span>
        ) : best != null ? (
          <>personal best {best} wpm</>
        ) : (
          <>first run for this mode</>
        )}
      </p>

      <button
        type="button"
        className="mt-8 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        onClick={onRetry}
      >
        Try again
      </button>
      <p className="mt-3 text-xs text-[var(--untyped)]">or press Enter</p>
    </section>
  )
}
