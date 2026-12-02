import { useEffect, useState } from 'react'
import { usePersistentState } from './usePersistentState'

const MAX_COUNT = 9999
const DAY_CHECK_MS = 30 * 1000

export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`
}

function clamp(count) {
  return Math.min(MAX_COUNT, Math.max(0, Math.trunc(count)))
}

// Stored data can be older or corrupted, so always read it defensively.
function normalize(state, fallbackDate) {
  const record = state && typeof state === 'object' && !Array.isArray(state)
    ? state
    : {}
  const count = Number(record.value)

  return {
    date: typeof record.date === 'string' ? record.date : fallbackDate,
    value: Number.isFinite(count) ? clamp(count) : 0,
  }
}

export function useDailyCounter(key) {
  const [today, setToday] = useState(todayKey)
  const [stored, setStored] = usePersistentState(key, {
    date: today,
    value: 0,
  })

  // Flip over to zero as soon as a new day starts, even if the page stays open.
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = todayKey()
      setToday((previous) => (previous === current ? previous : current))
    }, DAY_CHECK_MS)

    return () => window.clearInterval(interval)
  }, [])

  const state = normalize(stored, today)
  const value = state.date === today ? state.value : 0

  function change(delta) {
    const currentDay = todayKey()

    setStored((current) => {
      const base = normalize(current, currentDay)
      const start = base.date === currentDay ? base.value : 0
      return { date: currentDay, value: clamp(start + delta) }
    })

    // Keep the header date in step if the day changed mid-session.
    setToday((previous) => (previous === currentDay ? previous : currentDay))
  }

  function reset() {
    setStored({ date: todayKey(), value: 0 })
  }

  return { value, change, reset }
}
