import { useEffect, useState } from 'react'
import {
  bindingFromEvent,
  findConflict,
  getShortcut,
  getShortcutGroups,
} from '../lib/shortcuts'
import { IconEdit, IconReset } from './Icons'
import Keys from './Keys'

// Keys that only change the modifier state while recording; wait for a real key.
const MODIFIER_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'AltGraph',
  'CapsLock',
  'OS',
])

export default function ShortcutsCard({
  detailsRef,
  bindings,
  overrides,
  recordingId,
  recordingToken,
  onStartRecording,
  onCancelRecording,
  onAssign,
  onReset,
  onResetAll,
}) {
  // { token, shortcutId } for the last rejected combo in this session. Only
  // shown while its token matches the current recording session.
  const [conflictEntry, setConflictEntry] = useState(null)

  // While recording, grab the very next key press before anything else sees
  // it (the app's own hotkeys are paused too) and turn it into a binding.
  useEffect(() => {
    if (!recordingId) return undefined

    function onKeyDown(event) {
      if (MODIFIER_KEYS.has(event.key)) return

      event.preventDefault()
      event.stopPropagation()

      if (event.repeat) return

      if (event.code === 'Escape' || event.key === 'Escape') {
        onCancelRecording()
        return
      }

      const binding = bindingFromEvent(event)
      const conflictId = findConflict(bindings, recordingId, binding)
      if (conflictId) {
        setConflictEntry({ token: recordingToken, shortcutId: conflictId })
        return
      }

      onAssign(recordingId, binding)
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [recordingId, recordingToken, bindings, onAssign, onCancelRecording])

  const hasOverrides = Object.keys(overrides).length > 0

  return (
    // Starts expanded so the editable rows are visible right away; `?` and the
    // summary still fold it like any other <details>.
    <details className="card shortcuts-card" ref={detailsRef} open>
      <summary className="shortcuts-summary">
        <span>Keyboard shortcuts</span>
        <span className="shortcuts-hint">
          Press <Keys binding={bindings['help-toggle']} />
        </span>
      </summary>

      <div className="shortcuts-body">
        {getShortcutGroups().map((group) => (
          <div className="shortcuts-group" key={group.name}>
            <h3 className="shortcuts-group-title">{group.name}</h3>
            <ul className="shortcuts-list">
              {group.items.map((shortcut) => {
                const isRecording = recordingId === shortcut.id
                const isCustom = Boolean(overrides[shortcut.id])
                const conflict =
                  isRecording && conflictEntry?.token === recordingToken
                    ? getShortcut(conflictEntry.shortcutId)
                    : null

                return (
                  <li className="shortcut-item" key={shortcut.id}>
                    <div className="shortcut-row">
                      {isRecording ? (
                        <div className="shortcut-edit is-recording">
                          <span className="shortcut-label">{shortcut.label}</span>
                          <span className="shortcut-capture" role="status">
                            Press a key…
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="shortcut-edit"
                          onClick={() => onStartRecording(shortcut.id)}
                          aria-label={`Change shortcut for ${shortcut.label}`}
                          title="Click, then press the new keys"
                        >
                          <span className="shortcut-label">{shortcut.label}</span>
                          <span className="shortcut-controls">
                            <Keys binding={bindings[shortcut.id]} />
                            <IconEdit size={13} className="shortcut-pencil" />
                          </span>
                        </button>
                      )}

                      {isCustom && !isRecording && (
                        <button
                          type="button"
                          className="shortcut-reset"
                          onClick={() => onReset(shortcut.id)}
                          aria-label={`Reset shortcut for ${shortcut.label} to default`}
                          title="Reset to default"
                        >
                          <IconReset size={13} />
                        </button>
                      )}
                    </div>

                    {isRecording && (
                      <p
                        className={conflict ? 'shortcut-error' : 'shortcut-note'}
                        role={conflict ? 'alert' : undefined}
                      >
                        {conflict
                          ? `Already used by “${conflict.label}”. Press another key or Esc to cancel.`
                          : 'Press a key or combo now, or Esc to cancel.'}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}

        <div className="shortcuts-footer">
          <span className="shortcuts-tip">
            Click a shortcut row — or any key chip on a card — then press the new
            keys. Esc cancels.
          </span>
          {hasOverrides && (
            <button type="button" className="link-btn" onClick={onResetAll}>
              Reset all
            </button>
          )}
        </div>
      </div>
    </details>
  )
}
