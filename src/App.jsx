import CounterCard from './components/CounterCard'
import TimerCard from './components/TimerCard'
import {
  IconCalendar,
  IconDispute,
  IconLogo,
  IconMail,
  IconOrders,
} from './components/Icons'
import UpdatedOrdersCard from './components/UpdatedOrdersCard'
import { useCounter } from './hooks/useCounter'
import { formatDate } from './lib/format'

export default function App() {
  const orders = useCounter('orderdesk.orders.count.v1')
  const disputes = useCounter('orderdesk.disputes.count.v1')
  const emails = useCounter('orderdesk.emails.followed-up.count.v1')
  const updatedOrdersSuccess = useCounter('orderdesk.updated-orders.success.v1')
  const updatedOrdersFailed = useCounter('orderdesk.updated-orders.failed.v1')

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

        <CounterCard
          kind="emails"
          title="Emails Followed Up"
          icon={<IconMail size={20} />}
          value={emails.value}
          onChange={emails.change}
          onReset={emails.reset}
        />

        <UpdatedOrdersCard
          success={updatedOrdersSuccess}
          failed={updatedOrdersFailed}
          onReset={() => {
            updatedOrdersSuccess.reset()
            updatedOrdersFailed.reset()
          }}
        />

        <p className="save-note">Saved automatically on this device.</p>
      </main>
    </div>
  )
}
