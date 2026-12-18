import Order from '../models/Order.js'
import { getCatalog } from './catalogController.js'
import { makeOrder } from '../../shared/store.js'

export async function placeOrder(req, res) {
  const { requestId } = req.body
  const fingerprint = JSON.stringify(req.body)
  let order = await Order.findOne({ requestId })
  if (!order) {
    const receipt = makeOrder(await getCatalog(), req.body)
    try {
      order = await Order.create({ requestId, fingerprint, receipt })
      return res.status(201).json(receipt)
    } catch (err) {
      if (err.code !== 11000) throw err
      order = await Order.findOne({ requestId })
    }
  }
  if (order.fingerprint !== fingerprint)
    return res.status(409).json({ error: 'Order reference already used.' })
  res.json(order.receipt)
}
