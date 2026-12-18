import mongoose from 'mongoose'
export default mongoose.model(
  'Coupon',
  new mongoose.Schema({
    code: { type: String, unique: true, required: true },
    title: String,
    min: Number,
    flat: Number,
    percent: Number,
    cap: Number,
    expiry: String,
  }),
)
