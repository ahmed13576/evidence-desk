import {test, expect} from '@playwright/test'
import type {Page} from '@playwright/test'
import {appendFileSync, writeFileSync} from 'node:fs'
import {CASES, EVIDENCE, SAMPLE, mapBy, mapSmall, saveButton, seedCases} from './support.ts'

test.describe.configure({mode: 'serial'})

type Pair = {name: string; selector: string; min: number; kind: 'text' | 'border-left' | 'border' | 'marker'}
const PAIRS: Pair[] = [
  {name: 'body text', selector: 'body', min: 4.5, kind: 'text'},
  {name: 'subtitle', selector: '.sub', min: 4.5, kind: 'text'},
  {name: 'note', selector: '.note', min: 4.5, kind: 'text'},
  {name: 'hint', selector: '.hint', min: 4.5, kind: 'text'},
  {name: 'case meta', selector: '.meta', min: 4.5, kind: 'text'},
  {name: 'case title (large)', selector: '.title', min: 3, kind: 'text'},
  {name: 'table header', selector: 'th', min: 4.5, kind: 'text'},
  {name: 'table cell', selector: 'td', min: 4.5, kind: 'text'},
  {name: 'source line', selector: '.stack-src', min: 4.5, kind: 'text'},
  {name: 'point meta', selector: '.pt-meta', min: 4.5, kind: 'text'},
  {name: 'selected point text', selector: '.point.on', min: 4.5, kind: 'text'},
  {name: 'status ok', selector: '.status.ok', min: 4.5, kind: 'text'},
  {name: 'status bad', selector: '.status.bad', min: 4.5, kind: 'text'},
  {name: 'field error', selector: '.field-error', min: 4.5, kind: 'text'},
  {name: 'text link button', selector: '.linkish', min: 4.5, kind: 'text'},
  {name: 'case open link', selector: '.case-open', min: 4.5, kind: 'text'},
  {name: 'attribution link', selector: '.attribution a', min: 4.5, kind: 'text'},
  {name: 'primary button label', selector: 'button.primary:not(:disabled)', min: 4.5, kind: 'text'},
  {name: 'default button label', selector: 'button:not(.primary):not(.linkish):not(.case-open):not(:disabled)', min: 4.5, kind: 'text'},
  {name: 'disabled button label', selector: 'button:disabled', min: 4.5, kind: 'text'},
  {name: 'selection indicator (row marker)', selector: '.point.on', min: 3, kind: 'border-left'},
  {name: 'status bar (bad)', selector: '.status.bad', min: 3, kind: 'border-left'},
  {name: 'status bar (ok)', selector: '.status.ok', min: 3, kind: 'border-left'},
  {name: 'text input border', selector: 'input[type=text]', min: 3, kind: 'border'},
  {name: 'select border', selector: 'select', min: 3, kind: 'border'},
  {name: 'quarantine marker', selector: '.marker', min: 3, kind: 'marker'}]

/** Measured in the page: WCAG relative luminance on the colors the browser actually computed. */
async function ratios(page: Page, pairs: Pair[]) {
  return page.evaluate(ps => {
    const parse = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number)
    const lum = ([r, g, b]: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
    const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
    const bgOf = (el: Element | null): number[] => {
      for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0) return c }
      return [255, 255, 255]
    }
    const out: {name: string; found: number; worst: number | null; min: number}[] = []
    for (const p of ps) {
      const els = [...document.querySelectorAll(p.selector)].filter(e => (e as HTMLElement).offsetParent !== null || e === document.body)
      let worst: number | null = null
      for (const e of els) {
        const cs = getComputedStyle(e)
        const fg = p.kind === 'text' ? cs.color : p.kind === 'border-left' ? cs.borderLeftColor : p.kind === 'border' ? cs.borderTopColor : cs.backgroundColor
        const bg = bgOf(p.kind === 'text' ? e : e.parentElement)
        const r = ratio(parse(fg), bg)
        worst = worst === null ? r : Math.min(worst, r)
      }
      out.push({name: p.name, found: els.length, worst, min: p.min})
    }
    return out
  }, pairs)
}

