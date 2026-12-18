import { ArrowLeft, Check, Truck } from 'lucide-react'
import { money } from '../../../shared/store'
import { useShop } from '../state/Store'
import { ProductImage } from './Common'

export function Layout({ title, back = '', children, sidebar }) {
  const { navigate } = useShop()
  return (
    <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 pb-32">
      <button className="flex gap-2 items-center muted mb-4 min-h-9" onClick={() => navigate(back)}>
        <ArrowLeft size={16} />
        {back ? 'Back to bag' : 'Continue shopping'}
      </button>
      <h1 className="heading mb-6">{title}</h1>
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(300px,35%)] gap-6 lg:gap-10 items-start">
        <section className="grid gap-4 min-w-0">{children}</section>
        <aside className="grid gap-4 md:sticky md:top-5">{sidebar}</aside>
      </div>
    </main>
  )
}
export function Lines({ items }) {
  return (
    <div className="divide-y divide-neutral-200">
      {items.map(({ product: p, qty, size }) => (
        <div key={p.id + '-' + size} className="flex gap-3 items-center py-3 text-sm">
          <div className="thumb small">
            <ProductImage product={p} />
          </div>
          <div className="flex-1">
            <b>
              {p.brand} {p.name}
            </b>
            <p className="muted">
              UK {size} · Qty {qty}
            </p>
          </div>
          <strong>{money(p.price * qty)}</strong>
        </div>
      ))}
    </div>
  )
}
export function Breakdown({ bill }) {
  return (
    <dl className="grid gap-3">
      {Object.entries({
        'Total MRP': money(bill.mrp),
        'Product discount': '−' + money(bill.discount),
        ['Coupon discount' + (bill.offer ? ' · ' + bill.offer.code : '')]: bill.saving
          ? '−' + money(bill.saving)
          : '₹0',
        'Delivery fee': bill.delivery ? money(bill.delivery) : 'Free',
      }).map(([label, value]) => (
        <div className="flex justify-between gap-2" key={label}>
          <dt className="muted">{label}</dt>
          <dd
            className={
              value === 'Free' || value.startsWith('−') ? 'text-green-700 font-semibold' : ''
            }
          >
            {value}
          </dd>
        </div>
      ))}
      <div className="flex justify-between border-t border-neutral-200 pt-4 font-bold text-lg">
        <dt>Total payable</dt>
        <dd>{money(bill.total)}</dd>
      </div>
    </dl>
  )
}
export function Summary({ children, checkout = false }) {
  const { bill } = useShop()
  return (
    <section className="panel">
      <h2>Order summary</h2>
      {checkout && (
        <div className="max-h-44 overflow-auto mt-3">
          <Lines items={bill.items} />
        </div>
      )}
      <div className="mt-5">
        <Breakdown bill={bill} />
      </div>
      <p className="flex items-center gap-2 my-4 text-sm text-green-800 font-medium bg-green-50 p-3 rounded-xl">
        <Check size={16} />
        You’re saving {money(bill.discount + bill.saving)}
      </p>
      {children && (
        <div className="paybar">
          <strong className="md:hidden">{money(bill.total)}</strong>
          {children}
        </div>
      )}
    </section>
  )
}
export function Delivery() {
  const { bill } = useShop()
  return (
    <div className="bg-blue-50 text-blue-900 p-4 rounded-xl flex items-center gap-3 font-medium">
      <Truck size={20} />
      {bill.delivery
        ? 'Add ' + money(1000 - bill.subtotal) + ' more for free delivery'
        : 'You’ve unlocked free delivery'}
    </div>
  )
}
