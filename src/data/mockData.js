/**
 * MOCK / DEMO DATA
 * ----------------
 * Everything in this file is sample data used to seed the frontend prototype.
 * It is copied into localStorage on first load. In production these records
 * would come from a backend API (see src/services/storage.js).
 *
 * Pricing types (see src/utils/pricing.js):
 *  - variant : fixed packs, e.g. Rice 500 g / 1 kg / 5 kg
 *  - volume  : fixed liquid packs, e.g. Milk 500 ml / 1 L
 *  - weight  : loose, priced per kg; quantity in grams (min / step / max)
 *  - piece   : priced per piece/bunch; quantity in pieces (min / step / max)
 */

export const DEFAULT_SETTINGS = {
  storeName: 'Sri Lakshmi Kirana',
  tagline: 'Fresh groceries from your neighbourhood store',
  logo: null, // data URL when uploaded by admin
  address: '12-4-56, Main Road, Near Ramalayam Temple, Ameerpet, Hyderabad 500016',
  area: 'Ameerpet, Hyderabad',
  contactPhone: '9876543210',
  whatsappNumber: '919876543210', // demo number – admin must change this
  openingHours: '7:00 AM – 10:00 PM',
  deliveryCharge: 30,
  freeDeliveryAbove: 499,
  minOrderAmount: 149, // applies to home delivery
  deliveryEnabled: true,
  pickupEnabled: true,
  storeOpen: true,
  deliveryEta: '30–45 min',
}

export const DEFAULT_CATEGORIES = [
  { id: 'fruits', name: 'Fruits', emoji: '🍎', color: '#fff1f2' },
  { id: 'vegetables', name: 'Vegetables', emoji: '🥬', color: '#ecfdf3' },
  { id: 'dairy', name: 'Dairy & Eggs', emoji: '🥛', color: '#eff8ff' },
  { id: 'rice-dals', name: 'Rice & Dals', emoji: '🍚', color: '#fefbe8' },
  { id: 'atta', name: 'Atta & Flours', emoji: '🌾', color: '#fef6ee' },
  { id: 'snacks', name: 'Snacks', emoji: '🍪', color: '#fdf2fa' },
  { id: 'beverages', name: 'Beverages', emoji: '☕', color: '#f4f3ff' },
  { id: 'oils', name: 'Oils & Ghee', emoji: '🫒', color: '#fffaeb' },
  { id: 'personal-care', name: 'Personal Care', emoji: '🧴', color: '#f0f9ff' },
  { id: 'household', name: 'Household', emoji: '🧽', color: '#f2f4f7' },
]

const v = (id, label, price, mrp) => ({ id, label, price, mrp: mrp ?? price })
const weight = (unitPrice, minQty = 250, step = 250, maxQty = 5000) => ({
  unitPrice, unitLabel: 'kg', minQty, step, maxQty,
})
const piece = (unitPrice, unitLabel = 'piece', minQty = 1, step = 1, maxQty = 20) => ({
  unitPrice, unitLabel, minQty, step, maxQty,
})

const P = (id, name, categoryId, emoji, pricingType, pricing, extra = {}) => ({
  id,
  name,
  categoryId,
  emoji,
  image: null,
  description: '',
  available: true,
  popular: false,
  pricingType,
  variants: pricingType === 'variant' || pricingType === 'volume' ? pricing : [],
  measure: pricingType === 'weight' || pricingType === 'piece' ? pricing : null,
  ...extra,
})

