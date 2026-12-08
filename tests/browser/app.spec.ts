import { test, expect } from '@playwright/test'

test('mobile layout, real touch targets and input sizes at 320/375/390px and desktop', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(err.message))
  for (const width of [320, 375, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('./')
    await expect(page.getByRole('heading', { name: /Mạnh hơn/ })).toBeVisible()
    await page.getByLabel('Ngày tập', { exact: true }).fill('2026-12-07')
    await page.getByRole('button', { name: /Buổi chiều/ }).click()
    await page.getByRole('button', { name: 'Bắt đầu & lưu buổi tập' }).click()
    const measurements = await page.evaluate(() => {
      const visible = (el: Element) => el.getBoundingClientRect().width > 1 && el.getBoundingClientRect().height > 1
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        smallTargets: [...document.querySelectorAll('button,a,summary')].filter(visible).filter(el => el.getBoundingClientRect().height < 43.9).map(el => el.textContent?.slice(0, 60)),
        smallInputs: [...document.querySelectorAll('input:not([type=checkbox]):not([type=file]),select,textarea')].filter(visible).filter(el => parseFloat(getComputedStyle(el).fontSize) < 16).map(el => el.outerHTML.slice(0, 80)),
      }
    })
    expect(measurements.overflow, `${width}px overflow`).toBe(false)
    expect(measurements.smallTargets, `${width}px targets`).toEqual([])
    if (width <= 640) expect(measurements.smallInputs, `${width}px inputs`).toEqual([])
    expect(await page.locator('iframe').count()).toBe(0)
    if (width === 390 || width === 1280) {
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: testInfo.outputPath(`hero-${width}.png`) })
      await page.locator('.session-panel').scrollIntoViewIfNeeded()
      await page.screenshot({ path: testInfo.outputPath(`workout-${width}.png`) })
    }
    await page.evaluate(() => localStorage.clear())
  }
  expect(errors).toEqual([])
})

test('morning/afternoon logs survive reload independently, recover after football and complete a session', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await page.getByLabel('Ngày tập', { exact: true }).fill('2026-12-07')
  await page.getByRole('button', { name: 'Rút gọn 7 phút' }).click()
  await page.getByRole('textbox', { name: /Đi tại chỗ nhịp vừa, set 1/ }).fill('240')
  await page.getByRole('button', { name: 'Xong Đi tại chỗ nhịp vừa set 1', exact: true }).click()
  await page.getByRole('button', { name: 'Hoàn thành buổi tập', exact: true }).click()
  await page.getByRole('button', { name: /Buổi chiều/ }).click()
  await page.getByRole('button', { name: 'Bắt đầu & lưu buổi tập' }).click()
  await page.getByRole('article', { name: 'Bài 1: Hít đất vào tường', exact: true }).getByRole('textbox', { name: 'Hít đất vào tường, set 1, kết quả (lần)', exact: true }).fill('10')
  await page.reload()
  await page.getByLabel('Ngày tập', { exact: true }).fill('2026-12-07')
  await page.getByRole('button', { name: /Buổi chiều/ }).click()
  await expect(page.getByRole('article', { name: 'Bài 1: Hít đất vào tường', exact: true }).getByRole('textbox', { name: 'Hít đất vào tường, set 1, kết quả (lần)', exact: true })).toHaveValue('10')
  await page.getByRole('button', { name: /Buổi sáng/ }).click()
  await expect(page.getByRole('button', { name: /Đã hoàn thành/ })).toBeVisible()
  await page.getByLabel('Ngày tập', { exact: true }).fill('2026-12-11')
  await expect(page.getByRole('button', { name: 'T6 11 Chân', exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Buổi chiều/ }).click()
  await expect(page.getByText('Sau đá bóng:', { exact: false }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Hồi phục 8 phút' }).click()
  await expect(page.getByRole('heading', { name: 'Hồi phục nhẹ', exact: true })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /Thả lỏng và vận động khớp, set 1/ })).toBeVisible()
  const logs = await page.evaluate(() => JSON.parse(localStorage.getItem('calisthenic:data')!).logs)
  expect(logs['2026-12-07:am'].completed).toBe(true)
  expect(logs['2026-12-07:pm'].blocks.push.sets[0].value).toBe('10')
  expect(logs['2026-12-11:pm'].mode).toBe('recovery')
})

