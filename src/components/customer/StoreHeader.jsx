import { Clock, MapPin, Store } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

export default function StoreHeader() {
  const { settings } = useStore()
  const navCls = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white'}`
  return (
    <header className="bg-gradient-to-b from-brand-800 to-brand-700 text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 pb-2 pt-3">
        <Link to="/" className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/15">
          {settings.logo ? <img src={settings.logo} alt="" className="size-full object-cover" /> : <Store className="size-5" />}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
            {settings.storeOpen ? (
              <><Clock className="size-3" /> Delivery in {settings.deliveryEta}</>
            ) : (
              <span className="rounded bg-rose-500 px-1.5 py-px text-white">Store closed</span>
            )}
          </p>
          <h1 className="truncate text-base font-bold leading-tight">{settings.storeName}</h1>
          <p className="flex items-center gap-1 truncate text-xs text-white/80">
            <MapPin className="size-3 shrink-0" />
            <span className="truncate">{settings.area}</span>
          </p>
        </div>
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navCls}>Home</NavLink>
          <NavLink to="/categories" className={navCls}>Categories</NavLink>
          <NavLink to="/orders" className={navCls}>My Orders</NavLink>
        </nav>
      </div>
    </header>
  )
}
