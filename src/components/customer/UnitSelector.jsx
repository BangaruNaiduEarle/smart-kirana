import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import Sheet from '../ui/Sheet'
import ProductImage from '../ui/ProductImage'
import CartControl from './CartControl'
import { formatPrice } from '../../utils/format'
import { discountPercent, formatWeight, isMeasured, rateLabel } from '../../utils/pricing'

/**
 * Shows the selected unit. For multi-variant products it opens a sheet where
 * each variant can be selected and added separately (separate cart lines).
 */
export default function UnitSelector({ product, selectedId, onSelect }) {
  const [open, setOpen] = useState(false)

  if (isMeasured(product)) {
    const m = product.measure
    const min = product.pricingType === 'weight' ? formatWeight(m.minQty) : `${m.minQty} ${m.unitLabel}`
    return (
      <span className="inline-flex max-w-full items-center gap-1 truncate rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
        {rateLabel(product)}
        {m.minQty > (product.pricingType === 'weight' ? 0 : 1) && <span className="text-slate-400">· min {min}</span>}
      </span>
    )
  }

  const selected = product.variants.find((x) => x.id === selectedId) || product.variants[0]
  if (product.variants.length === 1) {
    return <span className="inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">{selected.label}</span>
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 active:bg-slate-50"
        aria-label={`Choose unit for ${product.name}, selected ${selected.label}`}
      >
        {selected.label}
        <ChevronDown className="size-3 text-brand-700" strokeWidth={3} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={product.name}>
        <div className="flex items-center gap-3 px-4 pt-3">
          <ProductImage product={product} className="size-14 rounded-xl" emojiClass="text-3xl" />
          <p className="text-sm text-slate-500">Choose a pack size. Each size is added as a separate item.</p>
        </div>
        <ul className="space-y-2 p-4">
          {product.variants.map((x) => {
            const off = discountPercent(x.price, x.mrp)
            const active = x.id === selected.id
            return (
              <li
                key={x.id}
                onClick={() => onSelect(x.id)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${active ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200'}`}
              >
                <span className={`grid size-4 shrink-0 place-items-center rounded-full border-2 ${active ? 'border-brand-600' : 'border-slate-300'}`}>
                  {active && <span className="size-2 rounded-full bg-brand-600" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{x.label}</p>
                  <p className="text-sm">
                    <span className="font-semibold">{formatPrice(x.price)}</span>
                    {off > 0 && (
                      <>
                        <span className="ml-1.5 text-xs text-slate-400 line-through">{formatPrice(x.mrp)}</span>
                        <span className="ml-1.5 text-xs font-semibold text-brand-700">{off}% off</span>
                      </>
                    )}
                  </p>
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <CartControl product={product} variantId={x.id} />
                </div>
              </li>
            )
          })}
        </ul>
      </Sheet>
    </>
  )
}
