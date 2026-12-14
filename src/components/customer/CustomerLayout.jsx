import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import CartBar from './CartBar'
import CartDrawer from './CartDrawer'

export default function CustomerLayout() {
  return (
    <div className="min-h-dvh pb-[calc(140px+env(safe-area-inset-bottom))] md:pb-24">
      <Outlet />
      <CartBar />
      <BottomNav />
      <CartDrawer />
    </div>
  )
}
