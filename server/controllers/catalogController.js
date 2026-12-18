import Product from '../models/Product.js'
import Coupon from '../models/Coupon.js'
export async function getCatalog() {
  const [products, coupons] = await Promise.all([
    Product.find({}, '-_id -__v').sort({ id: 1 }).lean(),
    Coupon.find({}, '-_id -__v').sort({ min: 1 }).lean(),
  ])
  return { products, coupons }
}
export async function listCatalog(req, res) {
  res.json(await getCatalog())
}
