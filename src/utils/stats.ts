import type { Stats } from '../types'

export function calculateStats(input: {
  typed: string
  target: string
  durationMs: number
  totalKeystrokes: number
  correctKeystrokes: number
}): Stats {
  const { typed, target, totalKeystrokes, correctKeystrokes } = input
  const durationMs = Math.max(input.durationMs, 1)
  const minutes = durationMs / 60_000

  let correctChars = 0
  const limit = Math.min(typed.length, target.length)
  for (let i = 0; i < limit; i++) {
    if (typed[i] === target[i]) correctChars += 1
  }

  const typedChars = typed.length
  const wpm = correctChars / 5 / minutes
  const rawWpm = typedChars / 5 / minutes
  const accuracy =
    totalKeystrokes === 0 ? 0 : (correctKeystrokes / totalKeystrokes) * 100

  return {
    wpm,
    rawWpm,
    accuracy,
    correctChars,
    typedChars,
    mistakesLeft: typedChars - correctChars,
    timeTakenMs: durationMs,
    totalKeystrokes,
    correctKeystrokes,
  }
}

export function countCompletedWords(typed: string, words: string[]): number {
  if (!typed) return 0

  let index = 0
  let completed = 0

  for (let i = 0; i < words.length; i++) {
    const piece = words[i]! + (i < words.length - 1 ? ' ' : '')
    if (typed.length >= index + piece.length) {
      completed += 1
      index += piece.length
    } else {
      break
    }
  }

  return completed
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, ms / 1000)
  if (totalSeconds < 60) {
    return `${totalSeconds.toFixed(1)}s`
  }
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds - minutes * 60
  return `${minutes}m ${seconds.toFixed(1)}s`
}
