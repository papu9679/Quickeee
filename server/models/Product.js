import mongoose from 'mongoose'
export default mongoose.model(
  'Product',
  new mongoose.Schema(
    {
      id: { type: Number, required: true, unique: true },
      brand: String,
      name: String,
      color: String,
      category: String,
      price: Number,
      mrp: Number,
      badge: String,
      sizes: [Number],
    },
    { id: false },
  ),
)