export const DEFAULT_PRODUCTS = [
  // Fruits
  P('banana', 'Robusta Banana', 'fruits', '🍌', 'variant', [v('6pc', '6 pcs', 36, 40), v('12pc', '12 pcs', 70, 80)], { popular: true }),
  P('apple', 'Shimla Apple', 'fruits', '🍎', 'weight', weight(180, 250, 250, 3000)),
  P('grapes', 'Green Grapes', 'fruits', '🍇', 'weight', weight(120, 250, 250, 3000)),
  P('orange', 'Nagpur Orange', 'fruits', '🍊', 'weight', weight(90, 500, 250, 5000)),
  P('coconut', 'Tender Coconut', 'fruits', '🥥', 'piece', piece(35), { popular: true }),
  P('papaya', 'Papaya', 'fruits', '🍈', 'piece', piece(55)),

  // Vegetables
  P('tomato', 'Tomato (Local)', 'vegetables', '🍅', 'weight', weight(40, 250, 250, 5000), { popular: true }),
  P('onion', 'Onion', 'vegetables', '🧅', 'weight', weight(45, 500, 500, 10000), { popular: true }),
  P('potato', 'Potato', 'vegetables', '🥔', 'weight', weight(35, 500, 500, 10000)),
  P('chilli', 'Green Chilli', 'vegetables', '🌶️', 'weight', weight(80, 100, 50, 1000)),
  P('bhindi', 'Lady Finger (Bhindi)', 'vegetables', '🫛', 'weight', weight(60, 250, 250, 3000)),
  P('coriander', 'Coriander Leaves', 'vegetables', '🌿', 'piece', piece(10, 'bunch', 1, 1, 10)),
  P('lemon', 'Lemon', 'vegetables', '🍋', 'piece', piece(5, 'piece', 4, 2, 30)),

  // Dairy
  P('milk', 'Toned Milk', 'dairy', '🥛', 'volume', [v('500ml', '500 ml', 30), v('1l', '1 L', 58)], { popular: true }),
  P('curd', 'Fresh Curd', 'dairy', '🍶', 'variant', [v('400g', '400 g', 45), v('1kg', '1 kg', 105, 110)]),
  P('paneer', 'Malai Paneer', 'dairy', '🧀', 'variant', [v('200g', '200 g', 90, 95), v('500g', '500 g', 215, 230)]),
  P('butter', 'Salted Butter', 'dairy', '🧈', 'variant', [v('100g', '100 g', 58), v('500g', '500 g', 275, 285)]),
  P('eggs', 'Farm Eggs', 'dairy', '🥚', 'variant', [v('6pc', '6 pcs', 48), v('12pc', '12 pcs', 92, 96), v('30pc', '30 pcs', 220, 240)], { popular: true }),

  // Rice & Dals
  P('sona-rice', 'Sona Masoori Rice', 'rice-dals', '🍚', 'variant', [v('500g', '500 g', 35), v('1kg', '1 kg', 68, 72), v('5kg', '5 kg', 330, 360)], { popular: true }),
  P('basmati', 'Basmati Rice', 'rice-dals', '🍙', 'variant', [v('1kg', '1 kg', 140, 160), v('5kg', '5 kg', 680, 780)]),
  P('toor-dal', 'Toor Dal', 'rice-dals', '🫘', 'variant', [v('500g', '500 g', 85), v('1kg', '1 kg', 165, 175)]),
  P('moong-dal', 'Moong Dal', 'rice-dals', '🟡', 'variant', [v('500g', '500 g', 70), v('1kg', '1 kg', 135, 145)]),
  P('chana-dal', 'Chana Dal', 'rice-dals', '🟠', 'variant', [v('500g', '500 g', 55), v('1kg', '1 kg', 105)]),

  // Atta
  P('atta', 'Whole Wheat Atta', 'atta', '🌾', 'variant', [v('1kg', '1 kg', 55), v('5kg', '5 kg', 250, 275), v('10kg', '10 kg', 480, 540)], { popular: true }),
  P('besan', 'Besan (Gram Flour)', 'atta', '🥣', 'variant', [v('500g', '500 g', 60), v('1kg', '1 kg', 115)]),
  P('rava', 'Bombay Rava (Sooji)', 'atta', '🍘', 'variant', [v('500g', '500 g', 32), v('1kg', '1 kg', 60)]),

  // Snacks
  P('bhujia', 'Aloo Bhujia', 'snacks', '🥨', 'variant', [v('200g', '200 g', 55), v('400g', '400 g', 105, 110)]),
  P('marie', 'Marie Biscuits', 'snacks', '🍪', 'variant', [v('250g', '250 g', 35), v('pack3', 'Pack of 3', 99, 105)]),
  P('chips', 'Classic Salted Chips', 'snacks', '🥔', 'variant', [v('52g', '52 g', 20), v('90g', '90 g', 35)]),
  P('peanuts', 'Masala Peanuts', 'snacks', '🥜', 'variant', [v('200g', '200 g', 45)]),

  // Beverages
  P('tea', 'Premium Tea Powder', 'beverages', '🍵', 'variant', [v('250g', '250 g', 130), v('500g', '500 g', 250, 270), v('1kg', '1 kg', 480, 520)], { popular: true }),
  P('coffee', 'Filter Coffee Powder', 'beverages', '☕', 'variant', [v('200g', '200 g', 120), v('500g', '500 g', 290, 300)]),
  P('mango-drink', 'Mango Drink', 'beverages', '🧃', 'volume', [v('600ml', '600 ml', 35), v('1.2l', '1.2 L', 65, 70)]),

  // Oils
  P('sunflower', 'Refined Sunflower Oil', 'oils', '🌻', 'volume', [v('1l', '1 L', 155, 170), v('5l', '5 L', 740, 820)]),
  P('groundnut', 'Groundnut Oil', 'oils', '🥜', 'volume', [v('1l', '1 L', 190), v('5l', '5 L', 920, 980)], { emoji: '🫙' }),
  P('ghee', 'Pure Cow Ghee', 'oils', '🧈', 'volume', [v('500ml', '500 ml', 320, 340), v('1l', '1 L', 620, 660)], { emoji: '🍯' }),

  // Personal care
  P('neem-soap', 'Neem Bath Soap', 'personal-care', '🧼', 'variant', [v('100g', '100 g', 30), v('pack4', 'Pack of 4', 110, 120)]),
  P('toothpaste', 'Herbal Toothpaste', 'personal-care', '🪥', 'variant', [v('150g', '150 g', 95, 99)]),
  P('hair-oil', 'Coconut Hair Oil', 'personal-care', '🥥', 'volume', [v('200ml', '200 ml', 85), v('500ml', '500 ml', 190, 210)], { emoji: '🧴' }),

  // Household
  P('detergent', 'Detergent Powder', 'household', '🫧', 'variant', [v('1kg', '1 kg', 120), v('4kg', '4 kg', 450, 499)]),
  P('dishwash', 'Dishwash Bar', 'household', '🧽', 'variant', [v('200g', '200 g', 22), v('pack3', 'Pack of 3', 60, 66)]),
  P('floor-cleaner', 'Floor Cleaner', 'household', '🧴', 'volume', [v('500ml', '500 ml', 99), v('1l', '1 L', 185, 199)], { emoji: '🪣' }),
]

