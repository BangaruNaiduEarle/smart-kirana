import { formatPrice } from '../../utils/format'

export default function BillSummary({ bill, fulfilment = 'delivery', showDeliveryNote = false }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
      <p className="mb-2 font-semibold">Bill details</p>
      <Row label="Item total" value={formatPrice(bill.subtotal)} />
      {bill.savings > 0 && <Row label="You save" value={`− ${formatPrice(bill.savings)}`} valueClass="text-brand-700" />}
      <Row
        label={fulfilment === 'pickup' ? 'Delivery fee (pickup)' : 'Delivery fee'}
        value={bill.deliveryFee ? formatPrice(bill.deliveryFee) : 'FREE'}
        valueClass={bill.deliveryFee ? '' : 'text-brand-700 font-semibold'}
      />
      <div className="mt-2 flex justify-between border-t border-dashed border-slate-200 pt-2 text-base font-bold">
        <span>Grand total</span>
        <span>{formatPrice(bill.total)}</span>
      </div>
      {showDeliveryNote && <p className="mt-1 text-[11px] text-slate-400">Delivery fee shown for home delivery. Store pickup is free.</p>}
      {fulfilment === 'delivery' && bill.belowMinimum && (
        <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-xs font-medium text-rose-700">
          Minimum order for home delivery is {formatPrice(bill.minOrder)}.
        </p>
      )}
    </div>
  )
}

function Row({ label, value, valueClass = '' }) {
  return (
    <div className="flex justify-between py-0.5 text-slate-600">
      <span>{label}</span>
      <span className={`text-slate-900 ${valueClass}`}>{value}</span>
    </div>
  )
}
