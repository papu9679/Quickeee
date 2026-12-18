import test from 'node:test'
import assert from 'node:assert/strict'
import * as catalog from '../shared/catalog.js'
import { quote, checkCoupon, makeOrder, money } from '../shared/store.js'
const bag = [{ id: 1, size: 8, qty: 1 }]
test('Indian grouping, discount, rounding, caps and expiry', () => {
  assert.equal(money(123456), '₹1,23,456')
  const bill = quote(catalog, bag, ' kicks15 ')
  assert.equal(bill.saving, 675)
  assert.equal(bill.total, 3824)
  assert.equal(bill.mrp - bill.discount - bill.saving + bill.delivery, bill.total)
  assert.equal(checkCoupon(catalog.coupons, 'KICKS15', 10000).saving, 800)
  assert.match(
    checkCoupon(catalog.coupons, 'KICKS15', 10000, Date.parse('2031-01-01')).error,
    /expired/,
  )
  assert.match(checkCoupon(catalog.coupons, 'DOUBLEUP', 4499).error, /5,500/)
})
test('delivery uses pre-coupon selling price and strict ₹999 threshold', () => {
  assert.equal(quote(catalog, []).total, 0)
  const bill = (price) =>
    quote({ ...catalog, products: [{ ...catalog.products[0], price }] }, bag, 'FIRSTSTEP')
  assert.equal(bill(999).delivery, 49)
  assert.equal(bill(1000).delivery, 0)
  assert.equal(bill(899).total, 848)
})
test('reject invalid lines, stale totals and COD at ₹5000', () => {
  for (const invalid of [
    [...bag, ...bag],
    [{ id: 1, size: 21, qty: 1 }],
    [{ id: 1, size: 7, qty: -1 }],
  ])
    assert.throws(() => quote(catalog, invalid))
  const order = { bag, total: 5000, method: 'Cash on delivery', requestId: crypto.randomUUID() }
  assert.throws(() => makeOrder(catalog, order), /changed/)
  assert.throws(
    () => makeOrder({ ...catalog, products: [{ ...catalog.products[0], price: 5000 }] }, order),
    /another/,
  )
})
