/**
 * Order creation and status rules.
 * An order is saved locally as "Pending" the moment the customer taps
 * PLACE ORDER ON WHATSAPP. Opening WhatsApp does NOT mean the store has
 * received or accepted it — only the admin changes the status.
 */
import { normaliseIndianMobile } from '../utils/format'
import { snapshotLine } from '../utils/pricing'

export const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready for Pickup',
  'Ready for Delivery',
  'Out for Delivery',
  'Completed',
  'Cancelled',
]

/** Statuses relevant for each fulfilment type (keeps the admin dropdown short). */
export function statusesFor(fulfilment) {
  return ORDER_STATUSES.filter((s) =>
    fulfilment === 'pickup'
      ? !['Ready for Delivery', 'Out for Delivery'].includes(s)
      : s !== 'Ready for Pickup',
  )
}

export const ACTIVE_STATUSES = ['Accepted', 'Preparing', 'Ready for Pickup', 'Ready for Delivery', 'Out for Delivery']

export const STATUS_STYLES = {
  Pending: 'bg-saffron-100 text-saffron-600',
  Accepted: 'bg-sky-100 text-sky-700',
  Preparing: 'bg-indigo-100 text-indigo-700',
  'Ready for Pickup': 'bg-violet-100 text-violet-700',
  'Ready for Delivery': 'bg-violet-100 text-violet-700',
  'Out for Delivery': 'bg-cyan-100 text-cyan-700',
  Completed: 'bg-brand-100 text-brand-800',
  Cancelled: 'bg-rose-100 text-rose-700',
}

/** Customer-facing wording — never implies the store has received the order. */
export const customerStatusLabel = (status) =>
  status === 'Pending' ? 'Awaiting store confirmation' : status

export function generateOrderId(existingIds = []) {
  const d = new Date()
  const date = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const taken = new Set(existingIds)
  let id
  do {
    id = `SK-${date}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')}`
  } while (taken.has(id))
  return id
}

/** Returns { field: message } — empty object when valid. */
export function validateCustomer(details, fulfilment) {
  const errors = {}
  if (!details.name?.trim() || details.name.trim().length < 2) errors.name = 'Enter your name'
  if (!normaliseIndianMobile(details.phone)) errors.phone = 'Enter a valid 10-digit mobile number'
  if (fulfilment === 'delivery' && (!details.address?.trim() || details.address.trim().length < 10))
    errors.address = 'Enter your complete address (house no., street, area)'
  return errors
}

/**
 * Builds the order object from resolved cart lines.
 * Prices, units and names are snapshotted so later product edits never
 * change a placed order.
 */
export function createOrder({ resolvedLines, bill, details, fulfilment, existingIds }) {
  const createdAt = new Date().toISOString()
  const customer =
    fulfilment === 'delivery'
      ? {
          name: details.name.trim(),
          phone: normaliseIndianMobile(details.phone),
          address: details.address.trim(),
          landmark: details.landmark?.trim() || '',
          instructions: details.instructions?.trim() || '',
        }
      : {
          name: details.name.trim(),
          phone: normaliseIndianMobile(details.phone),
          pickupTime: details.pickupTime?.trim() || '',
        }
  return {
    id: generateOrderId(existingIds),
    createdAt,
    status: 'Pending',
    statusHistory: [{ status: 'Pending', at: createdAt }],
    fulfilment,
    customer,
    items: resolvedLines
      .filter((l) => !l.unavailable)
      .map((l) => snapshotLine(l.product, l.variantId, l.qty)),
    subtotal: bill.subtotal,
    deliveryFee: bill.deliveryFee,
    total: bill.total,
    paymentMethod: 'Cash on Delivery',
  }
}
