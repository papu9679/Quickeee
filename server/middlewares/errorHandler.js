import { StoreError } from '../../shared/store.js'
export function errorHandler(err, req, res, next) {
  if (err instanceof StoreError) return res.status(422).json({ error: err.message })
  if (err.status === 400 || err.status === 413)
    return res.status(err.status).json({ error: 'Invalid request body.' })
  console.error(err.message)
  res.status(500).json({ error: 'The store is temporarily unavailable. Please try again.' })
}
