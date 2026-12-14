import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

/** Horizontal, scrollable category rail. */
export default function CategoryList() {
  const { categories } = useStore()
  return (
    <div className="no-scrollbar -mx-3 flex gap-1 overflow-x-auto px-3 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-2 sm:px-0 lg:grid-cols-10">
      {categories.map((c) => (
        <Link
          key={c.id}
          to={`/categories/${c.id}`}
          className="flex w-[72px] shrink-0 flex-col items-center gap-1 rounded-xl p-1 active:bg-slate-100 sm:w-auto"
        >
          <span
            className="grid size-14 place-items-center rounded-2xl text-3xl shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)]"
            style={{ backgroundColor: c.color }}
          >
            {c.emoji}
          </span>
          <span className="line-clamp-2 text-center text-[11px] font-medium leading-tight text-slate-700">{c.name}</span>
        </Link>
      ))}
    </div>
  )
}
