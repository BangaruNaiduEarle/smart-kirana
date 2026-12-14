import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import ImageUpload from '../../components/admin/ImageUpload'
import Field, { inputClass } from '../../components/ui/Field'
import Toggle from '../../components/ui/Toggle'
import { useStore } from '../../context/StoreContext'
import { digitsOnly, normaliseIndianMobile } from '../../utils/format'

export default function StoreSettings() {
  const { settings, updateSettings, resetDemoData } = useStore()
  const [form, setForm] = useState(settings)
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const set = (k) => (e) => {
    setSaved(false)
    setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }))
  }

  function submit(e) {
    e.preventDefault()
    const errs = {}
    if (!form.storeName.trim()) errs.storeName = 'Required'
    if (!form.address.trim()) errs.address = 'Required'
    const wa = digitsOnly(form.whatsappNumber)
    if (wa.length < 11 || wa.length > 15) errs.whatsappNumber = 'Enter the full number with country code, e.g. 919876543210'
    if (!normaliseIndianMobile(form.contactPhone)) errs.contactPhone = 'Enter a valid 10-digit mobile number'
    for (const k of ['deliveryCharge', 'freeDeliveryAbove', 'minOrderAmount']) {
      if (form[k] === '' || Number(form[k]) < 0 || Number.isNaN(Number(form[k]))) errs[k] = 'Enter 0 or more'
    }
    setErrors(errs)
    if (Object.keys(errs).length) return
    updateSettings({
      ...form,
      storeName: form.storeName.trim(),
      whatsappNumber: wa,
      contactPhone: normaliseIndianMobile(form.contactPhone),
      deliveryCharge: Number(form.deliveryCharge),
      freeDeliveryAbove: Number(form.freeDeliveryAbove),
      minOrderAmount: Number(form.minOrderAmount),
    })
    setSaved(true)
  }

  const switchRow = (k, label, hint) => (
    <div key={k} className="flex items-center justify-between gap-3 py-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      <Toggle checked={form[k]} onChange={set(k)} label={label} />
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-4 pb-20">
      <h1 className="text-xl font-bold">Store Settings</h1>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Status</h2>
        <div className="divide-y divide-slate-100">
          {switchRow('storeOpen', 'Store is open', 'When closed, customers can browse but cannot place orders.')}
          {switchRow('deliveryEnabled', 'Home delivery')}
          {switchRow('pickupEnabled', 'Store pickup')}
        </div>
        {!form.deliveryEnabled && !form.pickupEnabled && (
          <p className="text-xs text-rose-600">With both delivery and pickup off, customers cannot place orders.</p>
        )}
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Store details</h2>
        <ImageUpload value={form.logo} onChange={set('logo')} fallback="🏪" label="Upload logo" size="size-16" />
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Store name" required error={errors.storeName}>
            <input className={inputClass(errors.storeName)} value={form.storeName} onChange={set('storeName')} />
          </Field>
          <Field label="Area (shown in header)">
            <input className={inputClass()} value={form.area} onChange={set('area')} />
          </Field>
        </div>
        <Field label="Full address (shown for pickup)" required error={errors.address}>
          <textarea rows={2} className={inputClass(errors.address)} value={form.address} onChange={set('address')} />
        </Field>
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Contact phone" required error={errors.contactPhone}>
            <input className={inputClass(errors.contactPhone)} value={form.contactPhone} onChange={set('contactPhone')} inputMode="tel" />
          </Field>
          <Field label="Opening hours">
            <input className={inputClass()} value={form.openingHours} onChange={set('openingHours')} />
          </Field>
          <Field label="Delivery time shown to customers">
            <input className={inputClass()} value={form.deliveryEta} onChange={set('deliveryEta')} />
          </Field>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">WhatsApp ordering</h2>
        <Field label="Store WhatsApp number" required error={errors.whatsappNumber} hint="With country code, no + or spaces. Orders are sent to this number.">
          <input className={inputClass(errors.whatsappNumber)} value={form.whatsappNumber} onChange={set('whatsappNumber')} inputMode="tel" placeholder="919876543210" />
        </Field>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Charges</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Delivery charge (₹)" error={errors.deliveryCharge}>
            <input type="number" min="0" className={inputClass(errors.deliveryCharge)} value={form.deliveryCharge} onChange={set('deliveryCharge')} />
          </Field>
          <Field label="Free delivery above (₹)" error={errors.freeDeliveryAbove} hint="0 = never free">
            <input type="number" min="0" className={inputClass(errors.freeDeliveryAbove)} value={form.freeDeliveryAbove} onChange={set('freeDeliveryAbove')} />
          </Field>
          <Field label="Minimum order for delivery (₹)" error={errors.minOrderAmount} hint="0 = no minimum">
            <input type="number" min="0" className={inputClass(errors.minOrderAmount)} value={form.minOrderAmount} onChange={set('minOrderAmount')} />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-rose-200 bg-white p-4">
        <h2 className="font-semibold">Demo data</h2>
        <p className="mt-1 text-sm text-slate-500">Restore the sample products, categories, settings and demo orders. Removes everything saved in this browser.</p>
        <button
          type="button"
          onClick={() => window.confirm('Reset all data in this browser to the demo data?') && resetDemoData()}
          className="mt-2 rounded-lg border border-rose-300 px-3 py-1.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
        >
          Reset demo data
        </button>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur md:left-60">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-3">
          {saved && <span className="flex items-center gap-1 text-sm text-brand-700"><CheckCircle2 className="size-4" /> Saved</span>}
          {Object.keys(errors).length > 0 && <span className="text-sm text-rose-600">Fix the highlighted fields</span>}
          <button type="submit" className="rounded-xl bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white">Save settings</button>
        </div>
      </div>
    </form>
  )
}
