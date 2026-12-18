import { CreditCard, Landmark, Smartphone, Banknote } from 'lucide-react'
import { methods } from '../../../shared/store'
import {
  banks,
  upiApps,
  network,
  cardValid,
  expiryValid,
  digits,
  validPayment,
} from '../utils/payment'
const icons = [Smartphone, CreditCard, Landmark, Banknote]
function CardFields({ payment: p, update }) {
  const changeNumber = (value) =>
    update({
      number: digits(value)
        .slice(0, 16)
        .replace(/(\d{4})(?=\d)/g, '$1 '),
    })
  const changeExpiry = (value) =>
    update({
      expiry: digits(value)
        .slice(0, 4)
        .replace(/^(\d\d)(?=\d)/, '$1/'),
    })
  return (
    <div className="grid grid-cols-2 gap-3">
      <p className="muted col-span-2">
        Use test card 4242 4242 4242 4242 with any future expiry and a test CVV.
      </p>
      <label className="col-span-2">
        Card number <span className="text-brand">{network(p.number || '')}</span>
        <input
          autoComplete="off"
          className="field"
          placeholder="0000 0000 0000 0000"
          inputMode="numeric"
          value={p.number || ''}
          onChange={(e) => changeNumber(e.target.value)}
        />
      </label>
      {p.number?.length === 19 && !cardValid(p.number) && (
        <p role="alert" className="error col-span-2">
          Check the card number.
        </p>
      )}
      <label>
        Expiry
        <input
          className="field"
          placeholder="MM/YY"
          inputMode="numeric"
          autoComplete="off"
          value={p.expiry || ''}
          onChange={(e) => changeExpiry(e.target.value)}
        />
      </label>
      <label>
        CVV
        <input
          type="password"
          autoComplete="off"
          className="field"
          placeholder="•••"
          inputMode="numeric"
          value={p.cvv || ''}
          onChange={(e) => update({ cvv: digits(e.target.value).slice(0, 3) })}
        />
      </label>
      {p.expiry?.length === 5 && !expiryValid(p.expiry) && (
        <p className="error col-span-2">Enter an unexpired month and year.</p>
      )}
      <label className="col-span-2">
        Name on card
        <input
          className="field"
          autoComplete="off"
          placeholder="Demo Shopper"
          value={p.name || ''}
          onChange={(e) => update({ name: e.target.value })}
        />
      </label>
    </div>
  )
}
export default function Payment({ payment: p, set, total }) {
  const update = (patch) => set({ ...p, ...patch })
  return (
    <section className="panel">
      <h2>Payment method</h2>
      <p className="muted mt-2 mb-4">
        Demo checkout. Use fictional details only. No money will be charged.
      </p>
      {methods.map((method, index) => {
        const Icon = icons[index]
        const selected = p.method === method
        const blocked = index === 3 && total >= 5000
        return (
          <div key={method} className="border-t border-neutral-200">
            <label
              className={
                'flex items-center py-4 gap-3 font-semibold ' +
                (blocked ? 'text-neutral-500' : 'cursor-pointer')
              }
            >
              <input
                type="radio"
                className="size-4 accent-brand"
                name="payment"
                disabled={blocked}
                checked={selected}
                onChange={() => set({ method })}
              />
              <Icon size={19} />
              <span>
                {method}
                {blocked && (
                  <small className="block font-normal">Only for orders under ₹5,000</small>
                )}
              </span>
            </label>
            {selected && (
              <div className="pb-4">
                {index === 0 && (
                  <>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {upiApps.map((app) => (
                        <button
                          type="button"
                          key={app}
                          className="choice flex-1"
                          aria-pressed={p.app === app}
                          onClick={() => update({ app, upi: '' })}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                    <label>
                      Or enter a UPI ID
                      <input
                        className="field"
                        autoComplete="off"
                        placeholder="shopper@upi"
                        value={p.upi || ''}
                        onChange={(e) => update({ upi: e.target.value.trim(), app: '' })}
                      />
                    </label>
                    {p.upi && !validPayment(p, total) && (
                      <p className="error">Enter a UPI ID like shopper@upi.</p>
                    )}
                  </>
                )}
                {index === 1 && <CardFields payment={p} update={update} />}
                {index === 2 && (
                  <>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {banks.slice(0, 4).map((bank) => (
                        <button
                          type="button"
                          key={bank}
                          className="choice"
                          aria-pressed={p.bank === bank}
                          onClick={() => update({ bank })}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                    <label>
                      All banks
                      <select
                        value={p.bank || ''}
                        className="field"
                        onChange={(e) => update({ bank: e.target.value })}
                      >
                        <option value="">Choose bank</option>
                        {banks.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
                {index === 3 && (
                  <p className="muted">Pay the delivery partner when your order arrives.</p>
                )}
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
