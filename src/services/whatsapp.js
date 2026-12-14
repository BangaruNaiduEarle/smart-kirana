/**
 * WhatsApp helpers using public wa.me links.
 * These only OPEN WhatsApp with a pre-filled message. The customer (or admin)
 * must still press Send — nothing is delivered automatically.
 */
import { digitsOnly, formatDateTime, formatPrice } from '../utils/format'

export function waLink(phoneWithCountryCode, message) {
  return `https://wa.me/${digitsOnly(phoneWithCountryCode)}?text=${encodeURIComponent(message)}`
}

/** Customer numbers are stored as 10 digits; wa.me needs the country code. */
export const indianWaNumber = (tenDigits) => `91${digitsOnly(tenDigits).slice(-10)}`

export function buildOrderMessage(order, settings) {
  const isDelivery = order.fulfilment === 'delivery'
  const c = order.customer
  const lines = [
    `🛒 *New Order – ${settings.storeName}*`,
    `Order ID: *${order.id}*`,
    `Date: ${formatDateTime(order.createdAt)}`,
    '',
    `*Customer:* ${c.name}`,
    `*Phone:* ${c.phone}`,
    `*Type:* ${isDelivery ? '🚚 Home Delivery' : '🏪 Store Pickup'}`,
  ]
  if (isDelivery) {
    lines.push(`*Address:* ${c.address}`)
    if (c.landmark) lines.push(`*Landmark:* ${c.landmark}`)
    if (c.instructions) lines.push(`*Instructions:* ${c.instructions}`)
  } else {
    lines.push(`*Pickup time:* ${c.pickupTime || 'Not specified'}`)
    lines.push(`*Pickup from:* ${settings.address}`)
  }

  lines.push('', '*Items:*')
  order.items.forEach((it, i) => {
    const detail =
      it.pricingType === 'weight' || it.pricingType === 'piece'
        ? `${it.qtyLabel} @ ${it.unitLabel}`
        : `${it.unitLabel} × ${it.qty}`
    lines.push(`${i + 1}. ${it.name} – ${detail} = ${formatPrice(it.lineTotal)}`)
  })

  lines.push(
    '',
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Delivery fee: ${order.deliveryFee ? formatPrice(order.deliveryFee) : 'FREE'}`,
    `*Grand total: ${formatPrice(order.total)}*`,
    '',
    `Payment: ${order.paymentMethod}`,
    '',
    'Please confirm my order. Thank you!',
  )
  return lines.join('\n')
}

/** Message the admin can send to a customer about their order. */
export function buildCustomerUpdateMessage(order, settings) {
  return [
    `Hi ${order.customer.name}, this is ${settings.storeName}.`,
    `Update on your order *${order.id}* (${formatPrice(order.total)}):`,
    `Status: *${order.status}*`,
  ].join('\n')
}
