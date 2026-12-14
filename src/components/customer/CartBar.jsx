import { ChevronRight, ShoppingBag } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useStore } from '../../context/StoreContext'
import { computeBill } from '../../services/cart'
import { formatPrice } from '../../utils/format'

/** Floating "View cart" bar shown while the cart has items. */
export default function CartBar() {
  const { lines, count, openDrawer } = useCart()
  const { settings } = useStore()
  const { pathname } = useLocation()
  if (!count || pathname.startsWith('/checkout') || pathname.startsWith('/order/')) return null
  const bill = computeBill(lines, settings)
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-20 px-3 pb-2 md:bottom-4">
      <button
        onClick={openDrawer}
        className="pointer-events-auto mx-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-brand-700 px-3 py-2.5 text-left text-white shadow-lg shadow-brand-900/20 active:scale-[0.99]"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-white/15"><ShoppingBag className="size-5" /></span>
        <span className="flex-1 leading-tight">
          <span className="block text-xs text-white/80">{count} item{count > 1 ? 's' : ''}</span>
          <span className="block text-sm font-bold">{formatPrice(bill.subtotal)}</span>
        </span>
        <span className="flex items-center text-sm font-semibold">View cart <ChevronRight className="size-4" /></span>
      </button>
    </div>
  )
}
