import { useCallback, useEffect, useState } from 'react'

function resolveSeed(seed) {
  return typeof seed === 'function' ? seed() : seed
}

function readStored(key) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return undefined
    return JSON.parse(raw)
  } catch {
    return undefined
  }
}

function writeStored(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be full or disabled; the app still works in memory.
  }
}

export function usePersistentState(key, initialValue) {
  // Only the first seed matters; later renders must not reset stored data.
  const [seed] = useState(() => resolveSeed(initialValue))

  const [value, setValue] = useState(() => {
    const stored = readStored(key)
    return stored === undefined ? seed : stored
  })

  // Follow changes made by other tabs or windows so they cannot drift apart.
  useEffect(() => {
    function onStorage(event) {
      if (event.key !== null && event.key !== key) return
      const stored = readStored(key)
      if (stored !== undefined) setValue(stored)
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  // The value is written synchronously, building on the newest copy that is
  // actually in storage. That way a count is never lost if the page closes
  // right after a tap, and a second tab cannot overwrite it with a stale one.
  const update = useCallback(
    (next) => {
      const stored = readStored(key)
      const current = stored === undefined ? seed : stored
      const resolved = typeof next === 'function' ? next(current) : next
      writeStored(key, resolved)
      setValue(resolved)
      return resolved
    },
    [key, seed],
  )

  return [value, update]
}
