import { ShoppingBag, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useStore } from '../../context/StoreContext'
import { computeBill } from '../../services/cart'
import { formatPrice } from '../../utils/format'
import { isAtMax, isMeasured, rateLabel } from '../../utils/pricing'
import ProductImage from '../ui/ProductImage'
import Sheet from '../ui/Sheet'
import BillSummary from './BillSummary'
import { compactQty } from './CartControl'
import QuantityController from './QuantityController'

export default function CartDrawer() {
  const { lines, drawerOpen, closeDrawer, increment, decrement, remove, clear } = useCart()
  const { settings } = useStore()
  const navigate = useNavigate()
  const bill = computeBill(lines, settings)
  const hasUnavailable = lines.some((l) => l.unavailable)

  const footer = lines.length ? (
    <div className="space-y-2">
      {!settings.storeOpen && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          The store is closed right now. You can keep your cart and order when it opens ({settings.openingHours}).
        </p>
      )}
      <button
        disabled={!settings.storeOpen || hasUnavailable || bill.itemCount === 0}
        onClick={() => {
          closeDrawer()
          navigate('/checkout')
        }}
        className="flex w-full items-center justify-between rounded-xl bg-brand-700 px-4 py-3 font-semibold text-white disabled:bg-slate-300"
      >
        <span>{formatPrice(bill.subtotal)} <span className="text-xs font-normal text-white/80">+ fees at checkout</span></span>
        <span>Checkout →</span>
      </button>
    </div>
  ) : null

  return (
    <Sheet open={drawerOpen} onClose={closeDrawer} title="Your cart" variant="drawer" footer={footer}>
      {lines.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-brand-50 text-brand-700"><ShoppingBag className="size-8" /></span>
          <p className="mt-3 font-semibold">Your cart is empty</p>
          <p className="text-sm text-slate-500">Add fresh groceries to get started.</p>
          <button onClick={closeDrawer} className="mt-4 rounded-xl border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-700">
            Browse products
          </button>
        </div>
      ) : (
        <div className="space-y-3 p-3">
          {bill.amountForFreeDelivery > 0 && settings.deliveryEnabled && (
            <p className="rounded-lg bg-saffron-50 px-3 py-2 text-xs font-medium text-saffron-600">
              Add {formatPrice(bill.amountForFreeDelivery)} more for free delivery
            </p>
          )}
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {lines.map((l) => (
              <li key={l.key} className={`flex gap-3 p-3 ${l.unavailable ? 'opacity-60' : ''}`}>
                <ProductImage product={l.product} className="size-14 shrink-0 rounded-lg" emojiClass="text-3xl" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium leading-tight">{l.product.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {isMeasured(l.product) ? rateLabel(l.product) : `${l.variant.label} · ${formatPrice(l.variant.price)} each`}
                  </p>
                  {l.unavailable && <p className="text-xs font-semibold text-rose-600">Out of stock – please remove</p>}
                  <button onClick={() => remove(l.key)} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600">
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                </div>
                <div className="flex flex-col items-end justify-between gap-2">
                  {!l.unavailable && (
                    <QuantityController
                      size="sm"
                      label={compactQty(l.product, l.qty)}
                      onIncrement={() => increment(l.key)}
                      onDecrement={() => decrement(l.key)}
                      incrementDisabled={isAtMax(l.product, l.qty)}
                    />
                  )}
                  <p className="text-sm font-bold">{formatPrice(l.total)}</p>
                </div>
              </li>
            ))}
          </ul>
          <BillSummary bill={bill} showDeliveryNote />
          <button onClick={clear} className="w-full py-1 text-center text-xs font-medium text-slate-500 hover:text-rose-600">
            Clear cart
          </button>
        </div>
      )}
    </Sheet>
  )
}
