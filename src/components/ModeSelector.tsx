import type { Mode, TimeValue, WordsValue } from '../types'

const TIME_OPTIONS: TimeValue[] = [15, 30, 60]
const WORD_OPTIONS: WordsValue[] = [10, 25, 50]

type ModeSelectorProps = {
  mode: Mode
  onChange: (mode: Mode) => void
  dimmed: boolean
}

function chipClass(active: boolean): string {
  return [
    'rounded-full px-3 py-1 text-sm font-semibold tracking-wide transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
    active
      ? 'bg-[var(--accent)] text-[var(--bg)]'
      : 'text-[var(--untyped)] hover:text-[var(--typed)]',
  ].join(' ')
}

export function ModeSelector({ mode, onChange, dimmed }: ModeSelectorProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-3 transition-opacity ${
        dimmed ? 'pointer-events-none opacity-[0.12]' : 'opacity-100'
      }`}
    >
      <div
        className="flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--typed)_8%,transparent)] p-1"
        role="group"
        aria-label="Test type"
      >
        <button
          type="button"
          className={chipClass(mode.type === 'time')}
          aria-pressed={mode.type === 'time'}
          onClick={() => {
            if (mode.type !== 'time') onChange({ type: 'time', value: 30 })
          }}
        >
          time
        </button>
        <button
          type="button"
          className={chipClass(mode.type === 'words')}
          aria-pressed={mode.type === 'words'}
          onClick={() => {
            if (mode.type !== 'words') onChange({ type: 'words', value: 25 })
          }}
        >
          words
        </button>
      </div>

      <div
        className="flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--typed)_8%,transparent)] p-1"
        role="group"
        aria-label="Test length"
      >
        {mode.type === 'time'
          ? TIME_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                className={chipClass(mode.value === value)}
                aria-pressed={mode.value === value}
                onClick={() => {
                  if (mode.type !== 'time' || mode.value !== value) {
                    onChange({ type: 'time', value })
                  }
                }}
              >
                {value}
              </button>
            ))
          : WORD_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                className={chipClass(mode.value === value)}
                aria-pressed={mode.value === value}
                onClick={() => {
                  if (mode.type !== 'words' || mode.value !== value) {
                    onChange({ type: 'words', value })
                  }
                }}
              >
                {value}
              </button>
            ))}
      </div>
    </div>
  )
}
