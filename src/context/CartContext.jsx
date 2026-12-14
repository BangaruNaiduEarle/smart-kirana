import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { addLine, decrementLine, incrementLine, lineKey, removeLine, resolveLines } from '../services/cart'
import { KEYS, load, save } from '../services/storage'
import { clampQty, isMeasured } from '../utils/pricing'
import { useStore } from './StoreContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { products } = useStore()
  const [lines, setLines] = useState(() => load(KEYS.cart, []))
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    save(KEYS.cart, lines)
  }, [lines])

  const resolved = useMemo(() => resolveLines(lines, products), [lines, products])
  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

  const add = useCallback((product, variantId) => setLines((l) => addLine(l, product, variantId)), [])
  const increment = useCallback(
    (key) => setLines((l) => {
      const line = l.find((x) => x.key === key)
      const product = line && productById.get(line.productId)
      return product ? incrementLine(l, key, product) : l
    }),
    [productById],
  )
  const decrement = useCallback(
    (key) => setLines((l) => {
      const line = l.find((x) => x.key === key)
      const product = line && productById.get(line.productId)
      return product ? decrementLine(l, key, product) : removeLine(l, key)
    }),
    [productById],
  )
  const remove = useCallback((key) => setLines((l) => removeLine(l, key)), [])
  const clear = useCallback(() => setLines([]), [])

  /** Quantity of a product/variant currently in the cart (0 if none). */
  const qtyOf = useCallback(
    (product, variantId) => {
      const key = lineKey(product.id, isMeasured(product) ? null : variantId)
      const qty = lines.find((l) => l.key === key)?.qty || 0
      return qty ? clampQty(product, qty) : 0
    },
    [lines],
  )

  const value = useMemo(
    () => ({
      lines: resolved,
      count: resolved.length,
      add, increment, decrement, remove, clear, qtyOf,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
    }),
    [resolved, add, increment, decrement, remove, clear, qtyOf, drawerOpen],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
