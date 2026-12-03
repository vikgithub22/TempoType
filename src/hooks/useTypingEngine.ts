import { useCallback, useEffect, useReducer, useRef } from 'react'
import { generateWords, initialWordCount } from '../data/words'
import type { EngineAction, EngineState, Mode, Stats } from '../types'
import { calculateStats } from '../utils/stats'

export const DEFAULT_MODE: Mode = { type: 'time', value: 30 }

export function createInitialState(mode: Mode): EngineState {
  const words = generateWords(initialWordCount(mode))
  return {
    mode,
    status: 'idle',
    words,
    target: words.join(' '),
    typed: '',
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    startedAt: null,
    finishedAt: null,
    tabArmed: false,
  }
}

export function engineReducer(state: EngineState, action: EngineAction): EngineState {
  switch (action.type) {
    case 'RESET':
      return action.state

    case 'TAB':
      return { ...state, tabArmed: true }

    case 'CLEAR_TAB':
      return state.tabArmed ? { ...state, tabArmed: false } : state

    case 'APPEND_WORDS': {
      if (action.words.length === 0) return state
      const words = state.words.concat(action.words)
      return { ...state, words, target: words.join(' ') }
    }

    case 'FINISH':
      if (state.status === 'finished') return state
      return { ...state, status: 'finished', finishedAt: action.at, tabArmed: false }

    case 'BACKSPACE': {
      if (state.status === 'finished' || state.typed.length === 0) {
        return state.tabArmed ? { ...state, tabArmed: false } : state
      }
      return {
        ...state,
        typed: state.typed.slice(0, -1),
        tabArmed: false,
      }
    }

    case 'BACKSPACE_WORD': {
      if (state.status === 'finished' || state.typed.length === 0) {
        return state.tabArmed ? { ...state, tabArmed: false } : state
      }
      const trimmed = state.typed.replace(/\s+$/, '')
      const lastSpace = trimmed.lastIndexOf(' ')
      return {
        ...state,
        typed: lastSpace === -1 ? '' : trimmed.slice(0, lastSpace + 1),
        tabArmed: false,
      }
    }

    case 'CHAR': {
      if (state.status === 'finished') return state
      if (state.typed.length >= state.target.length) {
        return state.tabArmed ? { ...state, tabArmed: false } : state
      }

      const expected = state.target[state.typed.length]
      const typed = state.typed + action.char
      const startedAt = state.startedAt ?? action.at
      const next: EngineState = {
        ...state,
        typed,
        totalKeystrokes: state.totalKeystrokes + 1,
        correctKeystrokes:
          state.correctKeystrokes + (action.char === expected ? 1 : 0),
        status: 'running',
        startedAt,
        tabArmed: false,
      }

      if (state.mode.type === 'words' && typed.length >= state.target.length) {
        return { ...next, status: 'finished', finishedAt: action.at }
      }

      return next
    }

    default:
      return state
  }
}

function isTypingKey(key: string): boolean {
  return key.length === 1
}

export function useTypingEngine() {
  const [state, dispatch] = useReducer(engineReducer, DEFAULT_MODE, createInitialState)
  const stateRef = useRef(state)
  stateRef.current = state

  const restart = useCallback((mode: Mode = stateRef.current.mode) => {
    dispatch({ type: 'RESET', state: createInitialState(mode) })
  }, [])

  const setMode = useCallback(
    (mode: Mode) => {
      restart(mode)
    },
    [restart],
  )

  const finish = useCallback(() => {
    dispatch({ type: 'FINISH', at: Date.now() })
  }, [])

  useEffect(() => {
    if (state.status !== 'running' || state.mode.type !== 'time') return
    const remaining = state.target.length - state.typed.length
    if (remaining >= 40) return
    const extra = generateWords(50, state.words[state.words.length - 1])
    dispatch({ type: 'APPEND_WORDS', words: extra })
  }, [state.status, state.mode.type, state.target.length, state.typed.length, state.words])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Backspace') {
        event.preventDefault()
        dispatch({
          type:
            event.ctrlKey || event.metaKey || event.altKey
              ? 'BACKSPACE_WORD'
              : 'BACKSPACE',
        })
        return
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return

      const current = stateRef.current

      if (event.key === 'Tab') {
        event.preventDefault()
        dispatch({ type: 'TAB' })
        return
      }

      if (event.key === 'Enter') {
        if (current.tabArmed || current.status === 'finished') {
          event.preventDefault()
          restart(current.mode)
        }
        return
      }

      if (!isTypingKey(event.key)) {
        if (current.tabArmed) dispatch({ type: 'CLEAR_TAB' })
        return
      }

      if (current.status === 'finished') return

      event.preventDefault()
      dispatch({ type: 'CHAR', char: event.key, at: Date.now() })
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [restart])

  const stats: Stats | null =
    state.status === 'finished' && state.startedAt != null && state.finishedAt != null
      ? calculateStats({
          typed: state.typed,
          target: state.target,
          durationMs: state.finishedAt - state.startedAt,
          totalKeystrokes: state.totalKeystrokes,
          correctKeystrokes: state.correctKeystrokes,
        })
      : null

  return {
    state,
    stats,
    restart,
    setMode,
    finish,
  }
}
