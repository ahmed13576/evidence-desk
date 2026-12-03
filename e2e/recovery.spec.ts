import {test, expect} from '@playwright/test'
import type {Page} from '@playwright/test'
import {addToCase, axe, chooseNew, createCase, csv, mapSmall, rawCounts, saveButton, setFault, shot} from './support.ts'

const ROWS = 'A1,2026-03-15,7.6\nA5,2026-03-15,7.4\nB2,2026-03-15,7.2'
const NEXT = csv('C3,2026-03-16,6.9', 'next.csv')

function guard(page: Page) {
  const problems: string[] = []
  page.on('pageerror', e => problems.push(`pageerror: ${e.message}`))
  page.on('dialog', d => { throw new Error(`unexpected dialog: ${d.message()}`) })
  return problems
}
const unsavedEverywhere = async (page: Page) => expect(page.getByText(/Saved on this device/)).toHaveCount(0)

test('exact reimport adds nothing; another mapping is a reinterpretation; returning to the first mapping is a new one', async ({page}) => {
  const problems = guard(page)
  await page.goto('/desk')
  await createCase(page, csv(ROWS))
  await expect(page.locator('.counts')).toContainText('3 observed records at 3 points')

  await addToCase(page, csv(ROWS, 'renamed-copy.csv'))
  await mapSmall(page)
  await saveButton(page).click()
  await expect(page.getByRole('status').filter({hasText: 'Already imported as import 1 on'})).toContainText('Nothing was added.')
  await unsavedEverywhere(page)
  expect(await axe(page)).toEqual([])
  await shot(page, 'p03-already-imported')
  await page.getByRole('status').getByRole('button', {name: /^Back to /}).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
  await expect(page.getByRole('region', {name: 'Imports table'}).locator('tbody tr')).toHaveCount(1)

  await addToCase(page, csv(ROWS))
  await mapSmall(page, 'Second panel set')
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 2')).toBeVisible()
  await expect(page.getByText('register.csv: Mapping in effect: v2')).toBeVisible()
  await expect(page.getByText('Reinterpreted by mapping v2')).toBeVisible()
  await expect(page.locator('.counts')).toContainText('3 observed records at 3 points')
  await expect(page.locator('.counts')).not.toContainText('competing')
  await expect(page.getByRole('region', {name: 'Imports table'}).locator('tbody tr')).toHaveCount(2)
  await expect(page.getByText('superseded, not counted')).toBeVisible()
  expect(await axe(page)).toEqual([])
  await shot(page, 'p03-reinterpreted')

  await addToCase(page, csv(ROWS))
  await mapSmall(page)
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 3')).toBeVisible()
  await expect(page.getByText('Reinterpreted by mapping v3')).toBeVisible()
  await expect(page.getByText('register.csv: Mapping in effect: v3')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Saved on this device · rev 3')).toBeVisible()
  expect(problems).toEqual([])
})

for (const [mode, name, text, extra] of [
  ['quota', 'not-saved-quota', 'Not saved: browser storage is full. Your draft is kept. Free space in this browser, then retry.', ''],
  ['abort-after-writes', 'not-saved-generic', 'Not saved: the browser refused the write. Your draft is kept.', '']
] as const) {
  test(`${mode}: nothing changes after reload, the draft stays, Retry saves only once the fault is cleared${extra}`, async ({page}) => {
    const problems = guard(page)
    await page.goto('/desk')
    await createCase(page, csv(ROWS))
    const before = await rawCounts(page)
    await addToCase(page, NEXT)
    await mapSmall(page)
    await setFault(page, {mode, afterWrites: 2})
    await saveButton(page).click()
    const alert = page.getByRole('alert').filter({hasText: 'Not saved'})
    await expect(alert).toContainText(text)
    await unsavedEverywhere(page)
    await expect(page.getByRole('region', {name: 'Preview of the first rows'})).toContainText('C3')
    expect(await axe(page)).toEqual([])
    await shot(page, `p03-${name}`)
    expect(await rawCounts(page), 'a failed write changed a store').toEqual(before)

    await page.reload()
    await page.getByRole('button', {name: /^Open register/}).click()
    await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
    await expect(page.locator('.counts')).toContainText('3 observed records at 3 points')
    expect(await rawCounts(page)).toEqual(before)

    await addToCase(page, NEXT)
    await mapSmall(page)
    await setFault(page, {mode, afterWrites: 2})
    await saveButton(page).click()
    await expect(alert).toContainText(text)
    await setFault(page, null)
    await alert.getByRole('button', {name: 'Retry'}).click()
    await expect(page.getByText('Saved on this device · rev 2')).toBeVisible()
    await expect(page.locator('.counts')).toContainText('4 observed records at 4 points')
    expect(problems).toEqual([])
  })
}

test('a page closed mid-write reopens at the last committed revision with no partial import', async ({context}) => {
  const page = await context.newPage()
  await page.goto('/desk')
  await createCase(page, csv(ROWS))
  const before = await rawCounts(page)
  await addToCase(page, NEXT)
  await mapSmall(page)
  await setFault(page, {mode: 'stall-commit', afterWrites: 2})
  await saveButton(page).click()
  await page.waitForFunction(() => (window as unknown as {__EVIDENCE_DESK_STALLED__?: boolean}).__EVIDENCE_DESK_STALLED__ === true)
  await expect(page.getByRole('button', {name: 'Saving to this device'})).toBeDisabled()
  await page.close()

  const reopened = await context.newPage()
  await reopened.goto('/desk')
  await expect(reopened.getByText('rev 1 · 1 import')).toBeVisible()
  expect(await rawCounts(reopened), 'a stalled write left records behind').toEqual(before)
  await reopened.getByRole('button', {name: /^Open register/}).click()
  await expect(reopened.locator('.counts')).toContainText('3 observed records at 3 points')
  await expect(reopened.getByRole('region', {name: 'Imports table'}).locator('tbody tr')).toHaveCount(1)
})

test('storage that cannot open: Cases says so, a file can still be previewed, Save is off with the reason beside it', async ({page}) => {
  const problems = guard(page)
  await page.addInitScript(() => { (window as unknown as {__EVIDENCE_DESK_FAULTS__: unknown}).__EVIDENCE_DESK_FAULTS__ = {mode: 'open-fails'} })
  await page.goto('/desk')
  await expect(page.getByRole('alert').filter({hasText: 'Storage unavailable: nothing can be saved in this browser'})).toBeVisible()
  expect(await axe(page)).toEqual([])
  await shot(page, 'p03-storage-unavailable')
  await chooseNew(page, csv(ROWS))
  await mapSmall(page)
  await expect(saveButton(page)).toBeDisabled()
  await expect(page.locator('#save-reason')).toContainText('Storage unavailable: nothing can be saved in this browser')
  await expect(page.getByRole('region', {name: 'Preview of the first rows'})).toContainText('A1')
  await unsavedEverywhere(page)
  expect(problems).toEqual([])
})

test('a database from a newer version of the app opens nothing and writes nothing', async ({page}) => {
  const problems = guard(page)
  await page.goto('/desk')
  await expect(page.getByText('No saved cases in this browser yet')).toBeVisible()
  const before = await rawCounts(page)
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const r = indexedDB.open('evidence-desk', 5)
    r.onsuccess = () => { r.result.close(); resolve() }
    r.onerror = () => reject(r.error)
  }))
  await page.reload()
  const alert = page.getByRole('alert').filter({hasText: 'newer version of the app'})
  await expect(alert).toContainText('found v5, this app supports v1). Nothing was opened or changed.')
  expect(await axe(page)).toEqual([])
  await shot(page, 'p03-newer-schema')
  await chooseNew(page, csv(ROWS))
  await mapSmall(page)
  await expect(saveButton(page)).toBeDisabled()
  await expect(page.locator('#save-reason')).toContainText('found v5, this app supports v1')
  const state = await page.evaluate(() => new Promise<{version: number; stores: string[]}>(resolve => {
    const r = indexedDB.open('evidence-desk')
    r.onsuccess = () => { const out = {version: r.result.version, stores: [...r.result.objectStoreNames]}; r.result.close(); resolve(out) }
  }))
  expect(state.version).toBe(5)
  expect(state.stores.sort()).toEqual(Object.keys(before).sort())
  expect(problems).toEqual([])
})

test('recovery is not offered, and the fault hook is not reachable from the page, a URL or an imported file', async ({page}) => {
  await page.goto('/desk#/?fault=quota&__EVIDENCE_DESK_FAULTS__=open-fails')
  await expect(page.getByText('No saved cases in this browser yet')).toBeVisible()
  await expect(page.getByText(/Storage unavailable/)).toHaveCount(0)
  const text = (await page.locator('body').innerText()).toLowerCase()
  for (const word of ['fault', 'inject', 'recover', 'restore', 'export']) expect(text, word).not.toContain(word)
  await expect(page.getByRole('button', {name: /recover|restore|export|inject|fault/i})).toHaveCount(0)
  expect(await page.evaluate(() => (window as unknown as {__EVIDENCE_DESK_FAULTS__?: unknown}).__EVIDENCE_DESK_FAULTS__)).toBeUndefined()
})
