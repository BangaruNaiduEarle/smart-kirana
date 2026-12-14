import { Truck } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../utils/format'

export default function PromoBanner() {
  const { settings } = useStore()
  const free = Number(settings.freeDeliveryAbove) > 0
  return (
    <div className="relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-saffron-500 to-saffron-400 px-4 py-3 text-white">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/85">Fresh every morning</p>
        <p className="text-base font-bold leading-snug">
          {free && settings.deliveryEnabled ? `Free delivery above ${formatPrice(settings.freeDeliveryAbove)}` : 'Daily essentials at local prices'}
        </p>
        <p className="text-xs text-white/90">Order on WhatsApp · Pay cash on delivery</p>
      </div>
      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-white/20">
        <Truck className="size-6" />
      </div>
      <span className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-white/10" />
    </div>
  )
}
