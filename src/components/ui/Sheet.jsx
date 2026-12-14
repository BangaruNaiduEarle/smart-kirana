import { X } from 'lucide-react'
import { useEffect } from 'react'

/**
 * Bottom sheet on mobile, centred dialog (or right drawer) on larger screens.
 * variant: 'dialog' | 'drawer'
 */
export default function Sheet({ open, onClose, title, children, footer, variant = 'dialog', wide = false }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  const panel =
    variant === 'drawer'
      ? 'sm:inset-y-0 sm:right-0 sm:left-auto sm:top-0 sm:h-full sm:w-[420px] sm:max-h-none sm:rounded-none'
      : `sm:left-1/2 sm:top-1/2 sm:bottom-auto sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'} sm:rounded-2xl`

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-slate-900/50 animate-fade-in" onClick={onClose} />
      <div
        className={`absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-2xl bg-white shadow-xl animate-slide-up sm:animate-fade-in ${panel}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            className="-mr-1 grid size-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="border-t border-slate-100 p-3 pb-safe">{footer}</div>}
      </div>
    </div>
  )
}
