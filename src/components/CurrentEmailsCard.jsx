import { useState } from 'react'
import { bindingAria } from '../lib/shortcuts'
import Keys from './Keys'
import { IconMail, IconMinus, IconPlus } from './Icons'

const MAX_DIGITS = 4

export default function CurrentEmailsCard({
  value,
  onChange,
  onSet,
  onReset,
  bindings,
}) {
  // While the number is being typed it lives in a local draft; blurring puts
  // the normalised saved value back on screen.
  const [draft, setDraft] = useState(null)
  const plusBinding = bindings['current-emails-plus']
  const minusBinding = bindings['current-emails-minus']
  const shown = draft ?? String(value)

  function handleChange(event) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS)
    setDraft(digits)
    if (digits !== '') onSet(Number(digits))
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.currentTarget.blur()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setDraft(null)
      onChange(1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setDraft(null)
      onChange(-1)
    }
  }

  function step(delta) {
    setDraft(null)
    onChange(delta)
  }

  return (
    <section
      className="card counter-card counter-current-emails"
      aria-labelledby="current-emails-title"
    >
      <div className="card-head">
        <div className="card-heading">
          <span className="icon-badge tone-emerald">
            <IconMail size={20} />
          </span>
          <div>
            <p className="eyebrow">Count</p>
            <h2 className="card-title" id="current-emails-title">
              Current Emails
            </h2>
            <p className="card-sub">
              Tap − or +, or type a number.
              <span className="keys-hint">
                {' '}
                Or press <Keys binding={plusBinding} shortcutId="current-emails-plus" /> to add and{' '}
                <Keys binding={minusBinding} shortcutId="current-emails-minus" /> to subtract.
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setDraft(null)
            onReset()
          }}
          aria-label="Reset current emails count"
        >
          Reset
        </button>
      </div>

      <div className="counter-body">
        <button
          type="button"
          className="counter-btn counter-minus"
          onClick={() => step(-1)}
          disabled={value <= 0}
          aria-label="Decrease current emails count"
          aria-keyshortcuts={bindingAria(minusBinding)}
        >
          <IconMinus size={28} />
        </button>

        <div className="counter-value">
          <input
            type="text"
            className="counter-input"
            value={shown}
            onChange={handleChange}
            onBlur={() => setDraft(null)}
            onFocus={(event) => event.target.select()}
            onKeyDown={handleKeyDown}
            style={{ width: `${Math.max(1, shown.length) + 0.15}ch` }}
            inputMode="numeric"
            autoComplete="off"
            spellCheck="false"
            maxLength={MAX_DIGITS}
            aria-label="Current emails count"
          />
          <span className="counter-unit">total</span>
        </div>

        <button
          type="button"
          className="counter-btn counter-plus"
          onClick={() => step(1)}
          aria-label="Increase current emails count"
          aria-keyshortcuts={bindingAria(plusBinding)}
        >
          <IconPlus size={28} />
        </button>
      </div>
    </section>
  )
}
