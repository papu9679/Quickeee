import { app } from './app.js'
import { connectDB } from './config/db.js'
import { once } from 'node:events'

const close = await connectDB()
const port = 41671
let client
const server = app.listen(port, '127.0.0.1')
try {
  await once(server, 'listening')
} catch (err) {
  await close()
  throw err
}
console.log('SoleShift API ready on http://127.0.0.1:' + port)
let closing = false
async function shutdown() {
  if (closing) return
  closing = true
  await client?.close()
  server.close()
  await close()
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

if (process.argv.includes('--client')) {
  try {
    const { createServer } = await import('vite')
    client = await createServer({ root: 'client' })
    await client.listen()
    client.printUrls()
  } catch (err) {
    await shutdown()
    throw err
  }
}
