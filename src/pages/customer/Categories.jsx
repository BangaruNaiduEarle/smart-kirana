import { ArrowLeft } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ProductGrid } from '../../components/customer/ProductCard'
import { useStore } from '../../context/StoreContext'

/** Category browser: vertical category rail + product grid (Instamart-style). */
export default function Categories() {
  const { categoryId } = useParams()
  const { categories, products } = useStore()
  const navigate = useNavigate()

  if (!categories.length) return <p className="p-6 text-center text-slate-500">No categories yet.</p>
  const active = categories.find((c) => c.id === categoryId)
  if (!active) return <Navigate to={`/categories/${categories[0].id}`} replace />

  const items = products
    .filter((p) => p.categoryId === active.id)
    .sort((a, b) => Number(b.available) - Number(a.available))

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-slate-200 bg-white px-2 py-2">
        <button onClick={() => navigate('/')} className="grid size-9 place-items-center rounded-full hover:bg-slate-100" aria-label="Back to home">
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold leading-tight">{active.name}</h1>
          <p className="text-xs text-slate-500">{items.length} items</p>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl">
        <aside className="no-scrollbar sticky top-[53px] h-[calc(100dvh-53px-56px)] w-[68px] shrink-0 overflow-y-auto border-r border-slate-200 bg-white sm:w-24 md:h-[calc(100dvh-53px)] md:w-44">
          {categories.map((c) => {
            const on = c.id === active.id
            return (
              <Link
                key={c.id}
                to={`/categories/${c.id}`}
                replace
                className={`relative flex flex-col items-center gap-1 px-1 py-2.5 text-center md:flex-row md:gap-2 md:px-3 md:text-left ${on ? 'bg-brand-50' : ''}`}
              >
                {on && <span className="absolute inset-y-2 right-0 w-1 rounded-l bg-brand-700" />}
                <span className="grid size-11 shrink-0 place-items-center rounded-xl text-2xl" style={{ backgroundColor: c.color }}>{c.emoji}</span>
                <span className={`text-[10.5px] leading-tight md:text-sm ${on ? 'font-bold text-brand-800' : 'text-slate-600'}`}>{c.name}</span>
              </Link>
            )
          })}
        </aside>
        <main className="min-w-0 flex-1 p-2">
          {items.length ? (
            <ProductGrid products={items} />
          ) : (
            <p className="p-8 text-center text-sm text-slate-500">No products in this category yet.</p>
          )}
        </main>
      </div>
    </>
  )
}
