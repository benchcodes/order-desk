import CounterCard from './components/CounterCard'
import TimerCard from './components/TimerCard'
import {
  IconCalendar,
  IconDispute,
  IconLogo,
  IconOrders,
} from './components/Icons'
import { useDailyCounter } from './hooks/useDailyCounter'
import { formatDate } from './lib/format'

export default function App() {
  const orders = useDailyCounter('orderdesk.orders.count.v1')
  const disputes = useDailyCounter('orderdesk.disputes.count.v1')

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
        <TimerCard />

        <CounterCard
          kind="orders"
          title="Orders"
          icon={<IconOrders size={20} />}
          value={orders.value}
          onChange={orders.change}
          onReset={orders.reset}
        />

        <CounterCard
          kind="disputes"
          title="Disputes"
          icon={<IconDispute size={20} />}
          value={disputes.value}
          onChange={disputes.change}
          onReset={disputes.reset}
        />

        <p className="save-note">Saved automatically on this device.</p>
      </main>
    </div>
  )
}
