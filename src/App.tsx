import { useEffect, useRef, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { Counter } from './components/Counter'
import { ModeSelector } from './components/ModeSelector'
import { Results } from './components/Results'
import { SoundSelector } from './components/SoundSelector'
import { ThemeToggle } from './components/ThemeToggle'
import { TypingArea } from './components/TypingArea'
import { usePersonalBest } from './hooks/usePersonalBest'
import { useTheme } from './hooks/useTheme'
import { useTimer } from './hooks/useTimer'
import { useTypingEngine } from './hooks/useTypingEngine'
import { playKeySound, type SoundProfile } from './utils/sound'
import { countCompletedWords } from './utils/stats'

function App() {
  const { state, stats, restart, setMode, finish } = useTypingEngine()
  const { theme, toggle } = useTheme()
  const [sound, setSound] = useState<SoundProfile>('off')
  const prevTypedRef = useRef(state.typed)

  useEffect(() => {
    if (prevTypedRef.current !== state.typed) {
      prevTypedRef.current = state.typed
      playKeySound(sound)
    }
  }, [state.typed, sound])
  const elapsedMs = useTimer(
    state.status === 'running',
    state.startedAt,
    state.mode.type === 'time' ? state.mode.value * 1000 : null,
    finish,
  )
  const { best, isNew } = usePersonalBest(
    state.mode,
    stats?.wpm ?? null,
    state.status === 'finished',
  )

  const dimmed = state.status === 'running'
  const completedWords = countCompletedWords(state.typed, state.words)
  const totalWords = state.mode.type === 'words' ? state.mode.value : state.words.length

  return (
    <>
      <div className="flex min-h-dvh flex-col bg-[var(--bg)] font-mono text-[var(--typed)]">
        <header
          className={`relative mx-auto flex w-full max-w-[980px] items-center justify-between px-6 pt-10 pb-6 transition-opacity ${
            dimmed ? 'pointer-events-none opacity-[0.12]' : 'opacity-100'
          }`}
        >
          <div>
            <p className="text-xs tracking-[0.35em] text-[var(--untyped)] uppercase">
              typing test
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--accent)]">
              tempo
            </h1>
          </div>
          <div className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 sm:block">
            <ModeSelector mode={state.mode} onChange={setMode} dimmed={false} />
          </div>
          <div className="flex items-center gap-3">
            <SoundSelector value={sound} onChange={setSound} />
            <ThemeToggle theme={theme} onToggle={toggle} />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[980px] flex-1 flex-col px-6 pt-4 pb-16">
          <div className="sm:hidden">
            <ModeSelector mode={state.mode} onChange={setMode} dimmed={dimmed} />
          </div>

          {state.status === 'finished' && stats ? (
            <div className="mt-16">
              <Results
                stats={stats}
                mode={state.mode}
                best={best}
                isNewBest={isNew}
                onRetry={() => restart()}
              />
            </div>
          ) : (
            <div className="mt-16">
              <Counter
                mode={state.mode}
                elapsedMs={state.status === 'idle' ? 0 : elapsedMs}
                completedWords={completedWords}
                totalWords={totalWords}
                running={state.status === 'running'}
              />
              <TypingArea
                words={state.words}
                typed={state.typed}
                active={state.status !== 'running'}
              />
              <p className="mt-10 text-center text-xs tracking-wide text-[var(--untyped)]">
                tab + enter to restart
              </p>
            </div>
          )}
        </main>
      </div>
      <Analytics />
    </>
  )
}

export default App
