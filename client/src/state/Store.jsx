import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { quote, MAX_QTY } from '../../../shared/store'
const Store = createContext(null)
export const useShop = () => useContext(Store)
const key = 'soleshift.v1'
function restore(catalog) {
  try {
    const { bag, code, wishes } = JSON.parse(localStorage.getItem(key))
    const bill = quote(catalog, bag, code)
    return { bag, code: bill.offer?.code || '', wishes: Array.isArray(wishes) ? wishes : [] }
  } catch {
    return { bag: [], code: '', wishes: [] }
  }
}
export function ShopProvider({ catalog, children }) {
  const [state, setState] = useState(() => restore(catalog))
  const [receipt, setReceipt] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('ss.receipt'))
    } catch {
      return null
    }
  })
  const [toast, setToast] = useState(null)
  const timer = useRef()
  const { bag, code, wishes } = state
  const bill = quote(catalog, bag, code)
  function notify(message, action, label) {
    clearTimeout(timer.current)
    setToast({ message, action, label })
    timer.current = setTimeout(() => setToast(null), 4500)
  }
  function update(next) {
    setState(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      notify('Changes only saved until refresh.')
    }
  }
  function changeBag(next, message, undo = false, nextWishes = wishes) {
    const result = quote(catalog, next, code)
    update({ ...state, bag: next, code: result.offer?.code || '', wishes: nextWishes })
    setToast(null)
    if (message || result.error)
      notify(
        [message, result.error && 'Coupon removed.'].filter(Boolean).join(' '),
        undo ? () => update(state) : undefined,
        'Undo',
      )
  }
  function add(id, size) {
    const existing = bag.find((i) => i.id === id && i.size === size)
    if (existing?.qty === MAX_QTY) {
      notify('Limit of 10 per size.')
      return
    }
    changeBag(
      existing
        ? bag.map((i) => (i === existing ? { ...i, qty: i.qty + 1 } : i))
        : [...bag, { id, size, qty: 1 }],
    )
    notify('Added to your bag', () => navigate('bag'), 'View bag')
  }
  function moveToWishlist(index) {
    const id = bag[index].id
    changeBag(
      bag.filter((_, i) => i !== index),
      'Moved to wishlist.',
      true,
      [...new Set([...wishes, id])],
    )
  }
  function edit(index, patch) {
    const item = { ...bag[index], ...patch }
    if (item.qty === 0)
      return changeBag(
        bag.filter((_, i) => i !== index),
        'Pair removed.',
        true,
      )
    const duplicate = bag.find(
      (other, i) => i !== index && other.id === item.id && other.size === item.size,
    )
    if (duplicate && duplicate.qty + item.qty > MAX_QTY) return notify('Limit of 10 per size.')
    const next = bag
      .map((line, i) => (i === index ? { ...item, qty: item.qty + (duplicate?.qty || 0) } : line))
      .filter((line) => line !== duplicate)
    changeBag(next)
  }
  function wish(id) {
    update({
      ...state,
      wishes: wishes.includes(id) ? wishes.filter((i) => i !== id) : [...wishes, id],
    })
  }
  function navigate(route) {
    setToast(null)
    window.location.hash = '/' + route
    window.scrollTo(0, 0)
  }
  function complete(order) {
    setReceipt(order)
    try {
      sessionStorage.setItem('ss.receipt', JSON.stringify(order))
    } catch {}
    update({ ...state, bag: [], code: '' })
    navigate('success')
  }
  function apply(code) {
    update({ ...state, code })
    navigate('bag')
  }
  return (
    <Store.Provider
      value={{
        catalog,
        bag,
        bill,
        code,
        wishes,
        wish,
        add,
        edit,
        moveToWishlist,
        apply,
        navigate,
        notify,
        complete,
        receipt,
      }}
    >
      {children}
      <div
        role="status"
        className="fixed bottom-24 md:bottom-7 z-40 inset-x-0 flex justify-center pointer-events-none"
      >
        {toast && (
          <div className="bg-neutral-950 text-white rounded-2xl shadow-xl flex items-center gap-4 px-5 py-3 pointer-events-auto">
            {toast.message}
            {toast.action && (
              <button
                className="text-lime-300 font-bold"
                onClick={() => {
                  setToast(null)
                  toast.action()
                }}
              >
                {toast.label}
              </button>
            )}
          </div>
        )}
      </div>
    </Store.Provider>
  )
}
