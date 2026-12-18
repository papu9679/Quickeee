import { makeOrder, quote } from '../../../shared/store'
import { products, coupons } from '../../../shared/catalog'

async function request(route, body) {
  const response = await fetch(
    '/api/' + route,
    body
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      : {},
  )
  const data = await response.json().catch(() => null)
  if (!response.ok || !data)
    throw new Error(data?.error || 'Cannot reach the store. Please try again.')
  return data
}
const catalog = { products, coupons }
export const loadCatalog = async () => (__MOCK__ ? catalog : request('catalog'))
export const getQuote = async (body) =>
  __MOCK__ ? quote(catalog, body.bag, body.code) : request('bag/quote', body)
export const submitOrder = async (body) =>
  __MOCK__ ? makeOrder(catalog, body) : request('orders', body)
