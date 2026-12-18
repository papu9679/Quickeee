import { test, expect } from '@playwright/test'
import express from 'express'
import { once } from 'node:events'
import { app } from '../server/app.js'
import { connectDB } from '../server/config/db.js'

let server, close, url
test.beforeAll(async () => {
  const host = express()
  if (!process.env.TEST_MOCK) {
    close = await connectDB({ test: true })
    host.use(express.static('client/dist'))
    host.use(app)
  } else host.use(express.static('client/dist-mock'))
  server = host.listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port
})
test.afterAll(async () => {
  server?.close()
  await close?.()
})
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto(url)
  await expect(page.locator('article')).toHaveCount(12)
})
const button = (page, name) => page.getByRole('button', { name, exact: true })
async function add(page, style = 'Nike Dunk Low Retro') {
  await button(page, 'Choose size for ' + style).click()
  await expect(button(page, 'Add to bag')).toBeDisabled()
  await button(page, 'UK 8').click()
  await button(page, 'Add to bag').click()
  await button(page, 'View bag').click()
  await expect(page.getByText('Shopping bag (1)')).toBeVisible()
}
for (const [device, width, height] of [
  ['desktop', 1440, 960],
  ['mobile', 360, 800],
]) {
  test(device + ' purchase and receipt', async ({ page }) => {
    await page.setViewportSize({ width, height })
    const snap = async (name) => {
      await page.evaluate(() => document.fonts.ready)
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      if (process.env.CAPTURE_SCREENS) {
        // Capture the fixed footer at the bottom of the document instead of across the content.
        const fullHeight = await page.evaluate(() => document.documentElement.scrollHeight)
        await page.setViewportSize({ width, height: fullHeight })
        await page.screenshot({
          path: 'docs/screenshots/' + device + '/' + name + '.png',
          fullPage: true,
          animations: 'disabled',
        })
        await page.setViewportSize({ width, height })
      }
    }
    await snap('1-shop')
    await add(page)
    await snap('2-bag')
    await button(page, 'Apply coupon').click()
    await expect(page.getByText('Best offer')).toBeVisible()
    await snap('3-coupons')
    await page.getByPlaceholder('Enter coupon code').fill('oops')
    await button(page, 'Apply').click()
    await expect(page.getByRole('alert')).toContainText('recognised')
    await button(page, 'Apply KICKS15').click()
    await expect(page.getByText('KICKS15 applied')).toBeVisible()
    await page.reload()
    await expect(page.getByText('KICKS15 applied')).toBeVisible()
    await button(page, 'Checkout').click()
    const pay = button(page, 'Pay ₹3,824')
    await expect(pay).toBeDisabled()
    await page.getByPlaceholder('shopper@upi').fill('wrong')
    await expect(pay).toBeDisabled()
    await page.getByPlaceholder('shopper@upi').fill('fail@upi')
    await pay.click()
    await expect(pay).toHaveCount(0)
    await expect(page.getByRole('alert')).toContainText('Payment failed')
    await button(page, 'Google Pay').click()
    await snap('4-checkout')
    await pay.click()
    await expect(page.getByText('Order confirmed!')).toBeVisible()
    await snap('5-success')
    const file = page.waitForEvent('download')
    await button(page, 'Download receipt').click()
    expect((await file).suggestedFilename()).toMatch(/^SS-.*txt$/)
    await button(page, 'Continue shopping').click()
    await expect(button(page, 'Bag, 0 items')).toBeVisible()
    await expect(page.locator('article')).toHaveCount(12)
  })
}
test('filters, search, quantity, delivery, wish and undo', async ({ page }) => {
  await page.getByLabel('Sort by').selectOption('Price: low to high')
  await expect(page.locator('article').first()).toContainText('Converse')
  await button(page, 'Filters').click()
  await button(page, 'Running').click()
  await button(page, 'Apply filters').click()
  await expect(page.locator('article')).toHaveCount(4)
  const search = page.getByLabel('Search sneakers')
  await search.fill('missing')
  await search.press('Enter')
  await expect(page.getByText('No sneakers found')).toBeVisible()
  await page.getByLabel('Search sneakers').fill('converse')
  await page.getByLabel('Search sneakers').press('Enter')
  await add(page, 'Converse Chuck Taylor All Star')
  await expect(page.getByText('Add ₹101 more for free delivery')).toBeVisible()
  await page.getByLabel('Size for Chuck Taylor All Star').selectOption('9')
  await button(page, 'Increase quantity').click()
  await expect(page.getByText('You’ve unlocked free delivery')).toBeVisible()
  await button(page, 'Apply coupon').click()
  await button(page, 'Apply LACEUP').click()
  await button(page, 'Decrease quantity').click()
  await expect(page.getByText('Coupon removed.')).toBeVisible()
  await button(page, 'Move to wishlist').click()
  await expect(page.getByText('Your bag is empty')).toBeVisible()
  await expect(button(page, 'Wishlist, 1 saved')).toBeVisible()
  await button(page, 'Undo').click()
  await expect(page.getByLabel('Size for Chuck Taylor All Star')).toHaveValue('9')
  await button(page, 'Remove').click()
  await expect(page.getByText('Your bag is empty')).toBeVisible()
})
test('address, net banking, COD and card gating, no card data sent', async ({ page }) => {
  await add(page)
  await button(page, 'Increase quantity').click()
  await button(page, 'Checkout').click()
  const pay = button(page, 'Pay ₹8,998')
  await expect(page.getByRole('radio', { name: /Cash on delivery/ })).toBeDisabled()
  await button(page, 'Change').click()
  await button(page, 'Add address').click()
  for (const [name, val] of [
    ['Full name', 'Test Shopper'],
    ['House number and street', '12 Demo Street'],
    ['City', 'Mumbai'],
    ['PIN code', '400001'],
  ])
    await page.getByLabel(name).fill(val)
  await button(page, 'Use this address').click()
  await expect(page.getByText('Test Shopper')).toBeVisible()
  await page.getByRole('radio', { name: 'Net banking' }).check()
  await expect(pay).toBeDisabled()
  await button(page, 'Axis Bank').click()
  await expect(pay).toBeEnabled()
  await page.getByRole('radio', { name: 'Card' }).check()
  await page.getByPlaceholder('0000 0000 0000 0000').fill('4242424242424242')
  await expect(page.getByText('Visa')).toBeVisible()
  await page.getByLabel('Expiry').fill('0120')
  await page.getByLabel('CVV').fill('123')
  await page.getByLabel('Name on card').fill('Test Shopper')
  await expect(pay).toBeDisabled()
  await page.getByLabel('Expiry').fill('1235')
  const sent = []
  page.on('request', (r) => {
    if (r.method() === 'POST') sent.push(r.postData())
  })
  await pay.click()
  await expect(page.getByText('Order confirmed!')).toBeVisible()
  expect(sent.length).toBe(process.env.TEST_MOCK ? 0 : 1)
  expect(JSON.stringify(sent)).not.toMatch(/4242|Test Shopper|cvv/)
})
test('cash on delivery receipt', async ({ page }) => {
  await add(page)
  await button(page, 'Checkout').click()
  await page.getByRole('radio', { name: 'Cash on delivery' }).check()
  await button(page, 'Order for ₹4,499').click()
  await expect(page.getByText('Due on delivery')).toBeVisible()
})
test('tablet layout, merge two sizes and remove a manually applied code', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await add(page)
  await button(page, 'Continue shopping').click()
  await button(page, 'Choose size for Nike Dunk Low Retro').click()
  await button(page, 'UK 9').click()
  await button(page, 'Add to bag').click()
  await button(page, 'View bag').click()
  await expect(page.locator('article')).toHaveCount(2)
  await page.getByLabel('Size for Dunk Low Retro').first().selectOption('9')
  await expect(page.locator('article')).toHaveCount(1)
  await expect(button(page, 'Bag, 2 items')).toBeVisible()
  await button(page, 'Apply coupon').click()
  await page.getByPlaceholder('Enter coupon code').fill(' fresh20 ')
  await button(page, 'Apply').click()
  await expect(page.getByText('FRESH20 applied')).toBeVisible()
  await expect(page.getByRole('definition').filter({ hasText: '₹7,498' })).toBeVisible()
  await button(page, 'Remove coupon').click()
  await expect(button(page, 'Apply coupon')).toBeVisible()
  await button(page, 'Checkout').click()
  await expect(button(page, 'Pay ₹8,998')).toBeDisabled()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(768)
})
