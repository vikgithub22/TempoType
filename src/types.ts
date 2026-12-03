export type ModeType = 'time' | 'words'

export type TimeValue = 15 | 30 | 60
export type WordsValue = 10 | 25 | 50

export type Mode =
  | { type: 'time'; value: TimeValue }
  | { type: 'words'; value: WordsValue }

export type TestState = 'idle' | 'running' | 'finished'

export type Stats = {
  wpm: number
  rawWpm: number
  accuracy: number
  correctChars: number
  typedChars: number
  mistakesLeft: number
  timeTakenMs: number
  totalKeystrokes: number
  correctKeystrokes: number
}

export type EngineState = {
  mode: Mode
  status: TestState
  words: string[]
  target: string
  typed: string
  totalKeystrokes: number
  correctKeystrokes: number
  startedAt: number | null
  finishedAt: number | null
  tabArmed: boolean
}

export type EngineAction =
  | { type: 'CHAR'; char: string; at: number }
  | { type: 'BACKSPACE' }
  | { type: 'BACKSPACE_WORD' }
  | { type: 'TAB' }
  | { type: 'CLEAR_TAB' }
  | { type: 'APPEND_WORDS'; words: string[] }
  | { type: 'FINISH'; at: number }
  | { type: 'RESET'; state: EngineState }
