import express from 'express'
import router from './routers/storeRouter.js'
import { errorHandler } from './middlewares/errorHandler.js'
export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))
app.use('/api', router)
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }))
app.use(errorHandler)
