import { ArrowLeft, Banknote, Info, MessageCircle } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BillSummary from '../../components/customer/BillSummary'
import CheckoutForm from '../../components/customer/CheckoutForm'
import { useCart } from '../../context/CartContext'
import { useStore } from '../../context/StoreContext'
import { computeBill } from '../../services/cart'
import { createOrder, validateCustomer } from '../../services/orders'
import { KEYS, load, save } from '../../services/storage'
import { buildOrderMessage, waLink } from '../../services/whatsapp'
import { digitsOnly, formatPrice } from '../../utils/format'
import { formatQty, rateLabel, sumMoney } from '../../utils/pricing'

const EMPTY = { name: '', phone: '', address: '', landmark: '', instructions: '', pickupTime: '' }

export default function Checkout() {
  const { settings, orders, addOrder } = useStore()
  const { lines, clear } = useCart()
  const navigate = useNavigate()

  const options = [settings.deliveryEnabled && 'delivery', settings.pickupEnabled && 'pickup'].filter(Boolean)
  const [chosen, setFulfilment] = useState(options[0] || 'delivery')
  // Falls back if the admin disables the chosen option while the customer is here.
  const fulfilment = options.includes(chosen) ? chosen : options[0] || 'delivery'
  const submitting = useRef(false)
  const [values, setValues] = useState(() => ({ ...EMPTY, ...load(KEYS.customer, {}), pickupTime: '', instructions: '' }))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const bill = useMemo(() => computeBill(lines, settings, fulfilment), [lines, settings, fulfilment])
  const items = lines.filter((l) => !l.unavailable)

  if (!items.length) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <p className="font-semibold">Your cart is empty</p>
        <Link to="/" className="mt-3 inline-block rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Shop now</Link>
      </div>
    )
  }

  const storeWa = digitsOnly(settings.whatsappNumber)
  const blocker = !settings.storeOpen
    ? `The store is closed right now (open ${settings.openingHours}).`
    : !options.length
      ? 'The store is not accepting delivery or pickup orders right now.'
      : storeWa.length < 11
        ? 'The store has not set up its WhatsApp number yet.'
        : fulfilment === 'delivery' && bill.belowMinimum
          ? `Add ${formatPrice(sumMoney([bill.minOrder, -bill.subtotal]))} more for home delivery (minimum ${formatPrice(bill.minOrder)}).`
          : ''

  function placeOrder() {
    if (submitting.current) return
    setFormError('')
    if (blocker) return setFormError(blocker)
    if (lines.some((l) => l.unavailable)) return setFormError('Some items are out of stock. Remove them from your cart first.')
    const errs = validateCustomer(values, fulfilment)
    setErrors(errs)
    if (Object.keys(errs).length) return setFormError('Please fix the highlighted fields.')

    submitting.current = true
    const order = createOrder({
      resolvedLines: lines,
      bill,
      details: values,
      fulfilment,
      existingIds: orders.map((o) => o.id),
    })
    addOrder(order)
    const { name, phone, address, landmark } = values
    save(KEYS.customer, { name, phone, address, landmark })

    // Must run synchronously inside the click handler, or popup blockers interfere.
    const win = window.open(waLink(settings.whatsappNumber, buildOrderMessage(order, settings)), '_blank')
    if (win) win.opener = null
    clear()
    navigate(`/order/${order.id}`, { replace: true, state: { whatsappOpened: Boolean(win) } })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-slate-200 bg-white px-2 py-2">
        <button onClick={() => navigate(-1)} className="grid size-9 place-items-center rounded-full hover:bg-slate-100" aria-label="Back">
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-base font-bold">Checkout</h1>
      </header>

      <div className="space-y-3 p-3">
        <CheckoutForm
          fulfilment={fulfilment}
          onFulfilmentChange={setFulfilment}
          options={options}
          values={values}
          onChange={(next) => {
            setValues(next)
            setFormError('')
            setErrors((errs) => Object.fromEntries(Object.entries(errs).filter(([k]) => next[k] === values[k])))
          }}
          errors={errors}
          storeAddress={settings.address}
        />

        <details className="group rounded-xl border border-slate-200 bg-white p-3" open={items.length <= 4}>
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
            Order summary · {items.length} item{items.length > 1 ? 's' : ''}
            <span className="text-xs font-medium text-brand-700 group-open:hidden">Show</span>
          </summary>
          <ul className="mt-2 divide-y divide-slate-100 text-sm">
            {items.map((l) => (
              <li key={l.key} className="flex justify-between gap-3 py-1.5">
                <span className="min-w-0">
                  <span className="block truncate">{l.product.name}</span>
                  <span className="text-xs text-slate-500">
                    {l.variant ? `${l.qty} × ${l.variant.label}` : `${formatQty(l.product, l.qty)} @ ${rateLabel(l.product)}`}
                  </span>
                </span>
                <span className="shrink-0 font-medium">{formatPrice(l.total)}</span>
              </li>
            ))}
          </ul>
        </details>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="mb-2 text-sm font-semibold">Payment</p>
          <div className="flex items-center gap-3 rounded-lg border-2 border-brand-600 bg-brand-50 p-3">
            <Banknote className="size-5 text-brand-700" />
            <div className="flex-1 text-sm">
              <p className="font-semibold">Cash on {fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</p>
              <p className="text-xs text-slate-500">Pay when you receive your order</p>
            </div>
            <span className="grid size-4 place-items-center rounded-full border-2 border-brand-600"><span className="size-2 rounded-full bg-brand-600" /></span>
          </div>
        </div>

        <BillSummary bill={bill} fulfilment={fulfilment} />

        <div className="flex gap-2 rounded-xl bg-sky-50 p-3 text-xs text-sky-900">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            We'll open WhatsApp with your order details. <strong>You must press Send in WhatsApp</strong> for the store to receive
            your order. Your order is confirmed only when the store replies.
          </p>
        </div>
      </div>

      <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white p-3 pb-safe md:mb-0">
        {formError && <p className="mb-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700" role="alert">{formError}</p>}
        <button
          onClick={placeOrder}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f9d55] px-4 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-green-900/15 active:scale-[0.99]"
        >
          <MessageCircle className="size-5" />
          PLACE ORDER ON WHATSAPP · {formatPrice(bill.total)}
        </button>
      </div>
    </div>
  )
}
