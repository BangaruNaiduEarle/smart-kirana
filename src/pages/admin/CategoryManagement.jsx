import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import Field, { inputClass } from '../../components/ui/Field'
import Sheet from '../../components/ui/Sheet'
import { useStore } from '../../context/StoreContext'

const TINTS = ['#fff1f2', '#ecfdf3', '#eff8ff', '#fefbe8', '#fef6ee', '#fdf2fa', '#f4f3ff', '#fffaeb', '#f0f9ff', '#f2f4f7']

export default function CategoryManagement() {
  const { categories, products, saveCategory, deleteCategory } = useStore()
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const countOf = (id) => products.filter((p) => p.categoryId === id).length

  function remove(c) {
    const n = countOf(c.id)
    if (n) return window.alert(`"${c.name}" has ${n} product(s). Move or delete them first.`)
    if (window.confirm(`Delete category "${c.name}"?`)) deleteCategory(c.id)
  }

  function submit(e) {
    e.preventDefault()
    const name = editing.name.trim()
    if (!name) return setError('Enter a category name.')
    if (categories.some((c) => c.id !== editing.id && c.name.toLowerCase() === name.toLowerCase()))
      return setError('A category with this name already exists.')
    saveCategory({ ...editing, name, emoji: editing.emoji.trim() || '🛒' })
    setEditing(null)
  }

  const open = (c) => {
    setError('')
    setEditing(c)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Categories</h1>
        <button
          onClick={() => open({ id: null, name: '', emoji: '🛒', color: TINTS[categories.length % TINTS.length] })}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2 text-sm font-semibold text-white"
        >
          <Plus className="size-4" /> Add category
        </button>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <span className="grid size-12 place-items-center rounded-xl text-2xl" style={{ backgroundColor: c.color }}>{c.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{c.name}</p>
              <p className="text-xs text-slate-500">{countOf(c.id)} products</p>
            </div>
            <button onClick={() => open(c)} className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label={`Edit ${c.name}`}><Pencil className="size-4" /></button>
            <button onClick={() => remove(c)} className="grid size-9 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${c.name}`}><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>

      <Sheet open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit category' : 'Add category'}>
        {editing && (
          <form onSubmit={submit} className="space-y-3 p-4">
            <div className="grid grid-cols-[1fr_80px] gap-3">
              <Field label="Name" required>
                <input className={inputClass()} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} autoFocus />
              </Field>
              <Field label="Emoji">
                <input className={`${inputClass()} text-center text-lg`} value={editing.emoji} maxLength={4} onChange={(e) => setEditing({ ...editing, emoji: e.target.value })} />
              </Field>
            </div>
            <div>
              <span className="mb-1 block text-xs font-medium text-slate-600">Tile colour</span>
              <div className="flex flex-wrap gap-2">
                {TINTS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEditing({ ...editing, color: t })}
                    className={`size-8 rounded-lg ring-1 ring-slate-200 ${editing.color === t ? 'ring-2 ring-brand-600' : ''}`}
                    style={{ backgroundColor: t }}
                    aria-label={`Colour ${t}`}
                  />
                ))}
              </div>
            </div>
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <button type="submit" className="w-full rounded-xl bg-brand-700 py-2.5 text-sm font-semibold text-white">Save category</button>
          </form>
        )}
      </Sheet>
    </div>
  )
}
