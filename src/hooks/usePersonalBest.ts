import { useEffect, useState } from 'react'
import type { Mode } from '../types'

function storageKey(mode: Mode): string {
  return `tempo-best-${mode.type}${mode.value}`
}

function readBest(key: string): number | null {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return null
    const value = Number(raw)
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

function writeBest(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // Storage may be unavailable (private mode, quota, etc.)
  }
}

export function usePersonalBest(
  mode: Mode,
  wpm: number | null,
  shouldSave: boolean,
) {
  const key = storageKey(mode)
  const [best, setBest] = useState<number | null>(() => readBest(key))
  const [isNew, setIsNew] = useState(false)

  useEffect(() => {
    setBest(readBest(key))
    setIsNew(false)
  }, [key])

  useEffect(() => {
    if (!shouldSave || wpm == null) return

    const rounded = Math.round(wpm)
    const current = readBest(key)

    if (current == null || rounded > current) {
      writeBest(key, rounded)
      setBest(rounded)
      setIsNew(true)
    } else {
      setBest(current)
      setIsNew(false)
    }
  }, [shouldSave, wpm, key])

  return { best, isNew }
}
