import {test, expect} from '@playwright/test'
import type {Page} from '@playwright/test'
import {addToCase, axe, createCase, csv, mapSmall, saveButton, shot} from './support.ts'

const BASE = 'A1,2026-03-15,7.6\nA5,2026-03-15,7.4\nB2,2026-03-15,7.2'

/** Two pages of one browser context share one IndexedDB database. Both open the case at revision 1. */
async function twoTabs(context: import('@playwright/test').BrowserContext) {
  const a = await context.newPage()
  await a.goto('/desk')
  await createCase(a, csv(BASE, 'base.csv'))
  const b = await context.newPage()
  await b.goto('/desk')
  await b.getByRole('button', {name: /^Open base/}).click()
  await expect(b.getByText('Saved on this device · rev 1')).toBeVisible()
  return {a, b}
}
const addAndSave = async (page: Page, rows: string, name: string) => {
  await addToCase(page, csv(rows, name))
  await mapSmall(page)
  await saveButton(page).click()
}

test('same point: the other tab touched A5, the stale tab is rejected, keeps its draft, reloads and saves as revision 3', async ({context}) => {
  const {a, b} = await twoTabs(context)
  await addToCase(b, csv('A5,2026-03-17,7.0', 'b-draft.csv'))
  await mapSmall(b)
  await addAndSave(a, 'A1,2026-03-16,7.5\nA5,2026-03-16,7.3', 'a-import.csv')
  await expect(a.getByText('Saved on this device · rev 2')).toBeVisible()

  await saveButton(b).click()
  const alert = b.getByRole('alert').filter({hasText: 'Not saved'})
  await expect(alert).toContainText('Not saved: this case changed in another tab (revision 1 is now 2). The other tab changed A5, which your draft also contains. Your draft is kept.')
  await expect(b.getByText(/Saved on this device/)).toHaveCount(0)
  await expect(b.getByRole('region', {name: 'Preview of the first rows'})).toContainText('A5')
  expect(await axe(b)).toEqual([])
  await shot(b, 'p03-stale-same-point')

  await alert.getByRole('button', {name: 'Reload case and retry'}).click()
  await expect(b.getByText('Reloaded: this case is now at revision 2. Your draft is kept.')).toBeVisible()
  await expect(b.locator('.identity')).toContainText('rev 2 (current)')
  await expect(b.getByRole('region', {name: 'Preview of the first rows'})).toContainText('A5')
  await expect(saveButton(b)).toBeFocused()
  await saveButton(b).click()
  await expect(b.getByText('Saved on this device · rev 3')).toBeVisible()
  await expect(b.locator('.counts')).toContainText('6 observed records at 3 points')
})

test('different point: the other tab did not touch any point in the stale draft; still rejected, with the correct reason', async ({context}) => {
  const {a, b} = await twoTabs(context)
  await addToCase(b, csv('B2,2026-03-17,7.0', 'b-draft.csv'))
  await mapSmall(b)
  await addAndSave(a, 'A1,2026-03-16,7.5', 'a-import.csv')
  await expect(a.getByText('Saved on this device · rev 2')).toBeVisible()

  await saveButton(b).click()
  const alert = b.getByRole('alert').filter({hasText: 'Not saved'})
  await expect(alert).toContainText('Not saved: this case changed in another tab (revision 1 is now 2). The other tab did not change any point in your draft. Your draft is kept.')
  await expect(alert).not.toContainText('changed A')
  expect(await axe(b)).toEqual([])
  await shot(b, 'p03-stale-different-point')

  await alert.getByRole('button', {name: 'Reload case and retry'}).click()
  await saveButton(b).click()
  await expect(b.getByText('Saved on this device · rev 3')).toBeVisible()
  await expect(b.locator('.counts')).toContainText('5 observed records at 3 points')
})

test('after reload the stale draft is an exact reimport when the other tab saved the same register', async ({context}) => {
  const {a, b} = await twoTabs(context)
  await addToCase(b, csv('A1,2026-03-16,7.5', 'same.csv'))
  await mapSmall(b)
  await addAndSave(a, 'A1,2026-03-16,7.5', 'same.csv')
  await expect(a.getByText('Saved on this device · rev 2')).toBeVisible()
  await saveButton(b).click()
  await expect(b.getByRole('alert')).toContainText('The other tab changed A1, which your draft also contains.')
  await b.getByRole('button', {name: 'Reload case and retry'}).click()
  await saveButton(b).click()
  await expect(b.getByRole('status').filter({hasText: 'Already imported as import 2 on'})).toContainText('Nothing was added.')
  await expect(b.getByText(/Saved on this device/)).toHaveCount(0)
})
