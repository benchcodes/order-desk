import { useEffect, useRef } from 'react'
import { getShortcut, keyOf } from '../lib/shortcuts'

const TEXT_ENTRY = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

// Space and Enter activate whatever button has focus. Check both fields
// because some input methods omit `code`.
function isActivationKey(event) {
  return (
    event.code === 'Space' ||
    event.code === 'Enter' ||
    event.key === ' ' ||
    event.key === 'Enter'
  )
}

// Leave the keyboard alone while someone is typing, and let the browser press
// a focused button instead of firing our binding on top of it.
function isBusyTarget(event) {
  const target = event.target
  if (!(target instanceof HTMLElement)) return false
  if (TEXT_ENTRY.has(target.tagName) || target.isContentEditable) return true

  const onControl = target.closest('button, a[href], summary')
  return Boolean(onControl) && isActivationKey(event)
}

function matches(shortcut, binding, event) {
  const modifiersMatch =
    Boolean(binding.ctrl) === event.ctrlKey &&
    Boolean(binding.alt) === event.altKey &&
    Boolean(binding.shift) === event.shiftKey &&
    Boolean(binding.meta) === event.metaKey
  if (!modifiersMatch) return false

  // With a code present the physical key wins, so layouts do not matter. Only
  // fall back to the key value for events that arrive without a code.
  const sameKey = event.code
    ? event.code === binding.code
    : keyOf(event) === binding.key
  if (!sameKey) return false

  if (shortcut.repeat === false && event.repeat) return false
  return true
}

// `handlers` maps a shortcut id to a function and `bindings` maps the same id
// to its current binding. Both stay in refs so the window listener is added
// once and never re-registered. `paused` mutes every shortcut while the user
// is recording a new binding.
export function useHotkeys(handlers, bindings, paused = false) {
  const latest = useRef({ handlers, bindings, paused })

  useEffect(() => {
    latest.current = { handlers, bindings, paused }
  })

  useEffect(() => {
    function onKeyDown(event) {
      const current = latest.current
      if (current.paused) return
      if (isBusyTarget(event)) return

      for (const id of Object.keys(current.handlers)) {
        const shortcut = getShortcut(id)
        const binding = current.bindings[id]
        if (!shortcut || !binding || !matches(shortcut, binding, event)) continue

        event.preventDefault()
        current.handlers[id](event)
        return
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
