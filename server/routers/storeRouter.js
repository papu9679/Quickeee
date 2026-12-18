import { Router } from 'express'
import { listCatalog } from '../controllers/catalogController.js'
import { priceBag } from '../controllers/bagController.js'
import { placeOrder } from '../controllers/orderController.js'
import { validate, bagSchema, orderSchema } from '../middlewares/validation.js'
const router = Router()
router.get('/catalog', listCatalog)
router.post('/bag/quote', validate(bagSchema), priceBag)
router.post('/orders', validate(orderSchema), placeOrder)
export default router
