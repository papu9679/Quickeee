import { quote, StoreError } from '../../shared/store.js'
import { getCatalog } from './catalogController.js'
export async function priceBag(req, res) {
  const bill = quote(await getCatalog(), req.body.bag, req.body.code)
  if (bill.error) throw new StoreError(bill.error)
  res.json(bill)
}
