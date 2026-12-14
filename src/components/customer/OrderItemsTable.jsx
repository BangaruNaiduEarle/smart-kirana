import { formatPrice } from '../../utils/format'

/** Renders the price/unit snapshot stored inside an order. */
export default function OrderItemsTable({ order }) {
  return (
    <div className="text-sm">
      <ul className="divide-y divide-slate-100">
        {order.items.map((it, i) => (
          <li key={i} className="flex items-start gap-2 py-2">
            <span className="text-xl leading-none">{it.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium leading-tight">{it.name}</span>
              <span className="text-xs text-slate-500">
                {it.pricingType === 'weight' || it.pricingType === 'piece'
                  ? `${it.qtyLabel} @ ${it.unitLabel}`
                  : `${it.qty} × ${it.unitLabel} (${formatPrice(it.unitPrice)} each)`}
              </span>
            </span>
            <span className="shrink-0 font-semibold">{formatPrice(it.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-1 space-y-0.5 border-t border-dashed border-slate-200 pt-2 text-slate-600">
        <div className="flex justify-between"><span>Subtotal</span><span className="text-slate-900">{formatPrice(order.subtotal)}</span></div>
        <div className="flex justify-between"><span>Delivery fee</span><span className="text-slate-900">{order.deliveryFee ? formatPrice(order.deliveryFee) : 'FREE'}</span></div>
        <div className="flex justify-between pt-1 text-base font-bold text-slate-900"><span>Grand total</span><span>{formatPrice(order.total)}</span></div>
        <p className="text-xs">Payment: {order.paymentMethod}</p>
      </div>
    </div>
  )
}
