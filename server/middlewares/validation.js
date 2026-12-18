import { z } from 'zod'
import { methods, MAX_QTY } from '../../shared/store.js'
const line = z.strictObject({
  id: z.int().positive(),
  size: z.int().positive(),
  qty: z.int().min(1).max(MAX_QTY),
})
export const bagSchema = z.strictObject({
  bag: z.array(line).max(100),
  code: z.string().max(32).default(''),
})
export const orderSchema = bagSchema.extend({
  total: z.int().positive(),
  method: z.enum(methods),
  requestId: z.uuid(),
})
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success)
      return res
        .status(400)
        .json({ error: 'Invalid order details. Check your bag and payment option.' })
    req.body = result.data
    next()
  }
}
