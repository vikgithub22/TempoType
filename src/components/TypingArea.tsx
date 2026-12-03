import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

type CharKind = 'untyped' | 'correct' | 'incorrect'

type WordProps = {
  word: string
  typedSegment: string
  spaceKind: CharKind | 'none'
  startIndex: number
}

function kindFor(expected: string, typedChar: string | undefined): CharKind {
  if (typedChar === undefined) return 'untyped'
  return typedChar === expected ? 'correct' : 'incorrect'
}

function charClassName(kind: CharKind, isSpace: boolean): string {
  if (kind === 'untyped') return 'text-[var(--untyped)]'
  if (kind === 'correct') return 'text-[var(--typed)]'
  return isSpace
    ? 'text-[var(--error)] bg-[color-mix(in_srgb,var(--error)_28%,transparent)]'
    : 'text-[var(--error)]'
}

const Word = memo(function Word({ word, typedSegment, spaceKind, startIndex }: WordProps) {
  return (
    <span className="inline-block whitespace-pre">
      {Array.from(word).map((char, i) => {
        const kind = kindFor(char, typedSegment[i])
        return (
          <span
            key={i}
            data-i={startIndex + i}
            className={charClassName(kind, false)}
          >
            {char}
          </span>
        )
      })}
      {spaceKind !== 'none' ? (
        <span
          data-i={startIndex + word.length}
          className={charClassName(spaceKind, true)}
        >
          {' '}
        </span>
      ) : null}
    </span>
  )
})

type TypingAreaProps = {
  words: string[]
  typed: string
  active: boolean
}

export function TypingArea({ words, typed, active }: TypingAreaProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const [caret, setCaret] = useState({ x: 0, y: 0 })
  const [scrollY, setScrollY] = useState(0)
  const [idle, setIdle] = useState(true)
  const caretIndex = typed.length

  const wordViews = useMemo(() => {
    let offset = 0
    return words.map((word, index) => {
      const startIndex = offset
      const typedSegment = typed.slice(offset, offset + word.length)
      const hasSpace = index < words.length - 1
      const spaceTyped = typed[offset + word.length]
      const spaceKind: WordProps['spaceKind'] = hasSpace
        ? kindFor(' ', spaceTyped)
        : 'none'
      offset += word.length + (hasSpace ? 1 : 0)
      return { word, typedSegment, spaceKind, startIndex, key: startIndex }
    })
  }, [words, typed])

  useEffect(() => {
    setIdle(false)
    const id = window.setTimeout(() => setIdle(true), 700)
    return () => window.clearTimeout(id)
  }, [typed])

  useEffect(() => {
    if (typed.length === 0) setScrollY(0)
  }, [typed.length])

  useLayoutEffect(() => {
    const root = textRef.current
    if (!root) return

    const current =
      (root.querySelector(`[data-i="${caretIndex}"]`) as HTMLElement | null) ??
      (root.querySelector(`[data-i="${caretIndex - 1}"]`) as HTMLElement | null)

    if (!current) {
      setCaret({ x: 0, y: 0 })
      return
    }

    const atEnd = !root.querySelector(`[data-i="${caretIndex}"]`)
    const x = atEnd ? current.offsetLeft + current.offsetWidth : current.offsetLeft
    const y = current.offsetTop
    setCaret({ x, y })

    const lineHeight = current.offsetHeight
    if (lineHeight <= 0) return

    const visibleY = y - scrollY
    if (visibleY >= lineHeight * 2) {
      const next = Math.max(0, y - lineHeight)
      if (next !== scrollY) setScrollY(next)
    } else if (visibleY < 0) {
      const next = Math.max(0, y)
      if (next !== scrollY) setScrollY(next)
    }
  }, [caretIndex, words, typed, scrollY])

  return (
    <div
      ref={viewportRef}
      className="relative w-full overflow-hidden select-none text-[1.25rem] leading-[1.8] sm:text-[1.75rem]"
      style={{ height: 'calc(3em * 1.8)' }}
      aria-label="Typing prompt"
    >
      <div
        ref={textRef}
        className="relative"
        style={{ transform: `translateY(-${scrollY}px)` }}
      >
        <span
          className={`pointer-events-none absolute top-0 left-0 z-10 h-[1.15em] w-[0.12em] rounded-sm bg-[var(--accent)] ${
            idle && active ? 'caret-blink' : ''
          }`}
          style={{ transform: `translate(${caret.x}px, ${caret.y}px)` }}
          aria-hidden
        />
        <div className="flex flex-wrap gap-y-0">
          {wordViews.map((word) => (
            <Word
              key={word.key}
              word={word.word}
              typedSegment={word.typedSegment}
              spaceKind={word.spaceKind}
              startIndex={word.startIndex}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
