import { Minus, Plus, Trash2, TicketPercent, ArrowRight, ChevronRight, Heart } from 'lucide-react'
import { MAX_QTY, money } from '../../../shared/store'
import { useShop } from '../state/Store'
import { Layout, Summary, Delivery } from '../components/Summary'
import { ProductImage, Empty } from '../components/Common'
export default function Bag() {
  const { bill, edit, code, apply, navigate, moveToWishlist } = useShop()
  if (!bill.count) return <Empty />
  return (
    <Layout
      title={'Shopping bag (' + bill.count + ')'}
      sidebar={
        <>
          <div className="panel">
            <button
              className="flex gap-3 items-center w-full font-semibold"
              onClick={() => navigate('coupons')}
            >
              <TicketPercent className="text-brand" />
              {code ? code + ' applied' : 'Apply coupon'}
              <ChevronRight className="ml-auto" size={19} />
            </button>
            {code && (
              <div className="flex mt-3 justify-between">
                <span className="text-green-700">You saved {money(bill.saving)}</span>
                <button className="link" onClick={() => apply('')}>
                  Remove coupon
                </button>
              </div>
            )}
          </div>
          <Summary>
            <button className="btn flex-1 w-full" onClick={() => navigate('checkout')}>
              Checkout <ArrowRight size={18} />
            </button>
          </Summary>
        </>
      }
    >
      <Delivery />
      {bill.items.map(({ product: p, size, qty }, i) => (
        <article key={p.id + '-' + size} className="panel">
          <div className="flex gap-3 sm:gap-5 items-center">
            <div className="thumb">
              <ProductImage product={p} />
            </div>
            <div className="flex-1">
              <p className="brand">{p.brand}</p>
              <h3 className="my-1">{p.name}</h3>
              <p className="muted">{p.color}</p>
              <div className="flex flex-wrap gap-2 items-center mt-3">
                <select
                  aria-label={'Size for ' + p.name}
                  className="choice"
                  value={size}
                  onChange={(e) => edit(i, { size: Number(e.target.value) })}
                >
                  {p.sizes.map((s) => (
                    <option value={s} key={s}>
                      UK {s}
                    </option>
                  ))}
                </select>
                <div className="stepper">
                  <button
                    disabled={qty === 1}
                    aria-label="Decrease quantity"
                    onClick={() => edit(i, { qty: qty - 1 })}
                  >
                    <Minus size={15} />
                  </button>
                  {qty}
                  <button
                    disabled={qty >= MAX_QTY}
                    aria-label="Increase quantity"
                    onClick={() => edit(i, { qty: qty + 1 })}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4 pt-3 border-t border-neutral-100">
            <button
              className="muted flex gap-1 items-center min-h-9"
              onClick={() => edit(i, { qty: 0 })}
            >
              <Trash2 size={16} />
              Remove
            </button>
            <button
              className="icon"
              aria-label="Move to wishlist"
              onClick={() => moveToWishlist(i)}
            >
              <Heart size={17} />
            </button>
            <div className="ml-auto text-right">
              <s className="muted mr-2">{money(p.mrp * qty)}</s>
              <strong>{money(p.price * qty)}</strong>
            </div>
          </div>
        </article>
      ))}
    </Layout>
  )
}
