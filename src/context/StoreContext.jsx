import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS, DEFAULT_SETTINGS, buildSampleOrders } from '../data/mockData'
import { KEYS, clearAll, load, save } from '../services/storage'

const StoreContext = createContext(null)

/** useState that persists to localStorage (prototype stand-in for an API). */
function usePersisted(key, initial) {
  const [value, setValue] = useState(() => load(key, typeof initial === 'function' ? initial() : initial))
  useEffect(() => {
    save(key, value)
  }, [key, value])
  return [value, setValue]
}

const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item'

function uniqueId(base, taken) {
  let id = slugify(base)
  let n = 2
  while (taken.includes(id)) id = `${slugify(base)}-${n++}`
  return id
}

export function StoreProvider({ children }) {
  const [products, setProducts] = usePersisted(KEYS.products, DEFAULT_PRODUCTS)
  const [categories, setCategories] = usePersisted(KEYS.categories, DEFAULT_CATEGORIES)
  const [settings, setSettings] = usePersisted(KEYS.settings, DEFAULT_SETTINGS)
  const [orders, setOrders] = usePersisted(KEYS.orders, buildSampleOrders)
  const [myOrderIds, setMyOrderIds] = usePersisted(KEYS.myOrders, [])

  // Keep other open tabs (e.g. admin + shop side by side) in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (!e.key?.startsWith('smart-kirana:')) return
      const k = e.key.replace('smart-kirana:', '')
      const val = e.newValue ? JSON.parse(e.newValue) : null
      if (!val) return
      if (k === KEYS.products) setProducts(val)
      if (k === KEYS.categories) setCategories(val)
      if (k === KEYS.settings) setSettings(val)
      if (k === KEYS.orders) setOrders(val)
      if (k === KEYS.myOrders) setMyOrderIds(val)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [setProducts, setCategories, setSettings, setOrders, setMyOrderIds])

  // Products
  const saveProduct = useCallback(
    (product) => {
      setProducts((list) => {
        if (product.id && list.some((p) => p.id === product.id)) {
          return list.map((p) => (p.id === product.id ? product : p))
        }
        return [{ ...product, id: uniqueId(product.name, list.map((p) => p.id)) }, ...list]
      })
    },
    [setProducts],
  )
  const deleteProduct = useCallback((id) => setProducts((l) => l.filter((p) => p.id !== id)), [setProducts])
  const toggleAvailability = useCallback(
    (id) => setProducts((l) => l.map((p) => (p.id === id ? { ...p, available: !p.available } : p))),
    [setProducts],
  )

  // Categories
  const saveCategory = useCallback(
    (cat) => {
      setCategories((list) => {
        if (cat.id && list.some((c) => c.id === cat.id)) return list.map((c) => (c.id === cat.id ? cat : c))
        return [...list, { ...cat, id: uniqueId(cat.name, list.map((c) => c.id)) }]
      })
    },
    [setCategories],
  )
  const deleteCategory = useCallback((id) => setCategories((l) => l.filter((c) => c.id !== id)), [setCategories])

  // Orders
  const addOrder = useCallback(
    (order) => {
      setOrders((l) => [order, ...l])
      setMyOrderIds((l) => [order.id, ...l])
    },
    [setOrders, setMyOrderIds],
  )
  const updateOrderStatus = useCallback(
    (id, status) =>
      setOrders((l) =>
        l.map((o) =>
          o.id === id && o.status !== status
            ? { ...o, status, statusHistory: [...(o.statusHistory || []), { status, at: new Date().toISOString() }] }
            : o,
        ),
      ),
    [setOrders],
  )

  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), [setSettings])

  const resetDemoData = useCallback(() => {
    clearAll()
    window.location.reload()
  }, [])

  const value = useMemo(
    () => ({
      products,
      categories,
      settings,
      orders,
      myOrderIds,
      saveProduct,
      deleteProduct,
      toggleAvailability,
      saveCategory,
      deleteCategory,
      addOrder,
      updateOrderStatus,
      updateSettings,
      resetDemoData,
    }),
    [products, categories, settings, orders, myOrderIds, saveProduct, deleteProduct, toggleAvailability,
      saveCategory, deleteCategory, addOrder, updateOrderStatus, updateSettings, resetDemoData],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
