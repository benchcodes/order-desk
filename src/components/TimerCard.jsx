import { formatClock } from '../lib/format'
import { bindingAria } from '../lib/shortcuts'
import Keys from './Keys'
import { IconClock, IconPause, IconPlay, IconReset } from './Icons'

export default function TimerCard({ timer, elapsed, start, pause, reset, bindings }) {
  const status = timer.running ? 'Running' : elapsed > 0 ? 'Paused' : 'Ready'
  const toggleBinding = bindings['timer-toggle']
  const resetBinding = bindings['timer-reset']

  return (
    <section className="card timer-card" aria-labelledby="timer-title">
      <div className="card-head">
        <div className="card-heading">
          <span className="icon-badge tone-indigo">
            <IconClock size={20} />
          </span>
          <div>
            <p className="eyebrow">Timer</p>
            <h2 className="card-title" id="timer-title">
              Focus timer
            </h2>
          </div>
        </div>
        <span className={`live-pill ${timer.running ? 'is-live' : ''}`}>
          <span className="live-dot" />
          {status}
        </span>
      </div>

      <div
        className="timer-display"
        role="timer"
        aria-live="off"
        aria-label={`Elapsed time ${formatClock(elapsed)}`}
      >
        {formatClock(elapsed)}
      </div>

      <div className="timer-actions">
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={timer.running ? pause : start}
          aria-keyshortcuts={bindingAria(toggleBinding)}
        >
          {timer.running ? <IconPause size={18} /> : <IconPlay size={18} />}
          {timer.running ? 'Pause' : 'Start'}
          <Keys binding={toggleBinding} className="btn-keys" shortcutId="timer-toggle" />
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-lg"
          onClick={reset}
          aria-keyshortcuts={bindingAria(resetBinding)}
        >
          <IconReset size={18} />
          Reset
          <Keys binding={resetBinding} className="btn-keys" shortcutId="timer-reset" />
        </button>
      </div>
    </section>
  )
}
