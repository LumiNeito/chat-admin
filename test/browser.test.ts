import { test } from '@playwright/test'

test('test browser', async ({ page }) => {
  await page.goto('http://localhost:3000/auth')

  await page.pause()
})
