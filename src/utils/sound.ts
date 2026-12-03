export type SoundProfile = 'off' | 'clicky' | 'thocky'

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * durationSec)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * decay))
  }
  return buffer
}

export function playKeySound(profile: SoundProfile): void {
  if (profile === 'off') return
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const jitter = 0.95 + Math.random() * 0.1

  if (profile === 'clicky') {
    // Frost Click: crisp click-bar snap + clear housing bottom-out
    const snap = ctx.createBufferSource()
    snap.buffer = createNoiseBuffer(ctx, 0.016, 0.22)

    const snapFilter = ctx.createBiquadFilter()
    snapFilter.type = 'bandpass'
    snapFilter.frequency.setValueAtTime(3600 * jitter, now)
    snapFilter.Q.setValueAtTime(2.2, now)

    const snapGain = ctx.createGain()
    snapGain.gain.setValueAtTime(0.75, now)
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.016)

    snap.connect(snapFilter)
    snapFilter.connect(snapGain)
    snapGain.connect(ctx.destination)
    snap.start(now)
    snap.stop(now + 0.016)

    const body = ctx.createOscillator()
    body.type = 'triangle'
    body.frequency.setValueAtTime(340 * jitter, now)
    body.frequency.exponentialRampToValueAtTime(115 * jitter, now + 0.024)

    const bodyGain = ctx.createGain()
    bodyGain.gain.setValueAtTime(0.45, now)
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.026)

    body.connect(bodyGain)
    bodyGain.connect(ctx.destination)
    body.start(now)
    body.stop(now + 0.028)
    return
  }

  // Ruby Thock: deep, punchy PBT/gasket thock + warm stem impact
  const body = ctx.createOscillator()
  body.type = 'sine'
  body.frequency.setValueAtTime(215 * jitter, now)
  body.frequency.exponentialRampToValueAtTime(64 * jitter, now + 0.05)

  const bodyGain = ctx.createGain()
  bodyGain.gain.setValueAtTime(0.85, now)
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055)

  body.connect(bodyGain)
  bodyGain.connect(ctx.destination)
  body.start(now)
  body.stop(now + 0.058)

  const impact = ctx.createBufferSource()
  impact.buffer = createNoiseBuffer(ctx, 0.022, 0.28)

  const impactFilter = ctx.createBiquadFilter()
  impactFilter.type = 'lowpass'
  impactFilter.frequency.setValueAtTime(950 * jitter, now)
  impactFilter.Q.setValueAtTime(1.4, now)

  const impactGain = ctx.createGain()
  impactGain.gain.setValueAtTime(0.55, now)
  impactGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022)

  impact.connect(impactFilter)
  impactFilter.connect(impactGain)
  impactGain.connect(ctx.destination)
  impact.start(now)
  impact.stop(now + 0.022)
}
