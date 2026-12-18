import { test } from 'node:test'
import assert from 'node:assert/strict'
import { network, expiryValid, validPayment, cardValid } from '../client/src/utils/payment.js'
test('card scheme, checksum and expiry boundary', () => {
  assert.equal(network('4242'), 'Visa')
  assert.equal(network('5555'), 'Mastercard')
  assert.equal(network('2221'), 'Mastercard')
  assert.equal(network('6070'), 'RuPay')
  assert.ok(cardValid('4242 4242 4242 4242'))
  assert.ok(!cardValid('4242 4242 4242 4241'))
  assert.ok(expiryValid('09/30', new Date(2030, 8, 30)))
  assert.ok(!expiryValid('09/30', new Date(2030, 9, 1)))
  assert.ok(!expiryValid('13/30'))
})
test('UPI, banks and cash threshold', () => {
  assert.ok(!validPayment({ method: 'UPI', upi: '@upi' }, 100))
  assert.ok(validPayment({ method: 'UPI', upi: 'shopper@upi' }, 100))
  assert.ok(validPayment({ method: 'UPI', app: 'PhonePe' }, 100))
  assert.ok(validPayment({ method: 'Net banking', bank: 'ICICI Bank' }, 100))
  assert.ok(!validPayment({ method: 'Cash on delivery' }, 5000))
  assert.ok(validPayment({ method: 'Cash on delivery' }, 4999))
})
