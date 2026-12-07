import { usePersistentState } from './usePersistentState'

const MAX_COUNT = 9999

function clamp(count) {
  return Math.min(MAX_COUNT, Math.max(0, Math.trunc(count)))
}

// Older versions saved `{ date, value }` and reset every midnight. The date is
// ignored now so an existing count carries over instead of being thrown away.
function readCount(state) {
  if (typeof state === 'number') return clamp(state)

  if (state && typeof state === 'object' && !Array.isArray(state)) {
    const count = Number(state.value)
    if (Number.isFinite(count)) return clamp(count)
  }

  return 0
}

export function useCounter(key) {
  const [stored, setStored] = usePersistentState(key, 0)
  const value = readCount(stored)

  function change(delta) {
    setStored((current) => clamp(readCount(current) + delta))
  }

  function reset() {
    setStored(0)
  }

  return { value, change, reset }
}
