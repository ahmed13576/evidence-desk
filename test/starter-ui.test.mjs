// Regression checks for two Phase 00 starter repairs. They drive the REAL src/browser.mjs against a minimal DOM stub (no dependencies).
//  1. The correction button must stay focusable after use (a disabled control drops keyboard focus to <body>).
//  2. The import-order labels must contain only characters every font has (an arrow glyph rendered as an empty box).
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {orderLabel, replay} from '../src/replay.mjs'
const rows = JSON.parse(await readFile(new URL('../fixtures/readings.json', import.meta.url)))
const evidence = JSON.parse(await readFile(new URL('../fixtures/correction.json', import.meta.url)))

test('order labels are plain Latin-1 text and unique', () => {
  const labels = replay(rows, evidence).map((run, i) => orderLabel(i, run.order))
  assert.equal(labels.length, 24)
  assert.equal(new Set(labels).size, 24)
  for (const label of labels) {
    for (const ch of label) assert.ok(ch.codePointAt(0) <= 0xff, `label "${label}" contains U+${ch.codePointAt(0).toString(16)}`)
    assert.doesNotMatch(label, /\u2192/)
  }
  assert.equal(labels[0], '1 \u00b7 A then B then C then D')
})

function makeDom() {
  const listeners = new Map()
  const make = tag => ({tag, children: [], attrs: {}, textContent: '', disabled: false, value: '0', rows: [],
    addEventListener(type, fn) { listeners.set(this.id + ':' + type, fn) },
    setAttribute(k, v) { this.attrs[k] = v }, append(...n) { this.children.push(...n) }, replaceChildren(...n) { this.children = n },
    add(option) { this.children.push(option) }, insertRow() { const r = make('tr'); r.cells = []; r.insertCell = () => { const c = make('td'); r.cells.push(c); return c }; this.rows.push(r); return r }})
  const els = new Map()
  const document = {getElementById: id => { if (!els.has(id)) { const e = make('x'); e.id = id; els.set(id, e) } return els.get(id) }, createElement: make}
  return {document, els, click: id => listeners.get(id + ':click')()}
}

test('the correction button stays focusable after it is used', async () => {
  const dom = makeDom()
  globalThis.document = dom.document
  globalThis.Option = class { constructor(text, value) { this.text = text; this.value = value } }
  const realFetch = globalThis.fetch
  globalThis.fetch = async url => { const body = await readFile(new URL('..' + url, import.meta.url)); return {ok: true, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength)} }
  try {
    await import('../src/browser.mjs?ui-test')
    await new Promise(resolve => setTimeout(resolve, 100))
    const apply = dom.els.get('apply')
    assert.equal(apply.disabled, false, 'button must be enabled before use')
    dom.click('apply')
    assert.equal(apply.disabled, false, 'a disabled button cannot hold focus, so the control must stay enabled after use')
    assert.equal(apply.attrs['aria-disabled'], 'true')
    assert.equal(apply.textContent, 'Correction loaded', 'state is carried by text, not only by a disabled look')
    const before = dom.els.get('amendment').children.length
    dom.click('apply')
    assert.equal(dom.els.get('amendment').children.length, before, 'a second activation must not repeat the amendment text')
  } finally { globalThis.fetch = realFetch }
})
