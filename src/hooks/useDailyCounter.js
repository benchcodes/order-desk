import { usePersistentState } from './usePersistentState'

function todayKey() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`
}

export function useDailyCounter(key) {
  const [state, setState] = usePersistentState(key, {
    date: todayKey(),
    value: 0,
  })

  const today = todayKey()
  const value = state.date === today ? state.value : 0

  function change(delta) {
    setState((current) => {
      const base = current.date === today ? current.value : 0
      return {
        date: today,
        value: Math.min(9999, Math.max(0, base + delta)),
      }
    })
  }

  function reset() {
    setState({ date: today, value: 0 })
  }

  return { value, change, reset }
}
