import { methods } from '../../../shared/store.js'
export const banks = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Bank of Baroda',
  'Bank of India',
  'Canara Bank',
  'Federal Bank',
  'IDBI Bank',
  'IDFC FIRST Bank',
  'IndusInd Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
  'Union Bank of India',
  'Yes Bank',
]
export const upiApps = ['Google Pay', 'PhonePe', 'Paytm']
export const digits = (value) => value.replace(/\D/g, '')
export function network(number) {
  const n = digits(number)
  if (/^4/.test(n)) return 'Visa'
  if (/^(5[1-5]|2(22[1-9]|2[3-9]|[3-6]|7[01]|720))/.test(n)) return 'Mastercard'
  if (/^(60|65|81|82|508|353|356)/.test(n)) return 'RuPay'
  return ''
}
export function cardValid(number) {
  const n = digits(number)
  if (!network(n) || n.length !== 16) return false
  const sum = [...n].reduce((s, d, i) => {
    const v = Number(d) * (i % 2 ? 1 : 2)
    return s + (v > 9 ? v - 9 : v)
  }, 0)
  return sum % 10 === 0
}
export function expiryValid(expiry, now = new Date()) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return false
  const [month, year] = expiry.split('/').map(Number)
  return new Date(2000 + year, month, 1) > now
}
export function validPayment(
  { method, app, upi = '', number = '', expiry = '', cvv = '', name = '', bank },
  total,
) {
  switch (method) {
    case methods[0]:
      return upiApps.includes(app) || /^[a-z0-9][a-z0-9._-]{1,254}@[a-z][a-z0-9]{1,63}$/i.test(upi)
    case methods[1]:
      return (
        cardValid(number) &&
        expiryValid(expiry) &&
        /^\d{3}$/.test(cvv) &&
        /^[\p{L}][\p{L} .'-]+$/u.test(name.trim())
      )
    case methods[2]:
      return banks.includes(bank)
    case methods[3]:
      return total < 5000
    default:
      return false
  }
}
