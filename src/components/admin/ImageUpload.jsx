import { ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { resizeImage } from '../../utils/image'

export default function ImageUpload({ value, onChange, fallback, label = 'Upload image', size = 'size-20' }) {
  const input = useRef(null)
  const [error, setError] = useState('')
  async function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setError('')
      onChange(await resizeImage(file))
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <div className="flex items-center gap-3">
      <div className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-3xl ${size}`}>
        {value ? <img src={value} alt="" className="size-full object-cover" /> : fallback}
      </div>
      <div className="space-y-1">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50">
            <ImagePlus className="size-4" /> {value ? 'Change' : label}
          </button>
          {value && (
            <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-rose-600 hover:bg-rose-50">
              <Trash2 className="size-4" /> Remove
            </button>
          )}
        </div>
        <p className="text-xs text-slate-400">JPG/PNG, resized automatically.</p>
        {error && <p className="text-xs text-rose-600">{error}</p>}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={onFile} />
    </div>
  )
}
