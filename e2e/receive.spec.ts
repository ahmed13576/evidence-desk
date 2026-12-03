import {test, expect} from '@playwright/test'
import type {Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const decode = (rel: string) => decodeURIComponent(new URL(rel, import.meta.url).pathname)
const SAMPLE = decode('../data/pudar-wbt-s6.csv')
const EVIDENCE = decode('../.planning/phases/01-receive-and-recover-a-case/evidence/')

/** Records every text the app shows for a loading state and every CSP violation, before any page script runs. */
async function watch(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as {__seen: string[]; __csp: string[]}
    w.__seen = []; w.__csp = []
    addEventListener('securitypolicyviolation', e => w.__csp.push(`${e.violatedDirective} ${e.blockedURI}`))
    new MutationObserver(() => {
      const t = document.body?.innerText ?? ''
      for (const m of t.matchAll(/(Loading cases from this browser|Opening [^\n]+|Reading [^\n]+)/g)) if (!w.__seen.includes(m[1])) w.__seen.push(m[1])
    }).observe(document, {childList: true, subtree: true, characterData: true})
  })
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as {__seen: string[]}).__seen)
const violations = (page: Page) => page.evaluate(() => (window as unknown as {__csp: string[]}).__csp)

test('receive the published WBT-S6 register, save it, reload and reopen the same evidence', async ({page}) => {
  const problems: string[] = []
  page.on('pageerror', e => problems.push(`pageerror: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') problems.push(`console: ${m.text()}`) })
  await watch(page)

  await page.goto('/desk')
  await expect(page.getByRole('heading', {name: 'Evidence Desk', level: 1})).toBeVisible()
  await expect(page.getByText('No saved cases in this browser yet')).toBeVisible()
  expect(await seen(page)).toContain('Loading cases from this browser')

  await page.getByLabel('Choose a CSV register').setInputFiles(SAMPLE)
  await expect(page.getByRole('heading', {name: 'Confirm how this register is read'})).toBeVisible()
  expect(await seen(page)).toContain('Reading pudar-wbt-s6.csv')
  const save = page.getByRole('button', {name: 'Save to this device'})
  await expect(save).toBeDisabled()
  await expect(page.locator('#save-reason')).toContainText('Choose the point label column.')

  const steps: [string, () => Promise<unknown>][] = [
    ['point label', () => page.getByLabel('Point label column', {exact: true}).selectOption('Grid_Position')],
    ['date column', () => page.getByLabel('Measurement date column', {exact: true}).selectOption('Measurement_Date')],
    ['value column', () => page.getByLabel('Value column', {exact: true}).selectOption('Measured_Thickness_mm')],
    ['asset column', () => page.getByLabel('Asset context column', {exact: true}).selectOption('Tank')],
    ['unit', () => page.getByLabel('How units are read', {exact: true}).selectOption('mm')],
    ['record id', () => page.getByLabel('Source record ID column (optional)', {exact: true}).selectOption('Reading_ID')],
    ['source system', () => page.getByLabel('Source system for these record IDs').fill('Pudar 2025 Appendix A')],
    ['measurement type', () => page.getByLabel('Measurement type', {exact: true}).fill('UT thickness')],
    ['date format', () => page.getByLabel('Year-month-day').check()],
    ['actor', () => page.getByLabel(/^Saved by/).fill('A. Reviewer')],
    ['confirm', () => page.getByLabel('I have checked how these columns, dates and units are read').check()]
  ]
  for (const [i, [name, act]] of steps.entries()) {
    await expect(save, `before ${name}`).toBeDisabled()
    await act()
    if (i < steps.length - 1) await expect(save, `after ${name}`).toBeDisabled()
  }
  await expect(save).toBeEnabled()
  await expect(page.locator('#save-reason')).toContainText('Ready: 420 observed records will be saved')
  const firstRow = page.getByRole('region', {name: 'Preview of the first rows'}).locator('tbody tr').first()
  await expect(firstRow).toContainText('2022-05-14')
  await expect(firstRow).toContainText('19.67')
  expect((await new AxeBuilder({page}).analyze()).violations.map(v => v.id)).toEqual([])

  await save.click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
  await expect(page.getByRole('heading', {name: 'pudar-wbt-s6', level: 1})).toBeVisible()

  await page.goto('/desk')
  await page.reload()
  await expect(page.getByRole('button', {name: 'Open pudar-wbt-s6'})).toBeVisible()
  await expect(page.getByText('WBT-S6 · rev 1 · 1 import')).toBeVisible()
  await page.getByRole('button', {name: 'Open pudar-wbt-s6'}).click()
  expect(await seen(page)).toContain('Opening pudar-wbt-s6')
  await expect(page.locator('.counts')).toHaveText(/420 observed records at 40 points/)
  await expect(page.getByText('rev 1 (current)')).toBeVisible()
  await expect(page.getByText('8c26e56b4063bf97f760e6b334e828687197d7be51450672e57bb23d4ae387d4')).toBeVisible()
  await expect(page.getByText('A. Pudar (2025)')).toBeVisible()
  await expect(page.getByRole('link', {name: 'CC BY 4.0'})).toBeVisible()

  const list = page.getByRole('listbox', {name: 'Points'})
  await list.getByRole('option', {name: /^A5/}).click()
  await expect(list.getByRole('option', {name: /^A5/})).toContainText('10 observations')
  await expect(page.getByRole('region', {name: 'Observations at A5 table'}).locator('tbody tr')).toHaveCount(10)
  await list.focus()
  await page.keyboard.press('ArrowDown')
  const next = await list.locator('[aria-selected=true] .pt-label').innerText()
  expect(next).not.toBe('A5')
  await expect(page.getByRole('heading', {level: 3})).toContainText(`WBT-S6 / ${next}`)
  await page.keyboard.press('Home')
  await expect(list.locator('[aria-selected=true]')).toHaveCount(1)

  expect((await new AxeBuilder({page}).analyze()).violations.map(v => v.id)).toEqual([])
  await page.setViewportSize({width: 1440, height: 900})
  await page.screenshot({path: `${EVIDENCE}/p01-reopened-1440.png`, fullPage: true})
  await page.setViewportSize({width: 320, height: 700})
  await page.screenshot({path: `${EVIDENCE}/p01-reopened-320.png`, fullPage: true})
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.setViewportSize({width: 1440, height: 900})

  await page.getByLabel('Add a register to this case').setInputFiles(SAMPLE)
  await expect(page.getByRole('heading', {name: 'Confirm how this register is read'})).toBeVisible()
  await expect(page.locator('.identity')).toContainText('Adding to case pudar-wbt-s6 · rev 1 (current)')

  expect(await violations(page)).toEqual([])
  expect(problems).toEqual([])
})
