import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, LockKeyhole } from 'lucide-react'
import { money, methods } from '../../../shared/store'
import { useShop } from '../state/Store'
import { submitOrder } from '../api/store'
import { Layout, Summary } from '../components/Summary'
import { Empty } from '../components/Common'
import Address from '../components/Address'
import Payment from '../components/Payment'
import { validPayment } from '../utils/payment'
export default function Checkout() {
  const { bag, code, bill, complete } = useShop()
  const [payment, set] = useState({ method: methods[0] })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  const errorBox = useRef(null)
  useEffect(() => {
    if (error) errorBox.current?.scrollIntoView({ block: 'center' })
  }, [error])
  const valid = validPayment(payment, bill.total)
  if (!bill.count) return <Empty />
  async function pay(e) {
    e.preventDefault()
    if (lock.current || !valid) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await new Promise((r) => setTimeout(r, 1200))
      if (payment.upi?.toLowerCase() === 'fail@upi')
        throw new Error('Payment failed. Try another UPI ID or payment method.')
      // Only the method label is sent. All payment inputs stay in component memory.
      const payload = { bag, code, total: bill.total, method: payment.method }
      const signature = JSON.stringify(payload)
      let requestId = crypto.randomUUID()
      try {
        const pending = JSON.parse(sessionStorage.getItem('ss.pending'))
        if (pending?.signature === signature) requestId = pending.requestId
        sessionStorage.setItem('ss.pending', JSON.stringify({ signature, requestId }))
      } catch {}
      const receipt = await submitOrder({ ...payload, requestId })
      try {
        sessionStorage.removeItem('ss.pending')
      } catch {}
      complete(receipt)
    } catch (err) {
      setError(err.message)
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <Layout
      title="Checkout"
      back="bag"
      sidebar={
        <Summary checkout>
          <button
            type="submit"
            form="payment"
            disabled={busy || !valid}
            className="btn w-full flex-1"
          >
            {busy ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Processing…
              </>
            ) : (
              <>
                <LockKeyhole size={17} />
                {payment.method === methods[3] ? 'Order for' : 'Pay'} {money(bill.total)}
              </>
            )}
          </button>
        </Summary>
      }
    >
      <Address />
      <form id="payment" autoComplete="off" onSubmit={pay}>
        {error && (
          <p ref={errorBox} role="alert" className="error rounded-xl bg-red-50 p-4 mb-3">
            {error}
          </p>
        )}
        <Payment
          payment={payment}
          set={(p) => {
            setError('')
            set(p)
          }}
          total={bill.total}
        />
      </form>
      {busy && (
        <div className="fixed z-50 inset-0 bg-black/40 grid place-items-center" role="status">
          <div className="panel flex gap-3 items-center font-bold">
            <LoaderCircle className="animate-spin text-brand" />
            Processing your order…
          </div>
        </div>
      )}
    </Layout>
  )
}
