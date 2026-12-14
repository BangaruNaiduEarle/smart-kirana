import { useCart } from '../../context/CartContext'
import { lineKey } from '../../services/cart'
import { formatQty, isAtMax, isMeasured } from '../../utils/pricing'
import QuantityController, { AddButton } from './QuantityController'

/** Compact quantity label: "750g", "1.25kg", "3" */
export function compactQty(product, qty) {
  if (product.pricingType === 'weight') return formatQty(product, qty).replace(' ', '')
  return String(qty)
}

/** ADD button that turns into a quantity controller for one product/variant. */
export default function CartControl({ product, variantId, size = 'sm', className = '' }) {
  const { add, increment, decrement, qtyOf } = useCart()
  const qty = qtyOf(product, variantId)
  const key = lineKey(product.id, isMeasured(product) ? null : variantId)

  if (!product.available) return <AddButton disabled size={size} label="SOLD OUT" className={className} />
  if (!qty) return <AddButton size={size} onClick={() => add(product, variantId)} className={className} />
  return (
    <QuantityController
      size={size}
      className={className}
      label={compactQty(product, qty)}
      onIncrement={() => increment(key)}
      onDecrement={() => decrement(key)}
      incrementDisabled={isAtMax(product, qty)}
    />
  )
}
