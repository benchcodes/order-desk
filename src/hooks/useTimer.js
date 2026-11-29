import { useEffect, useState } from 'react'

const STORAGE_KEY = 'orderdesk.timer.v1'

const EMPTY_TIMER = {
  running: false,
  startedAt: null,
  accumulated: 0,
}

function readTimer() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_TIMER
    const parsed = JSON.parse(raw)
    return {
      running: Boolean(parsed.running),
      startedAt: parsed.startedAt ?? null,
      accumulated: Number(parsed.accumulated) || 0,
    }
  } catch {
    return EMPTY_TIMER
  }
}

export function useTimer() {
  const [timer, setTimer] = useState(readTimer)
  const [liveElapsed, setLiveElapsed] = useState(() => {
    if (timer.running && timer.startedAt) {
      return timer.accumulated + Math.max(0, Date.now() - timer.startedAt)
    }
    return timer.accumulated
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(timer))
    } catch {
      // The timer still runs in memory when storage is unavailable.
    }
  }, [timer])

  useEffect(() => {
    if (!timer.running || !timer.startedAt) return undefined

    const tick = () => {
      setLiveElapsed(timer.accumulated + Math.max(0, Date.now() - timer.startedAt))
    }

    tick()
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [timer])

  function start() {
    if (timer.running) return
    setLiveElapsed(timer.accumulated)
    setTimer({ ...timer, running: true, startedAt: Date.now() })
  }

  function pause() {
    if (!timer.running) return
    setTimer({
      ...timer,
      running: false,
      startedAt: null,
      accumulated:
        timer.accumulated + Math.max(0, Date.now() - timer.startedAt),
    })
  }

  function reset() {
    setLiveElapsed(0)
    setTimer((current) => ({
      ...current,
      running: false,
      startedAt: null,
      accumulated: 0,
    }))
  }

  const elapsed = timer.running ? liveElapsed : timer.accumulated

  return { timer, elapsed, start, pause, reset }
}
