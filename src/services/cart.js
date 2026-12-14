/**
 * Pure cart functions. A cart line stores only references + quantity:
 *   { key, productId, variantId, qty }
 * Prices are always resolved from the current product list, and are
 * snapshotted only when an order is created.
 *
 * Each variant gets its own line (key = productId:variantId), so
 * "Rice 1 kg" and "Rice 5 kg" are separate cart entries.
 */
import { clampQty, getVariant, initialQty, isMeasured, lineMrp, lineTotal, nextQty, prevQty, sumMoney } from '../utils/pricing'

export const lineKey = (productId, variantId) => `${productId}:${variantId || 'loose'}`

export function addLine(lines, product, variantId) {
  const vid = isMeasured(product) ? null : getVariant(product, variantId)?.id
  const key = lineKey(product.id, vid)
  if (lines.some((l) => l.key === key)) return incrementLine(lines, key, product)
  return [...lines, { key, productId: product.id, variantId: vid, qty: initialQty(product) }]
}

export function incrementLine(lines, key, product) {
  return lines.map((l) => (l.key === key ? { ...l, qty: nextQty(product, l.qty) } : l))
}

export function decrementLine(lines, key, product) {
  return lines
    .map((l) => (l.key === key ? { ...l, qty: prevQty(product, l.qty) } : l))
    .filter((l) => l.qty > 0)
}

export const removeLine = (lines, key) => lines.filter((l) => l.key !== key)

/**
 * Joins cart lines with live product data. Lines whose product was deleted
 * or whose variant no longer exists are dropped; unavailable products are
 * flagged so the UI can ask the customer to remove them.
 */
export function resolveLines(lines, products) {
  const byId = new Map(products.map((p) => [p.id, p]))
  return lines
    .map((l) => {
      const product = byId.get(l.productId)
      if (!product) return null
      if (!isMeasured(product) && !product.variants.some((x) => x.id === l.variantId)) return null
      if (isMeasured(product) && l.variantId) return null
      // Admin may have changed min/max since the item was added.
      const qty = clampQty(product, l.qty)
      return {
        ...l,
        qty,
        product,
        variant: isMeasured(product) ? null : getVariant(product, l.variantId),
        total: lineTotal(product, l.variantId, qty),
        mrpTotal: lineMrp(product, l.variantId, qty),
        unavailable: !product.available,
      }
    })
    .filter(Boolean)
}

/** Bill for the resolved cart. fulfilment: 'delivery' | 'pickup'. */
export function computeBill(resolved, settings, fulfilment = 'delivery') {
  const billable = resolved.filter((l) => !l.unavailable)
  const subtotal = sumMoney(billable.map((l) => l.total))
  const mrpTotal = sumMoney(billable.map((l) => l.mrpTotal))
  const freeAbove = Number(settings.freeDeliveryAbove) || 0
  const qualifiesFree = freeAbove > 0 && subtotal >= freeAbove
  const deliveryFee =
    fulfilment === 'pickup' || subtotal === 0 || qualifiesFree ? 0 : Number(settings.deliveryCharge) || 0
  const minOrder = Number(settings.minOrderAmount) || 0
  return {
    itemCount: billable.length,
    subtotal,
    savings: sumMoney([mrpTotal, -subtotal]),
    deliveryFee,
    total: sumMoney([subtotal, deliveryFee]),
    amountForFreeDelivery: freeAbove > 0 && !qualifiesFree ? sumMoney([freeAbove, -subtotal]) : 0,
    belowMinimum: fulfilment === 'delivery' && subtotal < minOrder,
    minOrder,
  }
}
