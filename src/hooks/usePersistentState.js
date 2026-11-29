import { useEffect, useState } from 'react'

export function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) return JSON.parse(raw)
    } catch {
      // Ignore corrupt or unavailable storage and fall back to seed data.
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be full or disabled; the app still works in memory.
    }
  }, [key, value])

  return [value, setValue]
}
