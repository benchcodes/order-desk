import { useEffect, useState } from 'react'

const STORAGE_KEY = 'orderdesk.timer.v1'

const EMPTY_TIMER = {
  running: false,
  startedAt: null,
  accumulated: 0,
}

function normalizeTimer(value) {
  const record = value && typeof value === 'object' ? value : {}
  const startedAt = Number(record.startedAt)
  const accumulated = Number(record.accumulated)
  const hasStart = record.startedAt !== null && record.startedAt !== undefined && Number.isFinite(startedAt)

  return {
    running: Boolean(record.running) && hasStart,
    startedAt: hasStart ? startedAt : null,
    accumulated: Number.isFinite(accumulated) ? Math.max(0, accumulated) : 0,
  }
}

function readTimer() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return EMPTY_TIMER
    return normalizeTimer(JSON.parse(raw))
  } catch {
    return EMPTY_TIMER
  }
}

function writeTimer(timer) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(timer))
  } catch {
    // The timer still runs in memory when storage is unavailable.
  }
}

function elapsedFor(timer) {
  if (timer.running && timer.startedAt) {
    return timer.accumulated + Math.max(0, Date.now() - timer.startedAt)
  }
  return timer.accumulated
}

export function useTimer() {
  const [timer, setTimer] = useState(readTimer)
  const [liveElapsed, setLiveElapsed] = useState(() => elapsedFor(timer))

  useEffect(() => {
    if (!timer.running || !timer.startedAt) return undefined

    const tick = () => {
      setLiveElapsed(timer.accumulated + Math.max(0, Date.now() - timer.startedAt))
    }

    tick()
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [timer])

  // Mirror start/pause/reset from another tab.
  useEffect(() => {
    function onStorage(event) {
      if (event.key !== null && event.key !== STORAGE_KEY) return
      const next = readTimer()
      setTimer(next)
      setLiveElapsed(elapsedFor(next))
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function save(next) {
    setTimer(next)
    setLiveElapsed(elapsedFor(next))
    writeTimer(next)
  }

  function start() {
    if (timer.running) return

    setLiveElapsed(timer.accumulated)
    save({ ...timer, running: true, startedAt: Date.now() })
  }

  function pause() {
    if (!timer.running) return
    save({
      running: false,
      startedAt: null,
      accumulated: elapsedFor(timer),
    })
  }

  function reset() {
    save(EMPTY_TIMER)
  }

  const elapsed = timer.running ? liveElapsed : timer.accumulated

  return { timer, elapsed, start, pause, reset }
}
