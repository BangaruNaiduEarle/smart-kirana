import { CheckCircle2, MessageCircle, Send } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import OrderItemsTable from '../../components/customer/OrderItemsTable'
import { useStore } from '../../context/StoreContext'
import { customerStatusLabel, STATUS_STYLES } from '../../services/orders'
import { buildOrderMessage, waLink } from '../../services/whatsapp'
import { formatDateTime } from '../../utils/format'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const { state } = useLocation()
  const { orders, settings, myOrderIds } = useStore()
  const order = myOrderIds.includes(orderId) ? orders.find((o) => o.id === orderId) : null

  if (!order) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <p className="font-semibold">Order not found on this device</p>
        <Link to="/" className="mt-3 inline-block text-sm font-semibold text-brand-700">Back to shop</Link>
      </div>
    )
  }

  const link = waLink(settings.whatsappNumber, buildOrderMessage(order, settings))
  const pending = order.status === 'Pending'

  return (
    <div className="mx-auto max-w-lg space-y-3 p-3 pb-10">
      <div className="rounded-2xl bg-white p-5 text-center shadow-sm">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand-700">
          {pending ? <Send className="size-7" /> : <CheckCircle2 className="size-7" />}
        </span>
        <h1 className="mt-3 text-lg font-bold">{pending ? 'Almost done — send it on WhatsApp' : `Order ${order.status.toLowerCase()}`}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Order ID <span className="font-mono font-semibold text-slate-800">{order.id}</span> · {formatDateTime(order.createdAt)}
        </p>
        <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[order.status]}`}>
          {customerStatusLabel(order.status)}
        </span>
      </div>

      {pending && (
        <div className="rounded-2xl border-2 border-saffron-400 bg-saffron-50 p-4">
          <p className="text-sm font-bold text-slate-900">Your order is not sent yet</p>
          <ol className="mt-2 space-y-1.5 text-sm text-slate-700">
            <li>1. WhatsApp {state?.whatsappOpened === false ? 'could not open automatically' : 'opened with your order message'}.</li>
            <li>2. <strong>Press Send in WhatsApp</strong> so {settings.storeName} receives it.</li>
            <li>3. The store will confirm your order on WhatsApp.</li>
          </ol>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f9d55] py-3 text-sm font-bold text-white"
          >
            <MessageCircle className="size-5" /> Open WhatsApp {state?.whatsappOpened === false ? '' : 'again'}
          </a>
        </div>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <p className="mb-1 text-sm font-semibold">{order.fulfilment === 'delivery' ? 'Home delivery to' : 'Store pickup'}</p>
        <p className="text-sm text-slate-600">
          {order.customer.name} · {order.customer.phone}
          <br />
          {order.fulfilment === 'delivery'
            ? [order.customer.address, order.customer.landmark].filter(Boolean).join(', ')
            : `${settings.address}${order.customer.pickupTime ? ` · Preferred time: ${order.customer.pickupTime}` : ''}`}
        </p>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <p className="mb-1 text-sm font-semibold">Items</p>
        <OrderItemsTable order={order} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link to="/orders" className="rounded-xl border border-slate-300 bg-white py-2.5 text-center text-sm font-semibold">My orders</Link>
        <Link to="/" className="rounded-xl bg-brand-700 py-2.5 text-center text-sm font-semibold text-white">Continue shopping</Link>
      </div>
    </div>
  )
}
