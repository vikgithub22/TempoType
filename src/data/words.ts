export const WORDS: readonly string[] = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
  'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
  'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
  'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
  'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
  'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other',
  'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way',
  'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
  'is', 'are', 'was', 'were', 'been', 'has', 'had', 'did', 'doing', 'may',
  'should', 'still', 'need', 'feel', 'become', 'leave', 'put', 'mean', 'keep', 'let',
  'begin', 'seem', 'help', 'show', 'hear', 'play', 'run', 'move', 'live', 'believe',
  'hold', 'bring', 'happen', 'write', 'provide', 'sit', 'stand', 'lose', 'pay', 'meet',
  'include', 'continue', 'set', 'learn', 'change', 'lead', 'understand', 'watch', 'follow', 'stop',
  'create', 'speak', 'read', 'spend', 'grow', 'open', 'walk', 'win', 'offer', 'remember',
  'love', 'consider', 'appear', 'buy', 'wait', 'serve', 'die', 'send', 'build', 'stay',
  'fall', 'cut', 'reach', 'kill', 'raise', 'pass', 'sell', 'decide', 'return', 'explain',
  'hope', 'develop', 'carry', 'break', 'receive', 'agree', 'support', 'hit', 'produce', 'eat',
  'cover', 'catch', 'draw', 'choose', 'cause', 'point', 'listen', 'realize', 'place', 'close',
] as const

export function generateWords(count: number, previous?: string): string[] {
  const result: string[] = []
  let last = previous
  const len = WORDS.length

  for (let i = 0; i < count; i++) {
    let word = WORDS[Math.floor(Math.random() * len)]!
    let guard = 0
    while (word === last && guard < 8) {
      word = WORDS[Math.floor(Math.random() * len)]!
      guard += 1
    }
    result.push(word)
    last = word
  }

  return result
}

export function initialWordCount(mode: { type: 'time' | 'words'; value: number }): number {
  return mode.type === 'words' ? mode.value : 80
}
