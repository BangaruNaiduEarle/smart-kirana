import { Bike, Store } from 'lucide-react'
import Field, { inputClass } from '../ui/Field'

/** Customer details form. Fields change with the chosen fulfilment option. */
export default function CheckoutForm({ fulfilment, onFulfilmentChange, options, values, onChange, errors, storeAddress }) {
  const set = (k) => (e) => onChange({ ...values, [k]: e.target.value })
  return (
    <div className="space-y-3">
      {options.length > 1 && (
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Fulfilment option">
          {options.map((opt) => {
            const on = opt === fulfilment
            const Icon = opt === 'delivery' ? Bike : Store
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onFulfilmentChange(opt)}
                className={`flex items-center gap-2 rounded-xl border-2 p-3 text-left transition ${on ? 'border-brand-600 bg-brand-50' : 'border-slate-200 bg-white'}`}
              >
                <Icon className={`size-5 shrink-0 ${on ? 'text-brand-700' : 'text-slate-400'}`} />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{opt === 'delivery' ? 'Home Delivery' : 'Store Pickup'}</span>
                  <span className="block text-[11px] text-slate-500">{opt === 'delivery' ? 'To your doorstep' : 'Collect from store · Free'}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name" required error={errors.name}>
            <input className={inputClass(errors.name)} value={values.name} onChange={set('name')} autoComplete="name" placeholder="e.g. Priya Sharma" />
          </Field>
          <Field label="Mobile number" required error={errors.phone}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">+91</span>
              <input
                className={`${inputClass(errors.phone)} pl-11`}
                value={values.phone}
                onChange={set('phone')}
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={16}
                placeholder="10-digit mobile"
              />
            </div>
          </Field>
        </div>

        {fulfilment === 'delivery' ? (
          <>
            <Field label="Complete delivery address" required error={errors.address}>
              <textarea
                rows={3}
                className={inputClass(errors.address)}
                value={values.address}
                onChange={set('address')}
                autoComplete="street-address"
                placeholder="House / flat no., building, street, area"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Landmark (optional)">
                <input className={inputClass()} value={values.landmark} onChange={set('landmark')} placeholder="e.g. Near temple" />
              </Field>
              <Field label="Delivery instructions (optional)">
                <input className={inputClass()} value={values.instructions} onChange={set('instructions')} placeholder="e.g. Call before coming" />
              </Field>
            </div>
          </>
        ) : (
          <>
            <Field label="Preferred pickup time (optional)">
              <input className={inputClass()} value={values.pickupTime} onChange={set('pickupTime')} placeholder="e.g. Today 6 PM" />
            </Field>
            <div className="flex gap-2 rounded-lg bg-slate-50 p-3 text-sm">
              <Store className="mt-0.5 size-4 shrink-0 text-brand-700" />
              <div>
                <p className="font-semibold">Pickup from store</p>
                <p className="text-slate-600">{storeAddress}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
