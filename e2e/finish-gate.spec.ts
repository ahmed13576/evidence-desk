import {test, expect} from '@playwright/test'
import type {Page} from '@playwright/test'
import {execFileSync} from 'node:child_process'
import {appendFileSync, writeFileSync} from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import {CASES, EVIDENCE, SAMPLE, mapBy, noOverflow, seedCases} from './support.ts'

const WIDTHS = [320, 768, 1024, 1440]
const git = (...args: string[]) => execFileSync('git', args, {encoding: 'utf8'}).trim()

test.describe.configure({mode: 'serial'})

test('the tree is clean and the tested revision is stamped', () => {
  const dirty = git('status', '--porcelain', '--', 'src', 'e2e', 'test', 'package.json', 'package-lock.json', 'vite.config.ts', 'playwright.config.ts', 'tsconfig.json', 'desk.html')
  expect(dirty, 'code or tests are uncommitted; the finish gate runs only on a clean commit').toBe('')
  const sha = git('rev-parse', 'HEAD')
  writeFileSync(`${EVIDENCE}/tested-revision.txt`, `${sha}\n${new Date().toISOString()}\nNode ${execFileSync("node", ["--version"], {encoding: "utf8"}).trim()}; Chromium headless shell via Playwright (viewport emulation, not a native device)\n`)
  writeFileSync(`${EVIDENCE}/finish-gate-axe.txt`, `Axe (@axe-core/playwright) at tested revision ${sha}\n`)
})

async function openCase(page: Page, name: string) {
  await page.goto('/desk')
  await page.getByRole('button', {name: `Open ${name}`}).click()
  await expect(page.getByText(/Saved on this device/)).toBeVisible()
}

type Screen = {name: string; go: (p: Page) => Promise<void>}
const SCREENS: Screen[] = [
  {name: 'cases', go: async p => { await p.goto('/desk'); await expect(p.getByRole('button', {name: `Open ${CASES.wbt}`})).toBeVisible() }},
  {name: 'intake', go: async p => {
    await p.goto('/desk')
    await p.getByLabel('Choose a CSV register').setInputFiles(SAMPLE)
    await mapBy(p, {point: 'Grid_Position', date: 'Measurement_Date', value: 'Measured_Thickness_mm', asset: 'Tank'})
    await expect(p.locator('#save-reason')).toContainText('Ready: 420 observed records will be saved')
  }},
  {name: 'case-wbt', go: p => openCase(p, CASES.wbt)},
  {name: 'case-p17', go: p => openCase(p, CASES.p17)},
  {name: 'case-quarantine', go: p => openCase(p, CASES.quarantine)},
  {name: 'case-longids', go: p => openCase(p, CASES.longIds)}]

test('every screen at 320, 768, 1024 and 1440: no page overflow, screenshots, axe with no serious or critical violation', async ({page}) => {
  await page.goto('/desk')
  await seedCases(page)
  const dispositions: string[] = []
  for (const screen of SCREENS) {
    await page.setViewportSize({width: 1440, height: 900})
    await screen.go(page)
    for (const width of WIDTHS) {
      await page.setViewportSize({width, height: width < 768 ? 700 : 900})
      expect(await noOverflow(page), `${screen.name}: page-level horizontal overflow at ${width}`).toBe(true)
      await page.screenshot({path: `${EVIDENCE}/p03-final-${screen.name}-${width}.png`, fullPage: true})
      if (width === 320 || width === 1440) {
        const found = (await new AxeBuilder({page}).analyze()).violations
        const blocking = found.filter(v => v.impact === 'serious' || v.impact === 'critical')
        expect(blocking.map(v => `${v.id}@${screen.name}/${width}`), 'serious or critical axe violation').toEqual([])
        for (const v of found) dispositions.push(`${screen.name}/${width}: ${v.impact} ${v.id}: ${v.help} (listed, no disposition yet)`)
        appendFileSync(`${EVIDENCE}/finish-gate-axe.txt`, `${screen.name} ${width}px: ${found.length} violations (serious/critical: ${blocking.length})\n`)
      }
    }
  }
  appendFileSync(`${EVIDENCE}/finish-gate-axe.txt`, dispositions.length ? `Moderate and minor findings:\n${dispositions.join('\n')}\n` : 'No moderate or minor violations were reported on any screen.\n')
})