/** A few sample orders so the admin dashboard is not empty on first run. */
export function buildSampleOrders() {
  const now = Date.now()
  const h = 3600 * 1000
  const mk = (id, hoursAgo, status, fulfilment, customer, items, deliveryFee) => {
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0)
    const createdAt = new Date(now - hoursAgo * h).toISOString()
    return {
      id,
      isDemo: true,
      createdAt,
      status,
      statusHistory: [{ status, at: createdAt }],
      fulfilment,
      customer,
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      paymentMethod: 'Cash on Delivery',
    }
  }
  const item = (productId, name, emoji, pricingType, unitLabel, unitPrice, qty, qtyLabel, lineTotal) => ({
    productId, name, emoji, pricingType, unitLabel, unitPrice, qty, qtyLabel, lineTotal,
  })
  return [
    mk('SK-DEMO-1001', 0.5, 'Pending', 'delivery',
      { name: 'Priya Sharma', phone: '9123456780', address: 'Flat 302, Sai Residency, SR Nagar', landmark: 'Opp. Metro pillar 1120', instructions: 'Ring the bell once' },
      [
        item('sona-rice', 'Sona Masoori Rice', '🍚', 'variant', '5 kg', 330, 1, '1 × 5 kg', 330),
        item('tomato', 'Tomato (Local)', '🍅', 'weight', '₹40/kg', 40, 750, '750 g', 30),
        item('milk', 'Toned Milk', '🥛', 'volume', '1 L', 58, 2, '2 × 1 L', 116),
      ], 0),
    mk('SK-DEMO-1002', 3, 'Preparing', 'pickup',
      { name: 'Ravi Kumar', phone: '9988776655', pickupTime: 'Today 6:30 PM' },
      [
        item('atta', 'Whole Wheat Atta', '🌾', 'variant', '5 kg', 250, 1, '1 × 5 kg', 250),
        item('coconut', 'Tender Coconut', '🥥', 'piece', '₹35/piece', 35, 2, '2 pieces', 70),
      ], 0),
    mk('SK-DEMO-1003', 26, 'Completed', 'delivery',
      { name: 'Anitha Reddy', phone: '9012345678', address: 'H.No 8-2-11, Balkampet Road', landmark: 'Near Yellamma Temple', instructions: '' },
      [
        item('toor-dal', 'Toor Dal', '🫘', 'variant', '1 kg', 165, 1, '1 × 1 kg', 165),
        item('onion', 'Onion', '🧅', 'weight', '₹45/kg', 45, 2000, '2 kg', 90),
      ], 30),
  ]
}
