import { useEffect, useRef, useState } from 'react'

export function useTimer(
  active: boolean,
  startedAt: number | null,
  durationMs: number | null,
  onExpire: () => void,
): number {
  const [now, setNow] = useState(() => Date.now())
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire
  const expiredRef = useRef(false)

  useEffect(() => {
    expiredRef.current = false
  }, [startedAt, durationMs])

  useEffect(() => {
    if (!active || startedAt == null) return

    const tick = () => {
      const t = Date.now()
      setNow(t)
      if (durationMs != null && !expiredRef.current && t - startedAt >= durationMs) {
        expiredRef.current = true
        onExpireRef.current()
      }
    }

    tick()
    const id = window.setInterval(tick, 100)
    return () => window.clearInterval(id)
  }, [active, startedAt, durationMs])

  if (!active || startedAt == null) return 0
  return Math.max(0, now - startedAt)
}
