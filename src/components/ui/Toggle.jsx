export default function Toggle({ checked, onChange, label, size = 'md' }) {
  const s = size === 'sm' ? { w: 'w-9 h-5', k: 'size-4', on: 'translate-x-4' } : { w: 'w-11 h-6', k: 'size-5', on: 'translate-x-5' }
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors ${s.w} ${checked ? 'bg-brand-600' : 'bg-slate-300'}`}
    >
      <span className={`${s.k} rounded-full bg-white shadow transition-transform ${checked ? s.on : 'translate-x-0'}`} />
    </button>
  )
}
