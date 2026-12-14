import { House, LayoutGrid, ReceiptText, ShoppingBag } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

export default function BottomNav() {
  const { count, openDrawer } = useCart()
  const cls = ({ isActive }) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-brand-700' : 'text-slate-500'}`
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-safe md:hidden">
      <div className="flex">
        <NavLink to="/" end className={cls}><House className="size-5" />Home</NavLink>
        <NavLink to="/categories" className={cls}><LayoutGrid className="size-5" />Categories</NavLink>
        <NavLink to="/orders" className={cls}><ReceiptText className="size-5" />Orders</NavLink>
        <button onClick={openDrawer} className="relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-slate-500">
          <ShoppingBag className="size-5" />
          Cart
          {count > 0 && (
            <span className="absolute left-1/2 top-1 ml-1.5 grid min-w-4 place-items-center rounded-full bg-saffron-500 px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </button>
      </div>
    </nav>
  )
}
