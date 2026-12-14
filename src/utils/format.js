/** ₹ formatting: whole rupees without decimals, otherwise two decimals. */
export function formatPrice(amount) {
  const n = Number(amount || 0)
  return `₹${n.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** Strips everything except digits. */
export const digitsOnly = (s) => String(s || '').replace(/\D/g, '')

/** Indian 10-digit mobile, optionally prefixed with +91 / 91 / 0. */
export function normaliseIndianMobile(input) {
  let d = digitsOnly(input)
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9]\d{9}$/.test(d) ? d : null
}
