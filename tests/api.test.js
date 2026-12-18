import { test } from 'node:test'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { app } from '../server/app.js'
import { connectDB } from '../server/config/db.js'
test('real Express + isolated MongoDB catalog, coupon validation and idempotent checkout', async (t) => {
  const close = await connectDB({ test: true })
  const server = app.listen(0, '127.0.0.1')
  t.after(async () => {
    server.close()
    await close()
  })
  await once(server, 'listening')
  const api = 'http://127.0.0.1:' + server.address().port + '/api/'
  const post = (url, data) =>
    fetch(api + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  const catalog = await (await fetch(api + 'catalog')).json()
  assert.equal(catalog.products.length, 12)
  assert.equal(catalog.coupons.length, 6)
  const body = { bag: [{ id: 1, qty: 1, size: 8 }], code: 'KICKS15' }
  assert.equal((await (await post('bag/quote', body)).json()).total, 3824)
  assert.equal((await post('bag/quote', { ...body, code: 'INVALID' })).status, 422)
  const order = { ...body, total: 3824, method: 'Card', requestId: crypto.randomUUID() }
  assert.equal((await post('orders', { ...order, card: 'never transmit' })).status, 400)
  assert.equal((await post('orders', { ...order, total: 1 })).status, 422)
  const responses = await Promise.all([post('orders', order), post('orders', order)])
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 201])
  assert.deepEqual(await responses[0].json(), await responses[1].json())
  assert.equal((await post('orders', { ...order, method: 'UPI' })).status, 409)
})
