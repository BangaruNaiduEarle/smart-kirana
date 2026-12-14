import { Bike, MessageCircle, Phone, Search, Store } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import StatusBadge from '../../components/admin/StatusBadge'
import OrderItemsTable from '../../components/customer/OrderItemsTable'
import Sheet from '../../components/ui/Sheet'
import { useStore } from '../../context/StoreContext'
import { ACTIVE_STATUSES, statusesFor } from '../../services/orders'
import { buildCustomerUpdateMessage, indianWaNumber, waLink } from '../../services/whatsapp'
import { formatDateTime, formatPrice } from '../../utils/format'

const FILTERS = [
  { id: 'all', label: 'All', match: () => true },
  { id: 'Pending', label: 'Pending', match: (o) => o.status === 'Pending' },
  { id: 'active', label: 'In progress', match: (o) => ACTIVE_STATUSES.includes(o.status) },
  { id: 'Completed', label: 'Completed', match: (o) => o.status === 'Completed' },
  { id: 'Cancelled', label: 'Cancelled', match: (o) => o.status === 'Cancelled' },
]

export default function OrdersManagement() {
  const { orders } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const filterId = params.get('status') || 'all'
  const openId = params.get('open')

  const setParam = (k, v) => {
    const next = new URLSearchParams(params)
    v ? next.set(k, v) : next.delete(k)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filterId) || FILTERS[0]
    const q = query.trim().toLowerCase()
    return orders.filter(
      (o) =>
        f.match(o) &&
        (!q || o.id.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q) || o.customer.phone.includes(q)),
    )
  }, [orders, filterId, query])

  const openOrder = orders.find((o) => o.id === openId)

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Orders</h1>

      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {FILTERS.map((f) => {
            const n = orders.filter(f.match).length
            const on = f.id === filterId
            return (
              <button
                key={f.id}
                onClick={() => setParam('status', f.id === 'all' ? null : f.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${on ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}
              >
                {f.label} <span className={on ? 'text-white/70' : 'text-slate-400'}>{n}</span>
              </button>
            )
          })}
        </div>
        <div className="relative md:ml-auto md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, name or phone"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">No orders match.</p>
      ) : (
        <ul className="grid gap-2 lg:grid-cols-2">
          {filtered.map((o) => (
            <li key={o.id}>
              <button
                onClick={() => setParam('open', o.id)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-brand-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {o.customer.name}
                      {o.isDemo && <span className="ml-1.5 rounded bg-slate-100 px-1 text-[10px] font-medium text-slate-500">DEMO</span>}
                    </p>
                    <p className="text-xs text-slate-500">{o.id} · {o.customer.phone}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    {o.fulfilment === 'delivery' ? <Bike className="size-3.5" /> : <Store className="size-3.5" />}
                    {o.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}
                  </span>
                  <span>{o.items.length} item{o.items.length > 1 ? 's' : ''}</span>
                  <span>{formatDateTime(o.createdAt)}</span>
                  <span className="ml-auto text-sm font-bold text-slate-900">{formatPrice(o.total)}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Sheet open={Boolean(openOrder)} onClose={() => setParam('open', null)} title={openOrder ? `Order ${openOrder.id}` : ''} wide>
        {openOrder && <OrderDetail order={openOrder} />}
      </Sheet>
    </div>
  )
}

function OrderDetail({ order }) {
  const { settings, updateOrderStatus } = useStore()
  const c = order.customer
  const contactLink = waLink(indianWaNumber(c.phone), buildCustomerUpdateMessage(order, settings))

  return (
    <div className="space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <StatusBadge status={order.status} />
        <span>Placed {formatDateTime(order.createdAt)}</span>
      </div>

      {order.status === 'Pending' && (
        <p className="rounded-lg bg-saffron-50 px-3 py-2 text-xs text-saffron-600">
          Check that you received this order on WhatsApp before accepting it — the customer may not have pressed Send.
        </p>
      )}

      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-600">Update status</span>
        <select
          value={order.status}
          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-brand-500"
        >
          {statusesFor(order.fulfilment).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>

      <div className="rounded-xl border border-slate-200 p-3 text-sm">
        <p className="font-semibold">{c.name}</p>
        <p className="text-slate-600">+91 {c.phone}</p>
        <p className="mt-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {order.fulfilment === 'delivery' ? <><Bike className="size-3.5" /> Home delivery</> : <><Store className="size-3.5" /> Store pickup</>}
        </p>
        {order.fulfilment === 'delivery' ? (
          <div className="text-slate-700">
            <p>{c.address}</p>
            {c.landmark && <p><span className="text-slate-500">Landmark:</span> {c.landmark}</p>}
            {c.instructions && <p><span className="text-slate-500">Instructions:</span> {c.instructions}</p>}
          </div>
        ) : (
          <p className="text-slate-700">Preferred time: {c.pickupTime || 'Not specified'}</p>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={contactLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg bg-[#1f9d55] py-2 text-sm font-semibold text-white">
            <MessageCircle className="size-4" /> WhatsApp
          </a>
          <a href={`tel:+91${c.phone}`} className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 py-2 text-sm font-semibold">
            <Phone className="size-4" /> Call
          </a>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400">WhatsApp opens with a status update message — you still need to press Send.</p>
      </div>

      <div className="rounded-xl border border-slate-200 p-3">
        <p className="mb-1 text-sm font-semibold">Items ({order.items.length})</p>
        <OrderItemsTable order={order} />
      </div>

      {order.statusHistory?.length > 0 && (
        <div className="rounded-xl border border-slate-200 p-3 text-sm">
          <p className="mb-1 font-semibold">History</p>
          <ul className="space-y-1">
            {[...order.statusHistory].reverse().map((h, i) => (
              <li key={i} className="flex justify-between text-slate-600">
                <span>{h.status}</span>
                <span className="text-xs text-slate-400">{formatDateTime(h.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
