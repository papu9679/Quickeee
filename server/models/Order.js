import mongoose from 'mongoose'
// Snapshot the receipt so that replays are stable even after catalog updates.
export default mongoose.model(
  'Order',
  new mongoose.Schema(
    {
      requestId: { type: String, required: true, unique: true },
      fingerprint: String,
      receipt: { type: Object, required: true },
    },
    { timestamps: true },
  ),
)
