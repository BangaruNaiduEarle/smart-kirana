import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../utils/format'
import { PRICING_TYPES, formatWeight, lineTotal, validatePricing } from '../../utils/pricing'
import Field, { inputClass } from '../ui/Field'
import Toggle from '../ui/Toggle'
import ImageUpload from './ImageUpload'

const newVariantId = () => `v-${Math.random().toString(36).slice(2, 8)}`
const num = (v) => (v === '' ? '' : Number(v))

const DEFAULT_MEASURE = {
  weight: { unitPrice: '', unitLabel: 'kg', minQty: 250, step: 250, maxQty: 5000 },
  piece: { unitPrice: '', unitLabel: 'piece', minQty: 1, step: 1, maxQty: 20 },
}

export function blankProduct(categoryId) {
  return {
    id: null,
    name: '',
    categoryId,
    emoji: '🛍️',
    image: null,
    description: '',
    available: true,
    popular: false,
    pricingType: 'variant',
    variants: [{ id: newVariantId(), label: '', price: '', mrp: '' }],
    measure: null,
  }
}

export default function ProductForm({ initial, onSaved, onCancel }) {
  const { categories, saveProduct } = useStore()
  const [p, setP] = useState(initial)
  const [error, setError] = useState('')
  const set = (patch) => setP((x) => ({ ...x, ...patch }))

  function changeType(type) {
    if (type === p.pricingType) return
    const measured = type === 'weight' || type === 'piece'
    set({
      pricingType: type,
      variants: measured ? [] : p.variants.length ? p.variants : [{ id: newVariantId(), label: '', price: '', mrp: '' }],
      measure: measured ? { ...DEFAULT_MEASURE[type], unitPrice: p.measure?.unitPrice ?? '' } : null,
    })
  }

  const setVariant = (i, patch) => set({ variants: p.variants.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  const setMeasure = (patch) => set({ measure: { ...p.measure, ...patch } })

  function submit(e) {
    e.preventDefault()
    if (!p.name.trim()) return setError('Enter a product name.')
    if (!p.categoryId) return setError('Choose a category.')
    const cleaned = {
      ...p,
      name: p.name.trim(),
      variants: p.variants.map((x) => ({ ...x, label: x.label.trim(), mrp: x.mrp === '' || !x.mrp ? x.price : x.mrp })),
    }
    const err = validatePricing(cleaned)
    if (err) return setError(err)
    saveProduct(cleaned)
    onSaved()
  }

  const measured = p.pricingType === 'weight' || p.pricingType === 'piece'
  const unitHint = p.pricingType === 'volume' ? 'e.g. 500 ml' : 'e.g. 1 kg'

  return (
    <form onSubmit={submit} className="space-y-4 p-4">
      <ImageUpload value={p.image} onChange={(image) => set({ image })} fallback={p.emoji} label="Upload photo" />

      <div className="grid gap-3 sm:grid-cols-[1fr_88px]">
        <Field label="Product name" required>
          <input className={inputClass()} value={p.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Sona Masoori Rice" />
        </Field>
        <Field label="Emoji" hint="Shown if no photo">
          <input className={`${inputClass()} text-center text-lg`} value={p.emoji} onChange={(e) => set({ emoji: e.target.value })} maxLength={4} />
        </Field>
      </div>

      <Field label="Category" required>
        <select className={inputClass()} value={p.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
          ))}
        </select>
      </Field>

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex items-center gap-2 text-sm"><Toggle checked={p.available} onChange={(available) => set({ available })} label="Available" /> Available (in stock)</label>
        <label className="flex items-center gap-2 text-sm"><Toggle checked={p.popular} onChange={(popular) => set({ popular })} label="Popular" /> Show in “Popular”</label>
      </div>

      <fieldset>
        <legend className="mb-1 text-xs font-medium text-slate-600">Pricing type</legend>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(PRICING_TYPES).map(([id, t]) => (
            <button
              key={id}
              type="button"
              onClick={() => changeType(id)}
              className={`rounded-lg border-2 p-2 text-left ${p.pricingType === id ? 'border-brand-600 bg-brand-50' : 'border-slate-200'}`}
            >
              <span className="block text-sm font-semibold">{t.label}</span>
              <span className="block text-[11px] text-slate-500">{t.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {measured ? (
        <div className="space-y-3 rounded-xl bg-slate-50 p-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={`Price per ${p.measure.unitLabel || 'unit'} (₹)`} required>
              <input type="number" min="0" step="0.5" inputMode="decimal" className={inputClass()} value={p.measure.unitPrice} onChange={(e) => setMeasure({ unitPrice: num(e.target.value) })} />
            </Field>
            {p.pricingType === 'piece' ? (
              <Field label="Unit name" hint="piece, bunch, dozen…">
                <input className={inputClass()} value={p.measure.unitLabel} onChange={(e) => setMeasure({ unitLabel: e.target.value })} />
              </Field>
            ) : (
              <Field label="Priced per"><input className={inputClass()} value="kg" disabled /></Field>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ['minQty', 'Minimum'],
              ['step', 'Increment'],
              ['maxQty', 'Maximum'],
            ].map(([k, label]) => (
              <Field key={k} label={`${label} ${p.pricingType === 'weight' ? '(g)' : ''}`}>
                <input type="number" min="1" inputMode="numeric" className={inputClass()} value={p.measure[k]} onChange={(e) => setMeasure({ [k]: num(e.target.value) })} />
              </Field>
            ))}
          </div>
          {p.measure.unitPrice > 0 && p.measure.minQty > 0 && (
            <p className="text-xs text-slate-500">
              Customers start at{' '}
              <strong>
                {p.pricingType === 'weight' ? formatWeight(p.measure.minQty) : `${p.measure.minQty} ${p.measure.unitLabel}`} ={' '}
                {formatPrice(lineTotal(p, null, p.measure.minQty))}
              </strong>{' '}
              and change by {p.pricingType === 'weight' ? formatWeight(p.measure.step || 0) : p.measure.step}.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2 rounded-xl bg-slate-50 p-3">
          <div className="grid grid-cols-[1fr_1fr_1fr_32px] gap-2 text-xs font-medium text-slate-600">
            <span>Unit</span><span>Price (₹)</span><span>MRP (₹)</span><span />
          </div>
          {p.variants.map((x, i) => (
            <div key={x.id} className="grid grid-cols-[1fr_1fr_1fr_32px] items-center gap-2">
              <input className={inputClass()} value={x.label} onChange={(e) => setVariant(i, { label: e.target.value })} placeholder={unitHint} />
              <input type="number" min="0" step="0.5" inputMode="decimal" className={inputClass()} value={x.price} onChange={(e) => setVariant(i, { price: num(e.target.value) })} />
              <input type="number" min="0" step="0.5" inputMode="decimal" className={inputClass()} value={x.mrp} onChange={(e) => setVariant(i, { mrp: num(e.target.value) })} placeholder="optional" />
              <button
                type="button"
                disabled={p.variants.length === 1}
                onClick={() => set({ variants: p.variants.filter((_, j) => j !== i) })}
                className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                aria-label="Remove variant"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ variants: [...p.variants, { id: newVariantId(), label: '', price: '', mrp: '' }] })}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700"
          >
            <Plus className="size-4" /> Add unit
          </button>
        </div>
      )}

      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">{error}</p>}

      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold">Cancel</button>
        <button type="submit" className="flex-1 rounded-xl bg-brand-700 py-2.5 text-sm font-semibold text-white">Save product</button>
      </div>
    </form>
  )
}
