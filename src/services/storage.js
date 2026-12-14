/**
 * Persistence layer — PROTOTYPE ONLY.
 *
 * Data lives in this browser's localStorage, so it is not shared between
 * devices: an order placed on a customer's phone will NOT appear on the
 * admin's laptop. To go live, replace these functions with calls to a
 * backend API; the contexts only depend on load/save.
 */

const PREFIX = 'smart-kirana:'

export const KEYS = {
  products: 'products',
  categories: 'categories',
  settings: 'settings',
  orders: 'orders',
  cart: 'cart',
  myOrders: 'my-orders',
  customer: 'customer-details',
}

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch (err) {
    // Usually QuotaExceededError (too many uploaded images).
    console.error('Could not save', key, err)
    return false
  }
}

export function clearAll() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(PREFIX + k))
}
