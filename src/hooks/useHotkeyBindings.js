import { useCallback, useMemo } from 'react'
import {
  getDefaultBinding,
  getShortcut,
  getShortcuts,
  normalizeBinding,
  sameBinding,
} from '../lib/shortcuts'
import { usePersistentState } from './usePersistentState'

const STORAGE_KEY = 'orderdesk.hotkeys.v1'

// Only shortcuts that differ from their default are stored. Anything unknown
// or malformed is dropped so a hand-edited localStorage entry cannot break the
// app's shortcuts.
function readOverrides(stored) {
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {}

  const clean = {}
  for (const [id, raw] of Object.entries(stored)) {
    if (!getShortcut(id)) continue

    const binding = normalizeBinding(raw)
    if (!binding || sameBinding(binding, getDefaultBinding(id))) continue
    clean[id] = binding
  }
  return clean
}

// Restores any other shortcut that would collide with `binding` so every
// action always keeps a working key.
function dropConflicts(overrides, id, binding) {
  for (const [otherId, other] of Object.entries(overrides)) {
    if (otherId !== id && sameBinding(other, binding)) delete overrides[otherId]
  }
}

export function useHotkeyBindings() {
  const [stored, setStored] = usePersistentState(STORAGE_KEY, {})
  const overrides = useMemo(() => readOverrides(stored), [stored])

  const bindings = useMemo(() => {
    const next = {}
    for (const shortcut of getShortcuts()) {
      next[shortcut.id] = overrides[shortcut.id] ?? getDefaultBinding(shortcut.id)
    }
    return next
  }, [overrides])

  const assign = useCallback(
    (id, rawBinding) => {
      const binding = normalizeBinding(rawBinding)
      if (!getShortcut(id) || !binding) return

      setStored((current) => {
        const next = { ...readOverrides(current) }
        dropConflicts(next, id, binding)

        if (sameBinding(binding, getDefaultBinding(id))) {
          delete next[id]
        } else {
          next[id] = binding
        }
        return next
      })
    },
    [setStored],
  )

  const reset = useCallback(
    (id) => {
      if (!getShortcut(id)) return

      setStored((current) => {
        const next = { ...readOverrides(current) }
        delete next[id]
        dropConflicts(next, id, getDefaultBinding(id))
        return next
      })
    },
    [setStored],
  )

  const resetAll = useCallback(() => {
    setStored({})
  }, [setStored])

  return { bindings, overrides, assign, reset, resetAll }
}
