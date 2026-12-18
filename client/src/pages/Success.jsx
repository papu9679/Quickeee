import { Check, Download, ArrowRight, Truck } from 'lucide-react'
import { money, methods } from '../../../shared/store'
import { useShop } from '../state/Store'
import { Lines } from '../components/Summary'
import { Empty } from '../components/Common'
export default function Success({ reset }) {
  const { receipt } = useShop()
  if (!receipt)
    return <Empty title="No recent order" description="Your order details will appear here." />
  const { orderId, bill, method, createdAt, deliveryDate } = receipt
  const cod = method === methods[3]
  const date = new Date(createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const eta = new Date(deliveryDate).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  })
  const rows = {
    'Order ID': orderId,
    [cod ? 'Due on delivery' : 'Amount paid']: money(bill.total),
    'Payment method': method,
    'Order date': date,
  }
  function download() {
    const lines = bill.items.map(({ product: p, size, qty }) =>
      [p.brand, p.name, 'UK ' + size, '× ' + qty, money(p.price * qty)].join(' · '),
    )
    const text = [
      'SOLESHIFT — Demo receipt',
      ...Object.entries(rows).map(([k, v]) => k + ': ' + v),
      'Delivery by ' + eta,
      '',
      ...lines,
      'Coupon savings ' + money(bill.saving),
      'Delivery ' + money(bill.delivery),
    ].join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    link.download = orderId + '.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <main className="max-w-xl mx-auto px-4 py-9 text-center">
      <div className="success">
        <Check size={38} strokeWidth={3} />
      </div>
      <h1 className="heading mt-5">Order confirmed!</h1>
      <p className="muted mt-2">
        {cod ? 'Your order is ready for cash on delivery.' : 'Your demo payment was successful.'}
      </p>
      <section className="panel text-left mt-6">
        <dl className="grid gap-3 mb-5">
          {Object.entries(rows).map(([key, value]) => (
            <div key={key} className="flex justify-between gap-2">
              <dt className="muted">{key}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex gap-2 items-center rounded-xl bg-blue-50 text-blue-900 p-3 font-semibold">
          <Truck size={18} />
          Estimated delivery by {eta}
        </div>
        <Lines items={bill.items} />
      </section>
      <button className="btn w-full mt-5" onClick={reset}>
        Continue shopping <ArrowRight size={18} />
      </button>
      <button className="link inline-flex items-center mt-4 p-2 gap-2" onClick={download}>
        <Download size={17} />
        Download receipt
      </button>
    </main>
  )
}