test('contrast: every text, focus and selection color pair used on the Phase 01 screens meets its target', async ({page}) => {
  await page.goto('/desk')
  await seedCases(page)
  const worst = new Map<string, {worst: number; min: number}>()
  const note = async () => { for (const r of await ratios(page, PAIRS)) if (r.worst !== null) { const cur = worst.get(r.name); if (!cur || r.worst < cur.worst) worst.set(r.name, {worst: r.worst, min: r.min}) } }
  await expect(page.getByRole('button', {name: /^Open /}).first()).toBeVisible()
  await note()
  await page.getByLabel('Choose a CSV register').setInputFiles(decodeURIComponent(new URL('../fixtures/csv/SYNTHETIC-p17-sheet-01.csv', import.meta.url).pathname))
  await page.getByLabel('Point label column', {exact: true}).selectOption('panel')
  await note() // intake with an error beside a control, a disabled primary button, and a bad-status block
  await mapBy(page, {point: 'panel', date: 'date', value: 'thickness_mm', entered: 'Synthetic panel set'})
  await note() // enabled primary button
  await page.getByRole('button', {name: 'Back to cases'}).click()
  await page.getByLabel('Choose a CSV register').setInputFiles(decodeURIComponent(new URL('../fixtures/csv/SYNTHETIC-malformed-rows.csv', import.meta.url).pathname))
  await mapBy(page, {point: 'panel', date: 'date', value: 'thickness_mm', entered: 'Synthetic panel set'})
  await expect(page.locator('#q-count')).toBeVisible()
  await note() // quarantine status block and row markers in the preview
  await page.getByRole('button', {name: 'Back to cases'}).click()
  await expect(page.getByRole('button', {name: /^Open /}).first()).toBeVisible()
  for (const name of [CASES.wbt, CASES.quarantine, CASES.p17]) {
    await page.getByRole('button', {name: `Open ${name}`}).click()
    await expect(page.getByText(/Saved on this device/)).toBeVisible()
    await note()
    await page.getByRole('button', {name: 'Back to cases'}).click()
  }
  // The focus ring: colour of the real :focus-visible outline against the page and panel backgrounds.
  await page.keyboard.press('Tab')
  const focus = await page.evaluate(() => {
    const e = document.activeElement as HTMLElement
    const c = getComputedStyle(e).outlineColor.match(/[\d.]+/g)!.map(Number)
    const lum = ([r, g, b]: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
    const bg = (s: string) => getComputedStyle(document.querySelector(s)!).backgroundColor.match(/[\d.]+/g)!.map(Number)
    const r = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
    return {paper: r(c, bg('body')), panel: r(c, bg('.status, button, input, select'))}
  })
  const lines = ['Contrast ratios computed from browser-computed colors (worst case over every matching visible element on the Cases, Intake and Case screens).', 'name | worst ratio | target | result']
  let failed = 0
  const notFound = PAIRS.filter(p => !worst.has(p.name)).map(p => p.name)
  for (const [name, r] of worst) { const ok = r.worst >= r.min; if (!ok) failed++; lines.push(`${name} | ${r.worst.toFixed(2)}:1 | ${r.min}:1 | ${ok ? 'pass' : 'FAIL'}`) }
  for (const [name, r] of [['focus ring vs page background', focus.paper], ['focus ring vs panel background', focus.panel]] as const) {
    if (r < 3) failed++
    lines.push(`${name} | ${r.toFixed(2)}:1 | 3:1 | ${r >= 3 ? 'pass' : 'FAIL'}`)
  }
  lines.push(`Pairs with no matching element on any checked screen: ${notFound.length ? notFound.join(', ') : 'none'}`)
  writeFileSync(`${EVIDENCE}/finish-gate-contrast.txt`, lines.join('\n') + '\n')
  expect(notFound, 'every contrast pair must be exercised').toEqual([])
  expect(failed, lines.join('\n')).toBe(0)
})

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
const LABEL = 'headless Chromium, this sandbox, not a named device'

/** Records, from the real input event to the DOM update and the next frame, each selection that changes the detail pane. */
const instrument = (page: Page) => page.evaluate(() => {
  const w = window as unknown as {__rt: {dom: number; frame: number}[]}
  w.__rt = []
  let t0 = 0
  for (const type of ['keydown', 'pointerdown']) addEventListener(type, e => { t0 = e.timeStamp }, true)
  new MutationObserver(() => {
    if (!t0) return
    const start = t0, dom = performance.now() - start
    t0 = 0
    requestAnimationFrame(() => requestAnimationFrame(() => w.__rt.push({dom, frame: performance.now() - start})))
  }).observe(document.querySelector('.detail')!, {subtree: true, childList: true, characterData: true})
})
const samples = async (page: Page) => { await page.waitForTimeout(400); return sampled(page) }
const sampled = (page: Page) => page.evaluate(() => (window as unknown as {__rt: {dom: number; frame: number}[]}).__rt)

async function responseOn(page: Page, label: string, report: string[]) {
  await instrument(page)
  const list = page.getByRole('listbox', {name: 'Points'})
  await list.focus()
  for (let i = 0; i < 20; i++) await page.keyboard.press(i % 2 ? 'ArrowUp' : 'ArrowDown')
  const keys = await samples(page)
  await page.evaluate(() => { (window as unknown as {__rt: unknown[]}).__rt.length = 0 })
  for (let i = 0; i < 20; i++) await list.getByRole('option').nth(1 + (i % 2)).click()
  const clicks = await samples(page)
  for (const [kind, s] of [['key to updated panel', keys], ['pointer to updated panel', clicks]] as const) {
    const frames = s.map(x => x.frame)
    report.push(`${label} | ${kind} | n=${s.length} | median ${median(frames).toFixed(1)} ms | worst ${Math.max(...frames).toFixed(1)} ms | (DOM update median ${median(s.map(x => x.dom)).toFixed(1)} ms) | target 100 ms | ${Math.max(...frames) <= 100 ? 'met' : 'MISSED'}`)
  }
  return {keys, clicks}
}

test(`response: selection feedback on the published sample and a generated 10,000-row register (${LABEL})`, async ({page}) => {
  await page.addInitScript(() => {
    const w = window as unknown as {__long: number[]}
    w.__long = []
    new PerformanceObserver(l => { for (const e of l.getEntries()) w.__long.push(e.duration) }).observe({type: 'longtask', buffered: true})
  })
  const longest = async () => { const v = await page.evaluate(() => { const w = window as unknown as {__long: number[]}; const m = Math.max(0, ...w.__long); w.__long = []; return m }); return v }
  const report = [`Response measurements, ${LABEL}. Targets: 100 ms selection feedback, 200 ms common interactions.`, 'case | action | samples | median | worst | note']

  await page.goto('/desk')
  await page.getByLabel('Choose a CSV register').setInputFiles(SAMPLE)
  await mapBy(page, {point: 'Grid_Position', date: 'Measurement_Date', value: 'Measured_Thickness_mm', asset: 'Tank'})
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible()
  const sample = await responseOn(page, 'WBT-S6 (420 observations, 40 points)', report)
  expect(sample.keys.length).toBe(20)
  expect(sample.clicks.length).toBe(20)

  const rows = Array.from({length: 10_000}, (_, i) => `P${(i % 400) + 1},${new Date(Date.UTC(2000, 0, 1 + Math.floor(i / 400))).toISOString().slice(0, 10)},${(20 - (i % 97) / 10).toFixed(2)}`)
  const big = {name: 'generated-10000.csv', mimeType: 'text/csv', buffer: Buffer.from(`p,d,v\n${rows.join('\n')}\n`)}
  await page.goto('/desk')
  await longest()
  let t = Date.now()
  await page.getByLabel('Choose a CSV register').setInputFiles(big)
  await expect(page.getByRole('heading', {name: 'Confirm how this register is read'})).toBeVisible()
  const receiveMs = Date.now() - t
  const receiveLong = await longest()
  t = Date.now()
  await mapSmall(page)
  await expect(page.locator('#save-reason')).toContainText('Ready: 10000 observed records will be saved')
  const mapMs = Date.now() - t
  const mapLong = await longest()
  t = Date.now()
  await saveButton(page).click()
  await expect(page.getByText('Saved on this device · rev 1')).toBeVisible({timeout: 30_000})
  const saveMs = Date.now() - t
  const saveLong = await longest()
  report.push(`10,000 rows | file chosen to mapping screen shown | 1 | ${receiveMs} ms wall | longest long task ${receiveLong.toFixed(0)} ms | target 200 ms | ${receiveLong <= 200 ? 'met' : 'MISSED'}`)
  report.push(`10,000 rows | complete mapping and confirm (9 field changes, each rebuilds the draft) | 9 | ${mapMs} ms wall | longest long task ${mapLong.toFixed(0)} ms | target 200 ms | ${mapLong <= 200 ? 'met' : 'MISSED'}`)
  report.push(`10,000 rows | Save to this device, until the case screen reports Saved | 1 | ${saveMs} ms wall | longest long task ${saveLong.toFixed(0)} ms (input is not blocked; the screen shows "Saving to this device" meanwhile) | wall time against the 200 ms common-interaction target: ${saveMs <= 200 ? 'met' : 'MISSED, reported as a finding'}`)
  await expect(page.locator('.counts')).toContainText('10000 observed records at 400 points')
  const large = await responseOn(page, 'Generated 10,000-row register (10000 observations, 400 points)', report)
  writeFileSync(`${EVIDENCE}/finish-gate-measurements.txt`, report.join('\n') + '\n')
  appendFileSync(`${EVIDENCE}/finish-gate-measurements.txt`, 'Wall times include Playwright round trips and are not user-perceived latencies. Long tasks come from PerformanceObserver("longtask") in the page.\n')
  expect(large.keys.length).toBe(20)
  expect(large.clicks.length).toBe(20)
  for (const s of [...sample.keys, ...sample.clicks, ...large.keys, ...large.clicks]) expect(s.frame, report.join('\n')).toBeLessThanOrEqual(100)
})
