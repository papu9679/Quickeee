import { useState } from 'react'
import { Copy, TicketPercent } from 'lucide-react'
import { checkCoupon, money } from '../../../shared/store'
import { getQuote } from '../api/store'
import { useShop } from '../state/Store'
import { Layout, Summary } from '../components/Summary'
import { Empty } from '../components/Common'
export default function Coupons() {
  const { catalog, bag, bill, apply, code, notify } = useShop()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (!bill.count) return <Empty />
  const offers = catalog.coupons
    .map((c) => ({ ...c, ...checkCoupon(catalog.coupons, c.code, bill.subtotal) }))
    .sort((a, b) => (b.saving || 0) - (a.saving || 0))
  async function redeem(input) {
    const result = checkCoupon(catalog.coupons, input, bill.subtotal)
    if (result.error) return setError(result.error)
    setBusy(true)
    try {
      const data = await getQuote({ bag, code: result.offer.code })
      apply(data.offer.code)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      notify('Code copied')
    } catch {
      notify('Use code ' + text)
    }
  }
  return (
    <Layout title="Coupons" back="bag" sidebar={<Summary />}>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault()
          redeem(value)
        }}
      >
        <div className="flex gap-2">
          <input
            aria-label="Coupon code"
            className="field uppercase placeholder:normal-case min-w-0"
            placeholder="Enter coupon code"
            maxLength="32"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError('')
            }}
          />
          <button disabled={busy} className="btn">
            Apply
          </button>
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </form>
      {[true, false].map((available) => {
        const list = offers.filter((o) => !!o.saving === available)
        if (!list.length) return null
        return (
          <section key={String(available)} className="grid gap-3">
            <h2 className="mt-3">
              {available ? 'Available' : 'Unavailable'} ({list.length})
            </h2>
            {list.map((c) => (
              <article className="panel" key={c.code}>
                <div className="flex items-center flex-wrap gap-2">
                  <TicketPercent className="text-brand" size={19} />
                  <strong className="tracking-wider">{c.code}</strong>
                  <button
                    aria-label={'Copy ' + c.code}
                    onClick={() => copy(c.code)}
                    className="p-2"
                  >
                    <Copy size={15} />
                  </button>
                  {c === offers[0] && available && (
                    <span className="bg-accent font-bold text-xs px-2 py-1 rounded">
                      Best offer
                    </span>
                  )}
                </div>
                <h3 className="mt-2">{c.title}</h3>
                <p className="muted my-2">
                  Spend at least {money(c.min)} and{' '}
                  {c.flat
                    ? 'save ' + money(c.flat)
                    : 'save ' + c.percent + '% up to ' + money(c.cap)}{' '}
                  on your sneakers.
                </p>
                <p className="muted text-xs">
                  Valid through{' '}
                  {new Date(c.expiry).toLocaleDateString('en-IN', {
                    dateStyle: 'medium',
                    timeZone: 'Asia/Kolkata',
                  })}
                </p>
                <div className="flex justify-between items-center border-t border-dashed border-neutral-300 mt-4 pt-3">
                  {available ? (
                    <>
                      <b className="text-green-700">Save {money(c.saving)}</b>
                      <button
                        disabled={busy || code === c.code}
                        aria-label={'Apply ' + c.code}
                        className="link px-2 py-1"
                        onClick={() => redeem(c.code)}
                      >
                        {code === c.code ? 'Applied' : 'Apply'}
                      </button>
                    </>
                  ) : (
                    <span className="muted">{c.error}</span>
                  )}
                </div>
              </article>
            ))}
          </section>
        )
      })}
    </Layout>
  )
}