/** Press Tab through the page; every stop must show a focus-visible outline of at least 2 px. */
async function tabAudit(page: Page) {
  // Put the sequential-focus starting point at the top heading, so each audit walks the whole page from the start.
  await page.evaluate(() => { const h = document.querySelector('h1') as HTMLElement; h.tabIndex = -1; h.focus(); h.blur(); h.removeAttribute('tabindex'); window.scrollTo(0, 0) })
  const seen: string[] = []
  const bad: unknown[] = []
  for (let i = 0; i < 150; i++) {
    await page.keyboard.press('Tab')
    const info = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null
      if (!e || e === document.body) return null
      const cs = getComputedStyle(e)
      return {id: `${e.tagName}#${e.id}.${e.className}:${(e.getAttribute('aria-label') ?? e.textContent ?? '').slice(0, 40)}`,
        width: parseFloat(cs.outlineWidth), style: cs.outlineStyle, visible: e.matches(':focus-visible')}
    })
    if (!info || seen.includes(info.id)) break
    seen.push(info.id)
    if (!(info.visible && info.width >= 2 && info.style !== 'none')) bad.push(info)
  }
  return {stops: seen.length, bad}
}

test('keyboard path through Cases, Intake and the Case point list with a focus ring of at least 2 px on every stop', async ({page}) => {
  await page.goto('/desk')
  await seedCases(page)
  const report: string[] = []
  const audit = async (name: string) => {
    const r = await tabAudit(page)
    report.push(`${name}: ${r.stops} tab stops, ${r.bad.length} without a visible outline of at least 2 px`)
    expect(r.stops, `${name} has tab stops`).toBeGreaterThan(2)
    expect(r.bad, `${name}: focus ring`).toEqual([])
  }
  await page.goto('/desk')
  await audit('Cases')
  await page.getByLabel('Choose a CSV register').setInputFiles(SAMPLE)
  await expect(page.getByRole('heading', {name: 'Confirm how this register is read'})).toBeVisible()
  await audit('Intake (file chosen through the input)')
  await mapBy(page, {point: 'Grid_Position', date: 'Measurement_Date', value: 'Measured_Thickness_mm', asset: 'Tank'})
  await audit('Intake (mapped, save row enabled)')
  await openCase(page, CASES.wbt)
  await audit('Case')
  const list = page.getByRole('listbox', {name: 'Points'})
  await list.focus()
  const labels = await list.locator('.pt-label').allInnerTexts()
  const selected = () => list.locator('[aria-selected=true] .pt-label').innerText()
  const title = page.locator('.point-title')
  const first = await selected()
  expect(first).toBe(labels[0])
  await page.keyboard.press('ArrowDown')
  expect(await selected()).toBe(labels[1])
  await expect(title).toContainText(`/ ${labels[1]}`)
  await page.keyboard.press('End')
  expect(await selected()).toBe(labels[labels.length - 1])
  await expect(title).toContainText(`/ ${labels[labels.length - 1]}`)
  await page.keyboard.press('ArrowUp')
  expect(await selected()).toBe(labels[labels.length - 2])
  await page.keyboard.press('Home')
  expect(await selected()).toBe(labels[0])
  report.push(`Point list: ArrowDown, End, ArrowUp, Home each moved the selection and the detail heading (${labels.length} points)`)
  writeFileSync(`${EVIDENCE}/finish-gate-keyboard.txt`, report.join('\n') + '\n')
})

test('reduced motion removes press movement; list navigation never transitions; pointer press scales to 0.97 otherwise', async ({page}) => {
  await page.goto('/desk')
  await seedCases(page)
  await openCase(page, CASES.wbt)
  const style = (sel: string) => page.locator(sel).first().evaluate(e => { const c = getComputedStyle(e); return {t: c.transitionDuration, p: c.transitionProperty, a: c.animationName} })
  const press = async (sel: string) => {
    await page.locator(sel).first().hover()
    await page.mouse.down()
    await page.waitForTimeout(300) // let the 140 ms press transition finish before reading the value
    const t = await page.locator(sel).first().evaluate(e => `${getComputedStyle(e).transform}|active=${e.matches(':active')}|hover=${e.matches(':hover')}`)
    await page.mouse.move(0, 0)
    await page.mouse.up()
    return t
  }
  const lines: string[] = []
  for (const sel of ['.point', '.point.on', 'tbody tr']) {
    const s = await style(sel)
    lines.push(`${sel}: transition-duration ${s.t}, animation ${s.a} (no transition on list navigation, selection or rows)`)
    expect(s.t, sel).toMatch(/^0s(, 0s)*$/)
    expect(s.a, sel).toBe('none')
  }
  await page.emulateMedia({reducedMotion: 'no-preference'})
  const normal = await press('button.linkish')
  await page.emulateMedia({reducedMotion: 'reduce'})
  const reduced = await press('button.linkish')
  const s = await style('button.linkish')
  lines.push(`button press, no-preference: transform ${normal}; reduce: transform ${reduced}; button transition-duration under reduce ${s.t}`)
  expect(normal).toBe('matrix(0.97, 0, 0, 0.97, 0, 0)|active=true|hover=true')
  expect(reduced).toBe('none|active=true|hover=true')
  expect(s.t).toBe('0s')
  writeFileSync(`${EVIDENCE}/finish-gate-motion.txt`, lines.join('\n') + '\n')
})
