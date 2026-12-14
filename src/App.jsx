import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from './components/admin/AdminLayout'
import CustomerLayout from './components/customer/CustomerLayout'
import { CartProvider } from './context/CartContext'
import { StoreProvider } from './context/StoreContext'
import AdminDashboard from './pages/admin/AdminDashboard'
import CategoryManagement from './pages/admin/CategoryManagement'
import OrdersManagement from './pages/admin/OrdersManagement'
import ProductManagement from './pages/admin/ProductManagement'
import StoreSettings from './pages/admin/StoreSettings'
import Categories from './pages/customer/Categories'
import Checkout from './pages/customer/Checkout'
import Home from './pages/customer/Home'
import MyOrders from './pages/customer/MyOrders'
import OrderConfirmation from './pages/customer/OrderConfirmation'

export default function App() {
  return (
    <StoreProvider>
      <CartProvider>
        {/* HashRouter works on any static host without server rewrites. */}
        <HashRouter>
          <Routes>
            <Route element={<CustomerLayout />}>
              <Route index element={<Home />} />
              <Route path="categories" element={<Categories />} />
              <Route path="categories/:categoryId" element={<Categories />} />
              <Route path="orders" element={<MyOrders />} />
            </Route>
            <Route path="checkout" element={<Checkout />} />
            <Route path="order/:orderId" element={<OrderConfirmation />} />

            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="orders" element={<OrdersManagement />} />
              <Route path="products" element={<ProductManagement />} />
              <Route path="categories" element={<CategoryManagement />} />
              <Route path="settings" element={<StoreSettings />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </CartProvider>
    </StoreProvider>
  )
}
