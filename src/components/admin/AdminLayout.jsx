import { ExternalLink, LayoutDashboard, Package, ReceiptText, Settings, Tags } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/settings', label: 'Store Settings', icon: Settings },
]

export default function AdminLayout() {
  const { settings, orders } = useStore()
  const pending = orders.filter((o) => o.status === 'Pending').length

  const badge = (to) =>
    to === '/admin/orders' && pending > 0 ? (
      <span className="ml-auto rounded-full bg-saffron-500 px-1.5 text-[10px] font-bold text-white">{pending}</span>
    ) : null

  return (
    <div className="min-h-dvh bg-slate-100 md:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="border-b border-slate-100 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Admin</p>
          <p className="truncate font-bold">{settings.storeName}</p>
        </div>
        <nav className="flex-1 space-y-1 p-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-50'}`
              }
            >
              <Icon className="size-4" /> {label} {badge(to)}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="m-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-50">
          <ExternalLink className="size-4" /> View shop
        </Link>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile header + tabs */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white md:hidden">
          <div className="flex items-center justify-between px-3 pt-2.5">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-700">Admin</p>
              <p className="truncate text-sm font-bold">{settings.storeName}</p>
            </div>
            <Link to="/" className="flex items-center gap-1 text-xs font-medium text-slate-500"><ExternalLink className="size-3.5" /> Shop</Link>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-2 py-2">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${isActive ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'}`
                }
              >
                <Icon className="size-3.5" /> {label} {badge(to)}
              </NavLink>
            ))}
          </nav>
        </header>

        <div className="bg-saffron-50 px-4 py-1.5 text-[11px] text-saffron-600">
          Prototype: data is saved in this browser only (localStorage). Orders placed on other devices will not appear here until a backend is connected.
        </div>

        <main className="mx-auto max-w-6xl p-3 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
