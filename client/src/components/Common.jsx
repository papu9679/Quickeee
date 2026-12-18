import { useEffect, useRef } from 'react'
import { X, ArrowRight, ShoppingBag } from 'lucide-react'
import { money, discount } from '../../../shared/store'
import { useShop } from '../state/Store'
export function Dialog({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    const modal = ref.current
    modal.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      modal.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function ProductImage({ product }) {
  return (
    <img
      className="shoe"
      src={'/images/' + product.id + '.webp'}
      alt={[product.brand, product.name, product.color].join(' ')}
    />
  )
}
export function Price({ product }) {
  return (
    <div className="price flex items-center gap-x-2 gap-y-1 flex-wrap">
      <strong>{money(product.price)}</strong>
      <s className="text-neutral-500">{money(product.mrp)}</s>
      <span className="text-green-700 font-semibold">{discount(product)}% off</span>
    </div>
  )
}
export function Empty({
  title = 'Your bag is empty',
  description = 'Find your next pair in the collection.',
  action,
  label = 'Shop sneakers',
}) {
  const { navigate } = useShop()
  return (
    <div className="text-center py-20 grid justify-items-center gap-4">
      <div className="rounded-full bg-blue-50 p-5 text-brand">
        <ShoppingBag size={30} />
      </div>
      <h2>{title}</h2>
      <p className="muted">{description}</p>
      <button className="btn" onClick={action || (() => navigate(''))}>
        {label}
        <ArrowRight size={17} />
      </button>
    </div>
  )
}
