/** Labelled form field wrapper with optional error / hint text. */
export default function Field({ label, required, error, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-medium text-slate-600">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs text-rose-600">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-slate-400">{hint}</span>
      ) : null}
    </label>
  )
}

export const inputClass = (error) =>
  `w-full rounded-xl border bg-white px-3 py-2.5 text-base outline-none transition sm:text-sm focus:ring-2 ${
    error ? 'border-rose-300 focus:ring-rose-100' : 'border-slate-200 focus:border-brand-500 focus:ring-brand-100'
  }`
