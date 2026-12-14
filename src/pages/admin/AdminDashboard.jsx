import { CheckCircle2, Clock, Package, ReceiptText, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../../components/admin/StatusBadge'
import { useStore } from '../../context/StoreContext'
import { ACTIVE_STATUSES } from '../../services/orders'
import { formatDateTime, formatPrice } from '../../utils/format'

export default function AdminDashboard() {
  const { orders, products, settings } = useStore()
  const count = (pred) => orders.filter(pred).length

  const stats = [
    { label: 'Total orders', value: orders.length, icon: ReceiptText, cls: 'bg-slate-100 text-slate-700', to: '/admin/orders' },
    { label: 'Pending', value: count((o) => o.status === 'Pending'), icon: Clock, cls: 'bg-saffron-100 text-saffron-600', to: '/admin/orders?status=Pending' },
    { label: 'Accepted / in progress', value: count((o) => ACTIVE_STATUSES.includes(o.status)), icon: Truck, cls: 'bg-sky-100 text-sky-700', to: '/admin/orders?status=active' },
    { label: 'Completed', value: count((o) => o.status === 'Completed'), icon: CheckCircle2, cls: 'bg-brand-100 text-brand-800', to: '/admin/orders?status=Completed' },
    { label: 'Total products', value: products.length, sub: `${products.filter((p) => !p.available).length} out of stock`, icon: Package, cls: 'bg-violet-100 text-violet-700', to: '/admin/products' },
  ]

  const recent = orders.slice(0, 6)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Dashboard</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${settings.storeOpen ? 'bg-brand-100 text-brand-800' : 'bg-rose-100 text-rose-700'}`}>
          Store {settings.storeOpen ? 'open' : 'closed'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5 md:gap-3">
        {stats.map(({ label, value, sub, icon: Icon, cls, to }) => (
          <Link key={label} to={to} className="rounded-xl border border-slate-200 bg-white p-3 hover:border-brand-300">
            <span className={`grid size-8 place-items-center rounded-lg ${cls}`}><Icon className="size-4" /></span>
            <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
            {sub && <p className="text-[11px] text-slate-400">{sub}</p>}
          </Link>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h2 className="font-semibold">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-semibold text-brand-700">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((o) => (
              <li key={o.id}>
                <Link to={`/admin/orders?open=${o.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{o.customer.name} <span className="font-normal text-slate-400">· {o.id}</span></p>
                    <p className="text-xs text-slate-500">{formatDateTime(o.createdAt)} · {o.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</p>
                  </div>
                  <StatusBadge status={o.status} />
                  <span className="w-16 text-right text-sm font-bold">{formatPrice(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
