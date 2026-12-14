import { Minus, Plus } from 'lucide-react'

/** [-] qty [+] control. Shown in place of ADD once an item is in the cart. */
export default function QuantityController({ label, onIncrement, onDecrement, incrementDisabled, size = 'md', className = '' }) {
  const dims = size === 'sm' ? 'h-8 min-w-[84px] text-xs' : 'h-9 min-w-[96px] text-sm'
  return (
    <div className={`flex items-center justify-between rounded-lg bg-brand-700 font-semibold text-white shadow-sm ${dims} ${className}`}>
      <button
        type="button"
        onClick={onDecrement}
        className="grid h-full w-7 place-items-center rounded-l-lg active:bg-brand-800"
        aria-label="Decrease quantity"
      >
        <Minus className="size-3.5" strokeWidth={3} />
      </button>
      <span className="px-0.5 text-center tabular-nums whitespace-nowrap" aria-live="polite">{label}</span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={incrementDisabled}
        className="grid h-full w-7 place-items-center rounded-r-lg active:bg-brand-800 disabled:opacity-40"
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" strokeWidth={3} />
      </button>
    </div>
  )
}

export function AddButton({ onClick, disabled, size = 'md', label = 'ADD', className = '' }) {
  const dims = size === 'sm' ? 'h-8 min-w-[84px] text-xs' : 'h-9 min-w-[96px] text-sm'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border border-brand-600 bg-brand-50 font-bold tracking-wide text-brand-700 shadow-sm transition active:scale-95 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 ${dims} ${className}`}
    >
      {label}
    </button>
  )
}
