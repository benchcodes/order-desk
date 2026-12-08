import { IconMinus, IconOrders, IconPlus } from './Icons'

function OutcomeCounter({ label, value, onChange, tone }) {
  return (
    <div className={`updated-outcome updated-outcome-${tone}`}>
      <h3 className="updated-outcome-label">{label}</h3>
      <div className="updated-outcome-controls">
        <button
          type="button"
          className="updated-outcome-btn"
          onClick={() => onChange(-1)}
          disabled={value <= 0}
          aria-label={`Decrease updated orders ${label.toLowerCase()} count`}
        >
          <IconMinus size={18} />
        </button>
        <span className="updated-outcome-value" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          className="updated-outcome-btn updated-outcome-plus"
          onClick={() => onChange(1)}
          aria-label={`Increase updated orders ${label.toLowerCase()} count`}
        >
          <IconPlus size={18} />
        </button>
      </div>
    </div>
  )
}

export default function UpdatedOrdersCard({
  success,
  failed,
  onReset,
}) {
  return (
    <section className="card updated-orders-card" aria-labelledby="updated-orders-title">
      <div className="card-head">
        <div className="card-heading">
          <span className="icon-badge tone-indigo">
            <IconOrders size={20} />
          </span>
          <div>
            <p className="eyebrow">Count</p>
            <h2 className="card-title" id="updated-orders-title">
              Updated Orders
            </h2>
            <p className="card-sub">Track successful and failed updates.</p>
          </div>
        </div>
        <button
          type="button"
          className="link-btn"
          onClick={onReset}
          aria-label="Reset updated orders success and failed counts"
        >
          Reset
        </button>
      </div>

      <div className="updated-outcomes">
        <OutcomeCounter
          label="Success"
          value={success.value}
          onChange={success.change}
          tone="success"
        />
        <OutcomeCounter
          label="Failed"
          value={failed.value}
          onChange={failed.change}
          tone="failed"
        />
      </div>
    </section>
  )
}
