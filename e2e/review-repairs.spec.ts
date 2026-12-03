import {test, expect} from '@playwright/test'
import {EVIDENCE, addToCase, axe, chooseNew, createCase, csv, mapSmall, saveButton} from './support.ts'

const ROWS = 'A1,2026-03-15,7.6\nA5,2026-03-15,7.4'

test('review B1: changing the units or the date format after confirming clears the confirmation and disables Save until it is given again', async ({page}) => {
  await page.goto('/desk')
  await chooseNew(page, csv(ROWS))
  await mapSmall(page)
  const confirm = page.getByLabel('I have checked how these columns, dates and units are read')
  await expect(confirm).toBeChecked()
  await expect(saveButton(page)).toBeEnabled()

  await page.getByLabel('How units are read', {exact: true}).selectOption('in')
  await expect(confirm).not.toBeChecked()
  await expect(saveButton(page)).toBeDisabled()
  await expect(page.locator('#save-reason')).toContainText('Confirm that you checked how the columns, dates and units are read')

  await confirm.check()
  await expect(saveButton(page)).toBeEnabled()
  await page.getByLabel('Day/month/year').check()
  await expect(confirm).not.toBeChecked()
  await expect(saveButton(page)).toBeDisabled()
  await page.getByLabel('Measurement type', {exact: true}).fill('UT thickness 2')
  await confirm.check()
  await page.getByLabel('Or enter the asset context for every row').fill('Changed context')
  await expect(confirm, 'any mapping field resets the confirmation').not.toBeChecked()
})

test('review M2: after Save focus lands on the new heading and a persistent live region announces the revision', async ({page}) => {
  await page.goto('/desk')
  await createCase(page, csv(ROWS))
  const focused = await page.evaluate(() => ({tag: document.activeElement?.tagName, text: document.activeElement?.textContent}))
  expect(focused.tag).toBe('H1')
  expect(focused.text).toBe('register')
  await expect(page.locator('[data-announcer]')).toHaveText('Saved to this device, revision 1')
  expect(await page.locator('[data-announcer]').getAttribute('aria-live')).toBe('polite')
  expect(await axe(page)).toEqual([])

  await page.getByRole('button', {name: 'Back to cases'}).click()
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('H1')
  await page.getByRole('button', {name: /^Open register/}).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('H1')
})

test('review M3: every control the user operates is at least 44 px high at 320 px on Cases, Intake and Case', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800})
  const small = async (where: string) => page.evaluate(() => {
    const out: string[] = []
    for (const el of document.querySelectorAll('button, select, input[type=text], input[type=file], label.radio, label.check, .point')) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (r.height < 43.5) out.push(`${el.tagName.toLowerCase()}${el.className ? '.' + el.className : ''} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.height)}px`)
    }
    return out
  }).then(list => { expect(list, `controls under 44 px on ${where}`).toEqual([]) })
  await page.goto('/desk')
  await small('Cases')
  await chooseNew(page, csv(ROWS))
  await small('Intake')
  await mapSmall(page)
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
  await small('Case')
})

test('review m1: a case screen left open in a tab that is now out of date says so and offers a reload', async ({context}) => {
  const a = await context.newPage()
  await a.goto('/desk')
  await createCase(a, csv(ROWS, 'base.csv'))
  const b = await context.newPage()
  await b.goto('/desk')
  await b.getByRole('button', {name: /^Open base/}).click()
  await addToCase(b, csv('A9,2026-03-20,7.1', 'more.csv'))
  await mapSmall(b)
  await saveButton(b).click()
  await expect(b.getByText('Saved on this device · rev 2')).toBeVisible()

  await a.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(a.getByRole('alert').filter({hasText: 'This case changed in another tab (now revision 2)'})).toBeVisible()
  await expect(a.locator('.identity')).toContainText('out of date')
  await expect(a.locator('.identity')).not.toContainText('(current)')
  await a.getByRole('button', {name: 'Reload case'}).click()
  await expect(a.locator('.identity')).toContainText('rev 2 (current)')
  await expect(a.getByRole('alert').filter({hasText: 'changed in another tab'})).toHaveCount(0)
  await a.screenshot({path: `${EVIDENCE}/p03-review-repairs-reloaded-320.png`, fullPage: true})
})

test('recheck m3 and m4: the stale-tab rejection and reloaded states keep 44 px targets at 320 px, and the reload notice appears inside a live region that was already there', async ({context}) => {
  const a = await context.newPage()
  await a.setViewportSize({width: 320, height: 800})
  await a.goto('/desk')
  await createCase(a, csv(ROWS, 'base.csv'))
  const b = await context.newPage()
  await b.setViewportSize({width: 320, height: 800})
  await b.goto('/desk')
  await b.getByRole('button', {name: /^Open base/}).click()
  await addToCase(b, csv('A1,2026-03-20,7.1', 'more.csv'))
  await mapSmall(b)
  await addToCase(a, csv('A1,2026-03-21,7.2', 'a-more.csv'))
  await mapSmall(a)
  await saveButton(a).click()
  await expect(a.getByText('Saved on this device · rev 2')).toBeVisible()
  await saveButton(b).click()
  await expect(b.getByRole('alert').filter({hasText: 'Not saved'})).toBeVisible()
  const under = (page: typeof a) => page.evaluate(() => [...document.querySelectorAll('button, .linkish')].map(el => ({t: (el.textContent ?? '').trim().slice(0, 30), h: el.getBoundingClientRect().height})).filter(x => x.h > 0 && x.h < 43.5))
  expect(await under(b), 'stale-tab state').toEqual([])
  // The Intake notice container exists before any notice does: take its handle now and check it later holds the text.
  await expect(b.locator('#save-reason')).toBeVisible()
  const holder = b.locator('#save-reason ~ div[role=status][aria-live=polite], section [role=status][aria-live=polite]:not([data-announcer])').first()
  await expect(holder).toBeAttached()
  await expect(holder).toHaveText('')
  await b.getByRole('button', {name: 'Reload case and retry'}).click()
  await expect(b.getByText(/^Reloaded: this case is now at revision 2/)).toBeVisible()
  await expect(holder, 'the container that was empty now holds the notice').toContainText('Reloaded: this case is now at revision 2')
  expect(await under(b), 'reloaded state').toEqual([])
})
