import { expect, test, type Page } from '@playwright/test'

const panel = (page: Page, name: string) => page.getByRole('region', { name })
const dialog = (page: Page) => page.getByRole('dialog')

test.describe('touch layout (390x844)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('tapping a panel opens it in a dialog', async ({ page }) => {
    await page.goto('/')
    await panel(page, 'Skills').tap()
    await expect(dialog(page)).toBeVisible()
    await expect(dialog(page)).toContainText('Python')
  })

  test('page behind the dialog is inert and focus stays inside it', async ({ page }) => {
    await page.goto('/')
    await panel(page, 'About').tap()
    await expect(page.locator('main')).toHaveAttribute('inert', '')
    const focusInDialog = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))
    expect(focusInDialog).toBe(true)
  })

  test('Escape closes the dialog and returns focus to the panel', async ({ page }) => {
    await page.goto('/')
    const opener = panel(page, 'Projects').getByRole('button', { name: 'Projects' })
    await opener.focus()
    await page.keyboard.press('Enter')
    await expect(dialog(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog(page)).toHaveCount(0)
    await expect(page.locator('main')).not.toHaveAttribute('inert', '')
    await expect(opener).toBeFocused()
  })

  test('layout has no horizontal overflow and the figure comes before the side panels', async ({ page }) => {
    await page.goto('/')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(overflow).toBe(false)
    const figureY = await page.locator('.figure-col').evaluate(el => el.getBoundingClientRect().y)
    const sideY = await page.locator('aside').evaluate(el => el.getBoundingClientRect().y)
    expect(figureY).toBeLessThan(sideY)
  })
})

test.describe('desktop (1280x800)', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('double-clicking a panel opens it', async ({ page }) => {
    await page.goto('/')
    await panel(page, 'Experience').dblclick()
    await expect(dialog(page)).toBeVisible()
  })

  test('panels stay on top of the figure while the arm points at them', async ({ page }) => {
    await page.goto('/')
    const svg = await page.locator('svg[role="group"]').boundingBox()
    if (!svg) throw new Error('figure not found')
    await page.mouse.click(svg.x + svg.width * 0.85, svg.y + svg.height * 0.35)
    const box = await panel(page, 'Skills').boundingBox()
    if (!box) throw new Error('Skills panel not found')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 })
    await page.waitForTimeout(500)
    const coveredByFigure = await page.evaluate(() => {
      const sec = document.querySelector('section[aria-labelledby="skills-heading"]') as HTMLElement
      const r = sec.getBoundingClientRect()
      let count = 0
      for (let fx = 0.05; fx < 1; fx += 0.05) for (let fy = 0.05; fy < 1; fy += 0.05) {
        const el = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy) as Element | null
        if (el?.closest('svg')) count++
      }
      return count
    })
    expect(coveredByFigure).toBe(0)
  })

  test('double-clicking a contact link in the card opens the popup without following the link', async ({ page }) => {
    await page.goto('/')
    let opened = false
    page.on('popup', () => { opened = true })
    await panel(page, 'Contact').getByText('LinkedIn').dblclick()
    await expect(dialog(page)).toBeVisible()
    await page.waitForTimeout(400)
    expect(opened).toBe(false)
  })

  test('single-clicking a contact link in the card still follows it', async ({ page }) => {
    await page.goto('/')
    const popupPromise = page.waitForEvent('popup')
    await panel(page, 'Contact').getByText('LinkedIn').click()
    const popup = await popupPromise
    expect(popup).toBeTruthy()
    await expect(dialog(page)).toHaveCount(0)
  })

  test('pressing Enter on a contact link follows it instead of opening the popup', async ({ page }) => {
    await page.goto('/')
    const tabPromise = page.context().waitForEvent('page')
    await panel(page, 'Contact').getByRole('link', { name: 'LinkedIn' }).focus()
    await page.keyboard.press('Enter')
    expect(await tabPromise).toBeTruthy()
    await expect(dialog(page)).toHaveCount(0)
  })

  test('ctrl-clicking a contact link keeps the browser default instead of navigating in place', async ({ page }) => {
    await page.goto('/')
    const tabPromise = page.context().waitForEvent('page')
    await panel(page, 'Contact').getByRole('link', { name: 'LinkedIn' }).click({ modifiers: ['Control'] })
    expect(await tabPromise).toBeTruthy()
    await expect(dialog(page)).toHaveCount(0)
  })

  test('the About card shows a short preview and the popup shows the full bio', async ({ page }) => {
    await page.goto('/')
    await expect(panel(page, 'About')).not.toContainText('Tottenham')
    await panel(page, 'About').dblclick()
    await expect(dialog(page)).toContainText('Tottenham')
  })

  test('clicking the backdrop closes the dialog', async ({ page }) => {
    await page.goto('/')
    await panel(page, 'Contact').dblclick()
    await expect(dialog(page)).toBeVisible()
    await page.mouse.click(5, 400)
    await expect(dialog(page)).toHaveCount(0)
  })

  test('right hand opens About from the keyboard', async ({ page }) => {
    await page.goto('/')
    const hand = page.getByRole('button', { name: 'Open About' })
    await hand.focus()
    await page.keyboard.press('Space')
    await expect(dialog(page)).toContainText('About')
  })
})
