import {expect} from '@playwright/test'
import type {Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

export const decode = (rel: string) => decodeURIComponent(new URL(rel, import.meta.url).pathname)
export const EVIDENCE = decode('../.planning/phases/01-receive-and-recover-a-case/evidence/')
export const SAMPLE = decode('../data/pudar-wbt-s6.csv')

/** An in-memory CSV register. `rows` are lines after the header `p,d,v`. */
export const csv = (rows: string, name = 'register.csv') => ({name, mimeType: 'text/csv', buffer: Buffer.from(`p,d,v\n${rows}\n`)})

type Fault = {mode: 'quota' | 'abort-after-writes' | 'open-fails' | 'stall-commit'; afterWrites?: number} | null
/** Test-only: sets the fault global the app reads on every write (see src/storage/faults.ts). */
export const setFault = (page: Page, fault: Fault) => page.evaluate(f => { (window as unknown as {__EVIDENCE_DESK_FAULTS__: unknown}).__EVIDENCE_DESK_FAULTS__ = f }, fault)
export const axe = async (page: Page) => (await new AxeBuilder({page}).analyze()).violations.map(v => `${v.id}: ${v.nodes[0]?.html.slice(0, 120)}`)
export const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)

/** Full-page screenshots at 1440 and 320 CSS px (viewport emulation, not a native device). */
export async function shot(page: Page, name: string) {
  for (const width of [1440, 320]) {
    await page.setViewportSize({width, height: width === 1440 ? 900 : 700})
    expect(await noOverflow(page), `page overflow at ${width} in ${name}`).toBe(true)
    await page.screenshot({path: `${EVIDENCE}/${name}-${width}.png`, fullPage: true})
  }
  await page.setViewportSize({width: 1440, height: 900})
}

/** Reading the committed stores straight from IndexedDB, independent of the app code. */
export const rawCounts = (page: Page) => page.evaluate(() => new Promise<Record<string, number>>((resolve, reject) => {
  const r = indexedDB.open('evidence-desk')
  r.onerror = () => reject(r.error)
  r.onsuccess = () => {
    const db = r.result
    const names = [...db.objectStoreNames]
    const tx = db.transaction(names, 'readonly')
    const out: Record<string, number> = {}
    for (const n of names) tx.objectStore(n).count().onsuccess = e => { out[n] = (e.target as IDBRequest<number>).result }
    tx.oncomplete = () => { db.close(); resolve(out) }
  }
}))

/** Map the three-column `p,d,v` register and fill the save row. `asset` is the entered asset context. */
export async function mapSmall(page: Page, asset = 'Synthetic panel set') {
  await page.getByLabel('Point label column', {exact: true}).selectOption('p')
  await page.getByLabel('Measurement date column', {exact: true}).selectOption('d')
  await page.getByLabel('Value column', {exact: true}).selectOption('v')
  await page.getByLabel('Or enter the asset context for every row').fill(asset)
  await page.getByLabel('How units are read', {exact: true}).selectOption('mm')
  await page.getByLabel('Measurement type', {exact: true}).fill('UT thickness')
  await page.getByLabel('Year-month-day').check()
  await page.getByLabel(/^Saved by/).fill('A. Reviewer')
  await page.getByLabel('I have checked how these columns, dates and units are read').check()
}
export const saveButton = (page: Page) => page.getByRole('button', {name: 'Save to this device'})
export const chooseNew = async (page: Page, file: ReturnType<typeof csv>) => {
  await page.getByLabel('Choose a CSV register').setInputFiles(file)
  await expect(page.getByRole('heading', {name: 'Confirm how this register is read'})).toBeVisible()
}
export const addToCase = async (page: Page, file: ReturnType<typeof csv>) => {
  await page.getByLabel('Add a register to this case').setInputFiles(file)
  await expect(page.getByRole('heading', {name: 'Confirm how this register is read'})).toBeVisible()
}
/** Create a case from a register and land on its case screen. */
export async function createCase(page: Page, file: ReturnType<typeof csv>, asset = 'Synthetic panel set') {
  await chooseNew(page, file)
  await mapSmall(page, asset)
  await expect(saveButton(page)).toBeEnabled()
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
}

/** Generic column mapping for any fixture. Fills mapping, unit, type, date format, actor and the confirmation. */
export async function mapBy(page: Page, m: {point: string; date: string; value: string; asset?: string; entered?: string}) {
  await page.getByLabel('Point label column', {exact: true}).selectOption(m.point)
  await page.getByLabel('Measurement date column', {exact: true}).selectOption(m.date)
  await page.getByLabel('Value column', {exact: true}).selectOption(m.value)
  if (m.asset) await page.getByLabel('Asset context column', {exact: true}).selectOption(m.asset)
  if (m.entered) await page.getByLabel('Or enter the asset context for every row').fill(m.entered)
  await page.getByLabel('How units are read', {exact: true}).selectOption('mm')
  await page.getByLabel('Measurement type', {exact: true}).fill('UT thickness')
  await page.getByLabel('Year-month-day').check()
  await page.getByLabel(/^Saved by/).fill('A. Reviewer')
  await page.getByLabel('I have checked how these columns, dates and units are read').check()
}

const fx = (n: string) => decode(`../fixtures/csv/SYNTHETIC-${n}.csv`)
export const CASES = {wbt: 'pudar-wbt-s6', p17: 'SYNTHETIC-p17-sheet-01', quarantine: 'SYNTHETIC-malformed-rows', longIds: 'SYNTHETIC-long-ids'}
/** Saves the four finish-gate cases through the real intake path, one at a time, and ends on the Cases screen. */
export async function seedCases(page: Page) {
  const steps: [string, Parameters<typeof mapBy>[1]][] = [
    [SAMPLE, {point: 'Grid_Position', date: 'Measurement_Date', value: 'Measured_Thickness_mm', asset: 'Tank'}],
    [fx('p17-sheet-01'), {point: 'panel', date: 'date', value: 'thickness_mm', entered: 'Synthetic panel set'}],
    [fx('malformed-rows'), {point: 'panel', date: 'date', value: 'thickness_mm', entered: 'Synthetic panel set'}],
    [fx('long-ids'), {point: 'point', date: 'date', value: 'value', asset: 'asset'}]]
  for (const [file, m] of steps) {
    await page.getByLabel('Choose a CSV register').setInputFiles(file)
    await expect(page.getByRole('heading', {name: 'Confirm how this register is read'})).toBeVisible()
    await mapBy(page, m)
    await expect(saveButton(page)).toBeEnabled()
    await saveButton(page).click()
    await expect(page.getByText(/Saved on this device · rev 1/)).toBeVisible()
    await page.getByRole('button', {name: 'Back to cases'}).click()
  }
}
