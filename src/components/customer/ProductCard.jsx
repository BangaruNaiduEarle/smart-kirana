import { useState } from 'react'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
import { discountPercent, isMeasured, lineTotal } from '../../utils/pricing'
import ProductImage from '../ui/ProductImage'
import CartControl from './CartControl'
import UnitSelector from './UnitSelector'

export default function ProductCard({ product, className = '' }) {
  const { qtyOf } = useCart()
  const measured = isMeasured(product)
  const [variantId, setVariantId] = useState(() => product.variants?.[0]?.id ?? null)

  let price
  let mrp
  let activeVariantId = null
  if (measured) {
    // Show the price for the quantity in the cart (or the minimum) so it updates live.
    const qty = qtyOf(product) || product.measure.minQty
    price = lineTotal(product, null, qty)
    mrp = price
  } else {
    const variant = product.variants.find((x) => x.id === variantId) || product.variants[0]
    activeVariantId = variant.id
    price = variant.price
    mrp = variant.mrp
  }
  const off = discountPercent(price, mrp)

  return (
    <article className={`flex flex-col rounded-xl border border-slate-200/80 bg-white p-2 ${className}`}>
      <div className="relative">
        <ProductImage
          product={product}
          className={`aspect-[5/4] w-full rounded-lg ${product.available ? '' : 'opacity-50 grayscale'}`}
        />
        {off > 0 && product.available && (
          <span className="absolute left-1 top-1 rounded-md bg-brand-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {off}% OFF
          </span>
        )}
        {!product.available && (
          <span className="absolute inset-x-1 bottom-1 rounded-md bg-slate-800/80 py-0.5 text-center text-[10px] font-semibold text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="@container mt-1.5 flex min-h-0 flex-1 flex-col">
        <h3 className="line-clamp-2 min-h-[2.5em] text-[13px] font-medium leading-tight text-slate-800">{product.name}</h3>
        <div className="mt-1">
          <UnitSelector product={product} selectedId={activeVariantId} onSelect={setVariantId} />
        </div>
        <div className="mt-auto flex flex-col gap-1.5 pt-2 @[8rem]:flex-row @[8rem]:items-end @[8rem]:justify-between @[8rem]:gap-1">
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-bold text-slate-900">{formatPrice(price)}</p>
            {off > 0 && <p className="text-[11px] text-slate-400 line-through">{formatPrice(mrp)}</p>}
          </div>
          <CartControl product={product} variantId={activeVariantId} className="w-full @[8rem]:w-auto" />
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
