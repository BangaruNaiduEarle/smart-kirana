/**
 * Pricing logic for the four Kirana pricing types.
 *
 *  variant / volume : product.variants = [{ id, label, price, mrp }]
 *                     cart qty = number of packs
 *  weight           : product.measure = { unitPrice (per kg), minQty, step, maxQty } (grams)
 *                     cart qty = grams
 *  piece            : product.measure = { unitPrice (per unitLabel), unitLabel, minQty, step, maxQty }
 *                     cart qty = number of pieces
 *
 * All money math is done in paise (integers) to avoid floating point drift.
 */

export const PRICING_TYPES = {
  variant: { label: 'Fixed variants', hint: 'Packs like 500 g / 1 kg / 5 kg' },
  volume: { label: 'Volume-based', hint: 'Packs like 500 ml / 1 L' },
  weight: { label: 'Weight-based (loose)', hint: 'Priced per kg, sold in gram steps' },
  piece: { label: 'Per piece', hint: 'Priced per piece / bunch' },
}

export const MAX_PACK_QTY = 20

export const isMeasured = (product) =>
  product?.pricingType === 'weight' || product?.pricingType === 'piece'

export const toPaise = (rupees) => Math.round(Number(rupees || 0) * 100)
export const fromPaise = (paise) => paise / 100

/** Sum rupee amounts safely. */
export const sumMoney = (values) => fromPaise(values.reduce((s, x) => s + toPaise(x), 0))

export function getVariant(product, variantId) {
  if (!product?.variants?.length) return null
  return product.variants.find((x) => x.id === variantId) || product.variants[0]
}

export function formatWeight(grams) {
  if (grams < 1000) return `${grams} g`
  return `${parseFloat((grams / 1000).toFixed(3))} kg`
}

function pluralise(unit, qty) {
  if (qty === 1) return unit
  if (unit.endsWith('ch') || unit.endsWith('sh')) return `${unit}es`
  return `${unit}s`
}

/** Quantity text shown in controllers and cart, e.g. "750 g", "3 pieces", "2". */
export function formatQty(product, qty) {
  if (product.pricingType === 'weight') return formatWeight(qty)
  if (product.pricingType === 'piece') return `${qty} ${pluralise(product.measure.unitLabel || 'piece', qty)}`
  return String(qty)
}

/** "₹40/kg", "₹35/piece" — only for measured products. */
export function rateLabel(product) {
  if (!isMeasured(product)) return ''
  return `₹${product.measure.unitPrice}/${product.measure.unitLabel || (product.pricingType === 'weight' ? 'kg' : 'piece')}`
}

/** Total in rupees for a given selection. */
export function lineTotal(product, variantId, qty) {
  if (!product || !qty) return 0
  if (product.pricingType === 'weight') {
    return fromPaise(Math.round((toPaise(product.measure.unitPrice) * qty) / 1000))
  }
  if (product.pricingType === 'piece') {
    return fromPaise(toPaise(product.measure.unitPrice) * qty)
  }
  const variant = getVariant(product, variantId)
  return variant ? fromPaise(toPaise(variant.price) * qty) : 0
}

/** MRP total (for strike-through), same shape as lineTotal. */
export function lineMrp(product, variantId, qty) {
  if (isMeasured(product)) return lineTotal(product, variantId, qty)
  const variant = getVariant(product, variantId)
  return variant ? fromPaise(toPaise(variant.mrp || variant.price) * qty) : 0
}

/** Starting quantity when the customer taps ADD. */
export const initialQty = (product) => (isMeasured(product) ? product.measure.minQty : 1)

/** Keeps a loose quantity inside the admin's current min/max (they may change after adding). */
export function clampQty(product, qty) {
  if (!isMeasured(product)) return qty
  return Math.min(Math.max(qty, product.measure.minQty), product.measure.maxQty)
}

export function nextQty(product, qty) {
  if (isMeasured(product)) return Math.min(clampQty(product, qty) + product.measure.step, product.measure.maxQty)
  return Math.min(qty + 1, MAX_PACK_QTY)
}

/** Returns 0 when the line should be removed. */
export function prevQty(product, qty) {
  if (isMeasured(product)) {
    const q = clampQty(product, qty) - product.measure.step
    return q < product.measure.minQty ? 0 : q
  }
  return qty - 1
}

export const isAtMax = (product, qty) =>
  isMeasured(product) ? qty >= product.measure.maxQty : qty >= MAX_PACK_QTY

/** Lowest price shown on listings ("from ₹35"). */
export function startingPrice(product) {
  if (isMeasured(product)) return lineTotal(product, null, product.measure.minQty)
  return Math.min(...product.variants.map((x) => x.price))
}

export function discountPercent(price, mrp) {
  if (!mrp || mrp <= price) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}

/** Snapshot stored with an order — never changes even if admin edits prices later. */
export function snapshotLine(product, variantId, qty) {
  const measured = isMeasured(product)
  const variant = measured ? null : getVariant(product, variantId)
  return {
    productId: product.id,
    variantId: variant?.id || null,
    name: product.name,
    emoji: product.emoji,
    pricingType: product.pricingType,
    unitLabel: measured ? rateLabel(product) : variant.label,
    unitPrice: measured ? product.measure.unitPrice : variant.price,
    qty,
    qtyLabel: measured ? formatQty(product, qty) : `${qty} × ${variant.label}`,
    lineTotal: lineTotal(product, variantId, qty),
  }
}

/** Validates admin-entered pricing; returns an error string or null. */
export function validatePricing(product) {
  if (isMeasured(product)) {
    const m = product.measure || {}
    if (!(m.unitPrice > 0)) return 'Enter a price greater than 0.'
    if (!(m.minQty > 0)) return 'Minimum quantity must be greater than 0.'
    if (!(m.step > 0)) return 'Increment must be greater than 0.'
    if (!(m.maxQty >= m.minQty)) return 'Maximum quantity must be at least the minimum.'
    if (product.pricingType === 'piece' && ![m.minQty, m.step, m.maxQty].every(Number.isInteger))
      return 'Piece quantities must be whole numbers.'
    return null
  }
  if (!product.variants?.length) return 'Add at least one unit / variant.'
  for (const x of product.variants) {
    if (!x.label?.trim()) return 'Every variant needs a unit label (e.g. 1 kg).'
    if (!(x.price > 0)) return `Enter a price for "${x.label}".`
    if (x.mrp && x.mrp < x.price) return `MRP for "${x.label}" cannot be below the selling price.`
  }
  const labels = product.variants.map((x) => x.label.trim().toLowerCase())
  if (new Set(labels).size !== labels.length) return 'Variant labels must be unique.'
  return null
}
