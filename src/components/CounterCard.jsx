import { bindingAria } from '../lib/shortcuts'
import Keys from './Keys'
import { IconMinus, IconPlus } from './Icons'

export default function CounterCard({
  kind,
  title,
  icon,
  value,
  onChange,
  onReset,
  bindings,
}) {
  const isOrders = kind === 'orders'
  const toneClass =
    kind === 'orders' ? 'tone-indigo' : kind === 'emails' ? 'tone-cyan' : 'tone-rose'
  const plusBinding = bindings[`${kind}-plus`]
  const minusBinding = bindings[`${kind}-minus`]

  return (
    <section
      className={`card counter-card counter-${kind}`}
      aria-labelledby={`${kind}-title`}
    >
      <div className="card-head">
        <div className="card-heading">
          <span className={`icon-badge ${toneClass}`}>{icon}</span>
          <div>
            <p className="eyebrow">{isOrders ? 'Count' : 'Count'}</p>
            <h2 className="card-title" id={`${kind}-title`}>
              {title}
            </h2>
            <p className="card-sub">
              Tap − or + to update the count.
              <span className="keys-hint">
                {' '}
                Or press <Keys binding={plusBinding} shortcutId={`${kind}-plus`} /> to add and{' '}
                <Keys binding={minusBinding} shortcutId={`${kind}-minus`} /> to subtract.
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          className="link-btn"
          onClick={onReset}
          aria-label={`Reset ${title.toLowerCase()} count`}
        >
          Reset
        </button>
      </div>

      <div className="counter-body">
        <button
          type="button"
          className="counter-btn counter-minus"
          onClick={() => onChange(-1)}
          disabled={value <= 0}
          aria-label={`Decrease ${title.toLowerCase()} count`}
          aria-keyshortcuts={bindingAria(minusBinding)}
        >
          <IconMinus size={28} />
        </button>

        <div className="counter-value" aria-live="polite">
          <span className="counter-number">{value}</span>
          <span className="counter-unit">total</span>
        </div>

        <button
          type="button"
          className="counter-btn counter-plus"
          onClick={() => onChange(1)}
          aria-label={`Increase ${title.toLowerCase()} count`}
          aria-keyshortcuts={bindingAria(plusBinding)}
        >
          <IconPlus size={28} />
        </button>
      </div>
    </section>
  )
}
