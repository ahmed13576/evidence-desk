import {test, expect} from '@playwright/test'
import type {Page} from '@playwright/test'
import {EVIDENCE, SAMPLE, axe, csv, decode, mapBy, noOverflow, saveButton} from './support.ts'

const P17 = decode('../fixtures/csv/SYNTHETIC-p17-sheet-01.csv')

const horizontallyVisible = (page: Page, selector: string) => page.$$eval(selector, els => els.length > 0 && els.every(e => {
  const r = e.getBoundingClientRect()
  return r.left >= 0 && r.right <= innerWidth + 0.5
}))
const noInnerScroll = (page: Page) => page.$$eval('main .scroll', els => els.every(e => e.scrollWidth <= e.clientWidth))

test('F2: at 320 and 768 px the candidate label, the source line and the SHA-256 are visible without sideways scrolling', async ({page}) => {
  await page.goto('/desk')
  await page.getByLabel('Choose a CSV register').setInputFiles(P17)
  await mapBy(page, {point: 'panel', date: 'date', value: 'thickness_mm', entered: 'Synthetic panel set'})
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
  await expect(page.locator('.counts')).toContainText('1 with competing values')
  for (const width of [320, 768]) {
    await page.setViewportSize({width, height: 800})
    expect(await noOverflow(page), `page at ${width}`).toBe(true)
    expect(await noInnerScroll(page), `a table region scrolls sideways at ${width}`).toBe(true)
    expect(await horizontallyVisible(page, '.stack-cand'), `candidate label at ${width}`).toBe(true)
    expect(await horizontallyVisible(page, '.stack-src'), `source line at ${width}`).toBe(true)
    expect(await horizontallyVisible(page, '.mono-line'), `SHA-256 at ${width}`).toBe(true)
    const conflictRows = page.getByRole('region', {name: 'Observations at P-17 table'}).locator('tbody tr', {hasText: 'Conflict: 2 candidates'})
    await expect(conflictRows).toHaveCount(2)
    await expect(conflictRows.first()).toContainText('line 4')
    await expect(conflictRows.nth(1)).toContainText('line 5')
    expect(await axe(page)).toEqual([])
    await page.screenshot({path: `${EVIDENCE}/p03-narrow-p17-conflict-${width}.png`, fullPage: true})
  }
  await page.setViewportSize({width: 1440, height: 900})
  await page.goto('/desk')
  await page.getByLabel('Choose a CSV register').setInputFiles(SAMPLE)
  await mapBy(page, {point: 'Grid_Position', date: 'Measurement_Date', value: 'Measured_Thickness_mm', asset: 'Tank'})
  await saveButton(page).click()
  await expect(page.locator('.counts')).toContainText('420 observed records at 40 points')
  for (const width of [320, 768]) {
    await page.setViewportSize({width, height: 800})
    expect(await noInnerScroll(page), `WBT-S6 table region scrolls sideways at ${width}`).toBe(true)
    expect(await horizontallyVisible(page, '.mono-line'), `WBT-S6 SHA-256 at ${width}`).toBe(true)
  }
})

test('F5: 60 bad rows: the preview says how many are not listed, the case lists every one, counts agree after reload', async ({page}) => {
  const bad = Array.from({length: 60}, (_, i) => `Z${i + 1},not-a-date,7.5`).join('\n')
  await page.goto('/desk')
  await page.getByLabel('Choose a CSV register').setInputFiles(csv(`A1,2026-03-15,7.6\n${bad}`, 'sixty-bad.csv'))
  await mapBy(page, {point: 'p', date: 'd', value: 'v', entered: 'Synthetic panel set'})
  await expect(page.locator('#q-count')).toContainText('60 rows will be quarantined')
  await expect(page.locator('.q-list button')).toHaveCount(50)
  await expect(page.getByText('10 more quarantined rows are not shown here; all are saved and listed on the case.')).toBeVisible()
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
  await expect(page.locator('.counts')).toContainText('1 observed records at 1 point · 60 rows quarantined')
  await page.reload()
  const rows = page.getByRole('region', {name: 'Quarantined rows table'}).locator('tbody tr')
  await expect(rows).toHaveCount(60)
  await expect(rows.first()).toContainText('Z1')
  await expect(rows.last()).toContainText('Z60')
  await page.setViewportSize({width: 320, height: 800})
  expect(await noInnerScroll(page), 'quarantine table scrolls sideways at 320').toBe(true)
  expect(await axe(page)).toEqual([])
  await page.screenshot({path: `${EVIDENCE}/p03-quarantine-60-320.png`, fullPage: true})
})

test('F8: at 320 and 768 px the Intake preview shows the date and millimetre value the mapping produces, and the row status, without sideways scrolling', async ({page}) => {
  await page.goto('/desk')
  await page.getByLabel('Choose a CSV register').setInputFiles(decode('../fixtures/csv/SYNTHETIC-malformed-rows.csv'))
  await mapBy(page, {point: 'panel', date: 'date', value: 'thickness_mm', entered: 'Synthetic panel set'})
  const preview = page.getByRole('region', {name: 'Preview of the first rows'})
  await expect(preview.locator('tbody tr#prev-row-6')).toContainText('Quarantined: not a valid thickness')
  for (const width of [320, 768]) {
    await page.setViewportSize({width, height: 800})
    expect(await noOverflow(page), `page at ${width}`).toBe(true)
    expect(await noInnerScroll(page), `the preview scrolls sideways at ${width}`).toBe(true)
    expect(await horizontallyVisible(page, '.prev-read'), `the as-read cell at ${width}`).toBe(true)
    expect(await horizontallyVisible(page, '.prev-status'), `the row status at ${width}`).toBe(true)
    await expect(preview.locator('tbody tr#prev-row-2')).toContainText('2026-03-01')
    await expect(preview.locator('tbody tr#prev-row-2')).toContainText('7.60 mm')
    expect(await axe(page)).toEqual([])
    await page.screenshot({path: `${EVIDENCE}/p03-narrow-intake-preview-${width}.png`, fullPage: true})
  }
})
