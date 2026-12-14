import { ChevronRight, ReceiptText } from 'lucide-react'
import { Link } from 'react-router-dom'
import StoreHeader from '../../components/customer/StoreHeader'
import { useStore } from '../../context/StoreContext'
import { customerStatusLabel, STATUS_STYLES } from '../../services/orders'
import { formatDateTime, formatPrice } from '../../utils/format'

export default function MyOrders() {
  const { orders, myOrderIds } = useStore()
  const mine = orders.filter((o) => myOrderIds.includes(o.id))

  return (
    <>
      <StoreHeader />
      <main className="mx-auto max-w-2xl space-y-2 p-3">
        <h2 className="text-base font-bold">My orders</h2>
        <p className="text-xs text-slate-500">Orders placed from this device. The store confirms each order on WhatsApp.</p>
        {mine.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl bg-white p-10 text-center">
            <ReceiptText className="size-10 text-slate-300" />
            <p className="mt-2 text-sm text-slate-500">No orders yet.</p>
            <Link to="/" className="mt-3 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Start shopping</Link>
          </div>
        ) : (
          mine.map((o) => (
            <Link key={o.id} to={`/order/${o.id}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{o.id}</p>
                <p className="truncate text-xs text-slate-500">
                  {formatDateTime(o.createdAt)} · {o.items.length} item{o.items.length > 1 ? 's' : ''} · {o.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}
                </p>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[o.status]}`}>
                  {customerStatusLabel(o.status)}
                </span>
              </div>
              <span className="text-sm font-bold">{formatPrice(o.total)}</span>
              <ChevronRight className="size-4 text-slate-400" />
            </Link>
          ))
        )}
      </main>
    </>
  )
}
