import mongoose from 'mongoose'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { createInterface } from 'node:readline'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import Product from '../models/Product.js'
import Coupon from '../models/Coupon.js'
import Order from '../models/Order.js'
import { products, coupons } from '../../shared/catalog.js'

const host = '127.0.0.1'
const windowsBinary = 'C:/Program Files/MongoDB/Server/9.0/bin/mongod.exe'

async function freePort() {
  const probe = createServer().listen(0, host)
  await once(probe, 'listening')
  const { port } = probe.address()
  probe.close()
  await once(probe, 'close')
  return port
}

// Start our own loopback-only MongoDB. Never fall back to a running service.
export async function connectDB({ test = false } = {}) {
  const folder = test ? 'test-store' : 'store'
  const path = fileURLToPath(new URL('../../.local/' + folder + '/', import.meta.url))
  mkdirSync(path, { recursive: true })
  const port = await freePort()
  const binary =
    process.env.MONGOD_BIN ||
    (process.platform === 'win32' && existsSync(windowsBinary) ? windowsBinary : 'mongod')
  const child = spawn(
    binary,
    [
      '--dbpath',
      path,
      '--bind_ip',
      host,
      '--port',
      String(port),
      '--wiredTigerCacheSizeGB',
      '0.25',
    ],
    { windowsHide: true, cwd: path },
  )
  const lines = createInterface({ input: child.stdout })
  let reason = ''
  child.stderr.on('data', (chunk) => {
    reason = String(chunk)
  })
  const stop = () => {
    if (child.exitCode === null) child.kill()
  }
  process.once('exit', stop)
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('MongoDB startup timed out. ' + reason)),
        30000,
      )
      timeout.unref()
      child.once('error', reject)
      child.once('exit', () => {
        clearTimeout(timeout)
        reject(new Error('Could not start project MongoDB. ' + reason))
      })
      lines.on('line', (line) => {
        if (line.includes('Waiting for connections')) {
          clearTimeout(timeout)
          resolve()
        }
        if (/"s"\s*:\s*"[EF]"/.test(line)) reason = line
      })
    })
    await mongoose.connect('mongodb://' + host + ':' + port + '/soleshift', {
      serverSelectionTimeoutMS: 5000,
    })
    await Promise.all([Product.init(), Coupon.init(), Order.init()])
    for (const [model, rows, key] of [
      [Product, products, 'id'],
      [Coupon, coupons, 'code'],
    ]) {
      await model.bulkWrite(
        rows.map((row) => ({
          updateOne: { filter: { [key]: row[key] }, update: { $setOnInsert: row }, upsert: true },
        })),
      )
    }
  } catch (err) {
    stop()
    throw err
  }
  return async () => {
    process.removeListener('exit', stop)
    const exit = once(child, 'exit')
    // A normal MongoDB shutdown closes the driver socket before replying.
    try {
      await mongoose.connection.db.admin().command({ shutdown: 1 })
    } catch {}
    await mongoose.disconnect()
    if (child.exitCode === null)
      await Promise.race([exit, new Promise((r) => setTimeout(r, 4000).unref())])
    stop()
  }
}
