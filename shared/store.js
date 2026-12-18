export const money = (amount) => '₹' + amount.toLocaleString('en-IN')
export const discount = (product) => Math.round(100 * (1 - product.price / product.mrp))
export const methods = ['UPI', 'Card', 'Net banking', 'Cash on delivery']
export const MAX_QTY = 10
export class StoreError extends Error {}

export function checkCoupon(coupons, code, subtotal, now = Date.now()) {
  const offer = coupons.find((c) => c.code === code.trim().toUpperCase())
  if (!offer)
    return {
      error: code.trim()
        ? 'That code is not recognised. Check the spelling.'
        : 'Enter a coupon code.',
    }
  if (now >= Date.parse(offer.expiry + 'T00:00:00+05:30') + 86400000)
    return { error: 'This coupon has expired.' }
  if (subtotal < offer.min)
    return { error: 'Add ' + money(offer.min - subtotal) + ' more to unlock' }
  const saving = offer.flat ?? Math.min(offer.cap, Math.round((subtotal * offer.percent) / 100))
  return { offer, saving }
}

// Resolve every line against the catalog. Never trust prices supplied by a client.
export function quote({ products, coupons }, bag, code = '') {
  const seen = new Set()
  let subtotal = 0,
    mrp = 0,
    count = 0
  const items = bag.map(({ id, size, qty }) => {
    const product = products.find((p) => p.id === id)
    const key = id + '-' + size
    if (
      !product?.sizes.includes(size) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > MAX_QTY ||
      seen.has(key)
    )
      throw new StoreError('Check the size and quantity of each pair.')
    seen.add(key)
    subtotal += qty * product.price
    mrp += qty * product.mrp
    count += qty
    return { product, size, qty }
  })
  const { offer, saving = 0, error } = code ? checkCoupon(coupons, code, subtotal) : {}
  const delivery = subtotal && subtotal <= 999 ? 49 : 0
  return {
    items,
    count,
    mrp,
    subtotal,
    discount: mrp - subtotal,
    offer,
    saving,
    error,
    delivery,
    total: subtotal - saving + delivery,
  }
}

export function makeOrder(catalog, request) {
  const { bag, code, method, total, requestId } = request
  const bill = quote(catalog, bag, code)
  if (!bill.count) throw new StoreError('Your bag is empty.')
  if (bill.error) throw new StoreError(bill.error)
  if (bill.total !== total)
    throw new StoreError('Prices have changed. Refresh the bag before paying.')
  if (!methods.includes(method) || (method === methods[3] && total >= 5000))
    throw new StoreError('Choose another payment method.')
  const createdAt = new Date()
  const deliveryDate = new Date(createdAt.getTime() + 4 * 86400000)
  return {
    orderId: 'SS-' + requestId.slice(0, 12).replace('-', '').toUpperCase(),
    method,
    bill,
    createdAt: createdAt.toISOString(),
    deliveryDate: deliveryDate.toISOString(),
  }
}
