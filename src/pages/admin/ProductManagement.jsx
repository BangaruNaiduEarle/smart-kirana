import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import ProductForm, { blankProduct } from '../../components/admin/ProductForm'
import ProductImage from '../../components/ui/ProductImage'
import Sheet from '../../components/ui/Sheet'
import Toggle from '../../components/ui/Toggle'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../utils/format'
import { PRICING_TYPES, isMeasured, rateLabel } from '../../utils/pricing'

function priceSummary(p) {
  if (isMeasured(p)) return rateLabel(p)
  return p.variants.map((x) => `${x.label} ${formatPrice(x.price)}`).join(' · ')
}

export default function ProductManagement() {
  const { products, categories, toggleAvailability, deleteProduct } = useStore()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [editing, setEditing] = useState(null)

  const catName = Object.fromEntries(categories.map((c) => [c.id, c.name]))
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => (cat === 'all' || p.categoryId === cat) && (!q || p.name.toLowerCase().includes(q)))
  }, [products, query, cat])

  function remove(p) {
    if (window.confirm(`Delete "${p.name}"? This cannot be undone. Past orders keep their copy of the item.`)) deleteProduct(p.id)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Products <span className="text-base font-medium text-slate-400">{products.length}</span></h1>
        <button
          onClick={() => setEditing(blankProduct(cat !== 'all' ? cat : categories[0]?.id))}
          disabled={!categories.length}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2 text-sm font-semibold text-white disabled:bg-slate-300"
        >
          <Plus className="size-4" /> Add product
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 && <li className="p-8 text-center text-sm text-slate-500">No products found.</li>}
        {filtered.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <ProductImage product={p} className={`size-12 shrink-0 rounded-lg ${p.available ? '' : 'opacity-50 grayscale'}`} emojiClass="text-2xl" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 truncate text-sm font-semibold">
                {p.name}
                {p.popular && <Star className="size-3.5 shrink-0 fill-saffron-400 text-saffron-400" aria-label="Popular" />}
              </p>
              <p className="truncate text-xs text-slate-500">{catName[p.categoryId] || 'Uncategorised'} · {PRICING_TYPES[p.pricingType].label}</p>
              <p className="truncate text-xs text-slate-700">{priceSummary(p)}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <div className="flex flex-col items-center gap-0.5 px-1">
                <Toggle size="sm" checked={p.available} onChange={() => toggleAvailability(p.id)} label={`${p.name} available`} />
                <span className={`text-[10px] ${p.available ? 'text-brand-700' : 'text-slate-400'}`}>{p.available ? 'In stock' : 'Off'}</span>
              </div>
              <button onClick={() => setEditing(p)} className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label={`Edit ${p.name}`}>
                <Pencil className="size-4" />
              </button>
              <button onClick={() => remove(p)} className="grid size-9 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${p.name}`}>
                <Trash2 className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <Sheet open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit product' : 'Add product'} wide>
        {editing && <ProductForm key={editing.id || 'new'} initial={editing} onSaved={() => setEditing(null)} onCancel={() => setEditing(null)} />}
      </Sheet>
    </div>
  )
}