test('search, on-demand media, skill replacement and backup round trip leave Gym untouched', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => localStorage.setItem('gym-coach:log', '{"untouched":true}'))
  await page.getByRole('searchbox', { name: 'Tìm bài tập' }).fill('dead bug')
  await expect(page.locator('.library-card')).toHaveCount(1)
  await page.locator('.library-card summary').click()
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '<p>External player placeholder</p>' }))
  await page.getByRole('button', { name: 'Xem minh họa' }).click()
  await expect(page.locator('iframe')).toHaveCount(1)
  await page.getByLabel('Ngày tập', { exact: true }).fill('2026-12-07')
  await page.getByRole('button', { name: /Buổi chiều/ }).click()
  await page.getByRole('button', { name: 'Bắt đầu & lưu buổi tập' }).click()
  const core = page.locator('.exercise-block').filter({ has: page.getByRole('heading', { name: 'Bọ chết', exact: true }) })
  await core.getByText('Tùy chọn thay bằng skill · không dành cho người mới', { exact: true }).click()
  page.once('dialog', dialog => dialog.accept())
  await core.getByLabel('Skill thay block core-a', { exact: true }).selectOption('l-sit')
  await expect(page.locator('.exercise-block').filter({ has: page.getByRole('heading', { name: 'L-sit trên sàn', exact: true }) })).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Xuất JSON' }).click()
  const download = await downloadPromise
  const path = await download.path()
  if (!path) throw new Error('Missing backup download')
  page.once('dialog', dialog => dialog.accept())
  await page.getByLabel('Chọn file sao lưu JSON').setInputFiles(path)
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('gym-coach:log'))).toBe('{"untouched":true}')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('calisthenic:data')!).logs['2026-12-07:pm'].blocks['core-a'].skillId)).toBe('l-sit')
})

test('corrupt storage blocks writes and invalid import keeps existing data', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => localStorage.setItem('calisthenic:data', '{broken'))
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Không đọc được dữ liệu')
  await expect(page.getByRole('button', { name: 'Bắt đầu & lưu buổi tập' })).toBeDisabled()
  expect(await page.evaluate(() => localStorage.getItem('calisthenic:data'))).toBe('{broken')
  page.once('dialog', dialog => dialog.accept())
  await page.getByLabel('Khôi phục dữ liệu từ JSON', { exact: true }).setInputFiles({ name: 'recovery.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ schemaVersion: 1, logs: {}, skills: {}, timer: { endAt: null, remainingMs: 0 } })) })
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Bắt đầu & lưu buổi tập' })).toBeEnabled()
  const before = await page.evaluate(() => localStorage.getItem('calisthenic:data'))
  await page.getByLabel('Chọn file sao lưu JSON').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"schemaVersion":2}') })
  await expect(page.getByRole('alert')).toContainText('không đúng cấu trúc')
  expect(await page.evaluate(() => localStorage.getItem('calisthenic:data'))).toBe(before)
})

test('mobile timer is reachable while scrolling, uses elapsed time and resets without covering navigation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.clock.install({ time: new Date('2026-12-07T08:00:00+07:00') })
  await page.goto('./')
  await page.getByRole('button', { name: '90s', exact: true }).click()
  await expect(page.getByRole('timer')).toHaveText('01:30')
  const timer = await page.getByRole('complementary', { name: 'Đồng hồ nghỉ' }).boundingBox()
  const nav = await page.getByRole('navigation', { name: 'Điều hướng chính' }).boundingBox()
  expect(timer && nav && timer.y + timer.height <= nav.y).toBeTruthy()
  await page.getByRole('button', { name: 'Tạm dừng đồng hồ' }).click()
  await page.clock.fastForward(20000)
  await expect(page.getByRole('timer')).toHaveText('01:30')
  await page.getByRole('button', { name: 'Tiếp tục đồng hồ' }).click()
  await page.clock.fastForward(95000)
  await expect(page.getByRole('timer')).toHaveText('00:00')
  await page.getByRole('button', { name: 'Đặt lại đồng hồ' }).click()
  await expect(page.locator('.rest-timer')).not.toHaveClass(/is-active/)
})

test('storage quota failures show an error without claiming the workout was saved', async ({ page }) => {
  await page.goto('./')
  await page.getByLabel('Ngày tập', { exact: true }).fill('2026-12-07')
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Quota exceeded', 'QuotaExceededError') }
  })
  await page.getByRole('button', { name: 'Bắt đầu & lưu buổi tập' }).click()
  await expect(page.getByRole('alert')).toContainText('Chưa lưu thay đổi')
  await expect(page.getByRole('button', { name: 'Bắt đầu & lưu buổi tập' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('calisthenic:data'))).toBeNull()
})
