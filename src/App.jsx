import { useCallback, useEffect, useRef, useState } from 'react'
import CounterCard from './components/CounterCard'
import CurrentEmailsCard from './components/CurrentEmailsCard'
import ShortcutsCard from './components/ShortcutsCard'
import TimerCard from './components/TimerCard'
import {
  IconCalendar,
  IconDispute,
  IconLogo,
  IconMail,
  IconOrders,
} from './components/Icons'
import { useCounter } from './hooks/useCounter'
import { useHotkeyBindings } from './hooks/useHotkeyBindings'
import { useHotkeys } from './hooks/useHotkeys'
import { useTimer } from './hooks/useTimer'
import { formatDate } from './lib/format'
import { getShortcut, getShortcuts } from './lib/shortcuts'

export default function App() {
  const orders = useCounter('orderdesk.orders.count.v1')
  const disputes = useCounter('orderdesk.disputes.count.v1')
  const emails = useCounter('orderdesk.emails.followed-up.count.v1')
  const currentEmails = useCounter('orderdesk.current-emails.count.v1')
  const { timer, elapsed, start, pause, reset } = useTimer()
  const { bindings, overrides, assign, reset: resetBinding, resetAll } =
    useHotkeyBindings()
  const [recordingId, setRecordingId] = useState(null)
  const [recordingToken, setRecordingToken] = useState(0)
  const shortcutsRef = useRef(null)

  // Every new recording session gets a fresh token so an old conflict message
  // from a previous attempt never leaks into the next one.
  const startRecording = useCallback((id) => {
    setRecordingId(id)
    setRecordingToken((token) => token + 1)
  }, [])

  const actionHandlers = {
    'timer-toggle': () => (timer.running ? pause() : start()),
    'timer-reset': reset,
    'orders-plus': () => orders.change(1),
    'orders-minus': () => orders.change(-1),
    'disputes-plus': () => disputes.change(1),
    'disputes-minus': () => disputes.change(-1),
    'emails-plus': () => emails.change(1),
    'emails-minus': () => emails.change(-1),
    'current-emails-plus': () => currentEmails.change(1),
    'current-emails-minus': () => currentEmails.change(-1),
    'help-toggle': () => {
      const details = shortcutsRef.current
      if (!details) return
      details.open = !details.open
      if (details.open) {
        details.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
    },
  }

  // Latest handlers for events that arrive outside useHotkeys (the companion
  // extension relays hotkeys pressed in other browser tabs).
  const actionHandlersRef = useRef(actionHandlers)
  useEffect(() => {
    actionHandlersRef.current = actionHandlers
  })

  // Every key chip on a card is a route into the editor: catch the click at
  // the document before the button it sits in fires, open the shortcut list
  // and start recording that action.
  useEffect(() => {
    function onClick(event) {
      if (!(event.target instanceof Element)) return
      const chip = event.target.closest('[data-shortcut]')
      if (!chip || !getShortcut(chip.dataset.shortcut)) return
      if (shortcutsRef.current?.contains(chip)) return

      event.preventDefault()
      event.stopPropagation()

      const details = shortcutsRef.current
      if (details) {
        details.open = true
        details.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
      startRecording(chip.dataset.shortcut)
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [startRecording])

  // The companion Chrome extension mirrors these bindings so the same keys
  // work while another tab is focused. `help-toggle` stays local because `?`
  // should keep typing normally on other sites.
  useEffect(() => {
    function postBindings() {
      const actions = getShortcuts()
        .filter((shortcut) => shortcut.id !== 'help-toggle')
        .map((shortcut) => ({
          id: shortcut.id,
          repeat: shortcut.repeat !== false,
          binding: bindings[shortcut.id],
        }))
        .filter((action) => action.binding)

      window.postMessage(
        { source: 'orderdesk-app', type: 'bindings', actions },
        window.location.origin,
      )
    }

    // If the extension is loaded while this tab is already open, its content
    // script announces itself and asks for the current bindings.
    function onMessage(event) {
      if (event.source !== window || event.origin !== window.location.origin) return
      const data = event.data
      if (!data || data.source !== 'orderdesk-extension' || data.type !== 'hello') return
      postBindings()
    }

    postBindings()
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [bindings])

  // Actions relayed by the extension after a hotkey was pressed in another
  // tab. Ignored while recording a new key, just like the page's own hotkeys.
  useEffect(() => {
    if (recordingId !== null) return undefined

    function onMessage(event) {
      if (event.source !== window || event.origin !== window.location.origin) return
      const data = event.data
      if (!data || data.source !== 'orderdesk-extension' || data.type !== 'action') return
      if (typeof data.id !== 'string') return
      actionHandlersRef.current[data.id]?.()
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [recordingId])

  useHotkeys(actionHandlers, bindings, recordingId !== null)

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">
              <IconLogo size={22} />
            </span>
            <span className="brand-text">
              <span className="brand-name">OrderDesk</span>
              <span className="brand-tag">Personal tracker</span>
            </span>
          </div>
          <div className="today">
            <IconCalendar size={15} />
            <span>{formatDate()}</span>
          </div>
        </div>
      </header>

      <main className="page">
        <TimerCard
          timer={timer}
          elapsed={elapsed}
          start={start}
          pause={pause}
          reset={reset}
          bindings={bindings}
        />

        <CounterCard
          kind="orders"
          title="Orders"
          icon={<IconOrders size={20} />}
          value={orders.value}
          onChange={orders.change}
          onReset={orders.reset}
          bindings={bindings}
        />

        <CounterCard
          kind="disputes"
          title="Disputes"
          icon={<IconDispute size={20} />}
          value={disputes.value}
          onChange={disputes.change}
          onReset={disputes.reset}
          bindings={bindings}
        />

        <CounterCard
          kind="emails"
          title="Emails Followed Up"
          icon={<IconMail size={20} />}
          value={emails.value}
          onChange={emails.change}
          onReset={emails.reset}
          bindings={bindings}
        />

        <CurrentEmailsCard
          value={currentEmails.value}
          onChange={currentEmails.change}
          onSet={currentEmails.set}
          onReset={currentEmails.reset}
          bindings={bindings}
        />

        <ShortcutsCard
          detailsRef={shortcutsRef}
          bindings={bindings}
          overrides={overrides}
          recordingId={recordingId}
          recordingToken={recordingToken}
          onStartRecording={startRecording}
          onCancelRecording={() => setRecordingId(null)}
          onAssign={(id, binding) => {
            assign(id, binding)
            setRecordingId(null)
          }}
          onReset={resetBinding}
          onResetAll={resetAll}
        />

        <p className="save-note">Saved automatically on this device.</p>
      </main>
    </div>
  )
}
