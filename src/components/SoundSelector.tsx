import type { SoundProfile } from '../utils/sound'

type SoundSelectorProps = {
  value: SoundProfile
  onChange: (value: SoundProfile) => void
}

const OPTIONS: { id: SoundProfile; label: string }[] = [
  { id: 'off', label: 'off' },
  { id: 'clicky', label: 'frost click' },
  { id: 'thocky', label: 'ruby thock' },
]

export function SoundSelector({ value, onChange }: SoundSelectorProps) {
  return (
    <div
      className="flex items-center gap-1 rounded-lg bg-[var(--surface)] px-2 py-1 text-xs"
      role="group"
      aria-label="Keyboard sound"
    >
      {OPTIONS.map((opt) => {
        const active = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={`cursor-pointer rounded px-2 py-0.5 transition-colors ${
              active
                ? 'text-[var(--accent)]'
                : 'text-[var(--untyped)] hover:text-[var(--typed)]'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
