import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CategoryList from '../../components/customer/CategoryList'
import ProductCard, { ProductGrid } from '../../components/customer/ProductCard'
import PromoBanner from '../../components/customer/PromoBanner'
import StoreHeader from '../../components/customer/StoreHeader'
import { useStore } from '../../context/StoreContext'

/** Available products first, out-of-stock at the end. */
const byAvailability = (a, b) => Number(b.available) - Number(a.available)

export default function Home() {
  const { products, categories } = useStore()
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const results = useMemo(() => {
    if (!q) return []
    const catNames = Object.fromEntries(categories.map((c) => [c.id, c.name.toLowerCase()]))
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || catNames[p.categoryId]?.includes(q))
      .sort(byAvailability)
  }, [q, products, categories])

  const popular = products.filter((p) => p.popular && p.available)

  return (
    <>
      <StoreHeader />
      <div className="sticky top-0 z-20 bg-brand-700 px-3 pb-3 pt-1 shadow-sm">
        <div className="relative mx-auto max-w-6xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search "atta", "milk", "tomato"…'
            className="w-full rounded-xl border-0 bg-white py-2.5 pl-9 pr-9 text-base text-slate-900 sm:text-sm shadow-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-saffron-400"
            aria-label="Search products"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100" aria-label="Clear search">
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-5 px-3 pt-3">
        {q ? (
          <section>
            <p className="mb-2 text-sm text-slate-500">
              {results.length} result{results.length === 1 ? '' : 's'} for “{query.trim()}”
            </p>
            {results.length ? (
              <ProductGrid products={results} />
            ) : (
              <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
                No products found. Try another name or browse categories.
              </div>
            )}
          </section>
        ) : (
          <>
            <section><CategoryList /></section>
            <PromoBanner />

            {popular.length > 0 && (
              <section>
                <SectionTitle title="Popular right now" />
                <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
                  {popular.map((p) => (
                    <ProductCard key={p.id} product={p} className="w-[148px] shrink-0 sm:w-[168px]" />
                  ))}
                </div>
              </section>
            )}

            {categories.map((c) => {
              const items = products.filter((p) => p.categoryId === c.id).sort(byAvailability)
              if (!items.length) return null
              return (
                <section key={c.id}>
                  <SectionTitle title={c.name} to={`/categories/${c.id}`} />
                  <ProductGrid products={items} />
                </section>
              )
            })}
          </>
        )}
      </main>
    </>
  )
}

function SectionTitle({ title, to }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      {to && <Link to={to} className="text-xs font-semibold text-brand-700">See all</Link>}
    </div>
  )
}
