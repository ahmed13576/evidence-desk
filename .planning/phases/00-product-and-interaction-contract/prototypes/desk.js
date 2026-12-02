// DISPOSABLE PHASE 00 PROTOTYPE. Synthetic data only. Not product code and not for reuse in Phase 01.
// One shared desk; the two layouts differ ONLY in the left column: register-led (all points, optional "changed only" filter)
// versus revision-led (the change list for the confirmed comparison, grouped by category, register on request).
(() => {
  const {points, changes} = window.SYN
  const layout = document.body.dataset.layout
  const $ = id => document.getElementById(id)
  const ident = p => p.asset + ' / ' + p.label
  const LABEL = {changed:'Value differs', added:'New in incoming file', absent:'Not present in incoming file', outside:'Not covered by incoming file',
    identity:'Identity changed: needs review', reinterpreted:'Reinterpreted by mapping v2', unmappable:'Could not be compared', same:'Unchanged'}
  const ORDER = ['changed','added','absent','outside','identity','reinterpreted','unmappable']
  const SCOPE = {absent:'Point and date are inside the declared coverage.', outside:'Declared coverage is 2025 only, so earlier dates are not covered.'}
  const catOf = p => (changes[p.id] || {cat:'same'}).cat
  const state = {sel: null, tab: 'source', showRegister: layout === 'register', changedOnly: false, listScroll: 0}
  const byId = new Map(points.map(p => [p.id, p]))

  function optionEl(p) {
    const li = document.createElement('li')
    li.role = 'option'; li.id = 'opt-' + p.id; li.dataset.id = p.id; li.className = 'opt'
    li.setAttribute('aria-selected', 'false')
    const name = document.createElement('span'); name.className = 'name'; name.textContent = ident(p)
    const cat = document.createElement('span'); cat.className = 'cat'; cat.textContent = LABEL[catOf(p)]
    li.append(name, cat)
    li.addEventListener('click', () => { select(p.id); openDetail(); })
    return li
  }
  function renderList() {
    const box = $('list'); box.replaceChildren()
    const visible = state.showRegister ? points.filter(p => !state.changedOnly || catOf(p) !== 'same') : points.filter(p => catOf(p) !== 'same')
    if (layout === 'revision' && !state.showRegister) {
      for (const cat of ORDER) {
        const group = visible.filter(p => catOf(p) === cat); if (!group.length) continue
        const li = document.createElement('li'); li.role = 'presentation'
        const h = document.createElement('div'); h.className = 'grouphead'; h.id = 'g-' + cat; h.textContent = LABEL[cat] + ' (' + group.length + ')'
        const ul = document.createElement('ul'); ul.role = 'group'; ul.setAttribute('aria-labelledby', h.id)
        if (SCOPE[cat]) { const s = document.createElement('div'); s.className = 'scope'; s.textContent = SCOPE[cat]; li.append(h, s) } else li.append(h)
        for (const p of group) ul.append(optionEl(p))
        li.append(ul); box.append(li)
      }
      const hidden = points.length - visible.length
      $('listnote').textContent = hidden + ' unchanged observations are hidden. Coverage: ' + window.SYN.coverage + '.'
    } else {
      for (const p of visible) box.append(optionEl(p))
      $('listnote').textContent = layout === 'register' ? points.length + ' points in the register. Coverage: ' + window.SYN.coverage + '.' : 'Full register shown.'
    }
    if (state.sel && !byId.has(state.sel)) state.sel = null
    paintSelection()
  }
  const options = () => [...document.querySelectorAll('#list [role=option]')]
  function paintSelection() {
    for (const o of options()) { const on = o.dataset.id === state.sel; o.setAttribute('aria-selected', String(on)); o.classList.toggle('on', on) }
    const cur = options().find(o => o.dataset.id === state.sel)
    if (cur) $('list').setAttribute('aria-activedescendant', cur.id); else $('list').removeAttribute('aria-activedescendant')
    if (cur && cur.scrollIntoView) cur.scrollIntoView({block: 'nearest'})
  }
  function renderDetail() {
    const p = byId.get(state.sel); if (!p) return
    const c = changes[p.id]; const cat = catOf(p)
    $('identity').textContent = ident(p) + ' · rev 3 (current) · ' + LABEL[cat]
    const hist = $('history'); hist.replaceChildren()
    const rows = c ? c.history : []
    if (!rows.length) { const li = document.createElement('li'); li.textContent = 'No observations to show for this point.'; hist.append(li) }
    for (const [d, v] of rows) { const li = document.createElement('li'); li.textContent = d + '  ' + v.toFixed(2) + ' mm'; hist.append(li) }
    const src = $('sourcebody'); src.replaceChildren()
    const add = (label, row) => {
      const d = document.createElement('div'); d.className = 'srcrow'
      if (!row) d.textContent = label + ': none in this revision.'
      else if (!row.src) { d.className += ' missing'; d.textContent = label + ': source row unavailable (the incoming import is not in this case). Raw cell "' + row.raw + '" has no evidence attached.' }
      else d.textContent = label + ': ' + row.src + ', line ' + row.line + ', raw cell "' + row.raw + '"' + (row.v == null ? ', value not parsed' : ', normalized ' + row.v.toFixed(2) + ' mm')
      src.append(d)
    }
    if (c) { add('Baseline (rev 2)', c.base); add('Incoming (rev 3)', c.inc) } else src.textContent = 'Unchanged: no differing source rows.'
    $('decision').textContent = c ? c.decision + (c.note ? ' · ' + c.note : '') : 'No decision needed.'
    $('openreq').disabled = false
    $('reqpanel').hidden = true
  }
  function select(id) {
    state.sel = id; paintSelection(); renderDetail()
  }
  function showTab(name) {
    state.tab = name
    for (const t of ['history', 'source', 'decision']) { $('sec-' + t).dataset.active = String(t === name); $('tab-' + t).setAttribute('aria-selected', String(t === name)) }
  }
  function openDetail() { state.listScroll = $('listwrap').scrollTop; document.body.dataset.view = 'detail'; showTab('source'); const h = $('identity'); h.tabIndex = -1; h.focus({preventScroll: true}) }
  function backToList() { document.body.dataset.view = 'list'; $('listwrap').scrollTop = state.listScroll; $('list').focus({preventScroll: true}) }
  const narrow = () => matchMedia('(max-width: 699px)').matches

  // Select the first item on focus ONLY when focus arrives by keyboard. A pointer press focuses the list too; selecting then would
  // choose the wrong row before the click lands (found by the Phase 00 measurement run: wrong-point selection at 320 px).
  let pointerDown = false
  $('list').addEventListener('pointerdown', () => { pointerDown = true; setTimeout(() => { pointerDown = false }, 0) })
  $('list').addEventListener('focus', () => { if (!pointerDown && !state.sel && options().length) select(options()[0].dataset.id) })
  $('list').addEventListener('keydown', e => {
    const opts = options(); const i = opts.findIndex(o => o.dataset.id === state.sel)
    if (e.key === 'ArrowDown') { e.preventDefault(); select(opts[Math.min(opts.length - 1, i + 1)].dataset.id) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(opts[Math.max(0, i - 1)].dataset.id) }
    else if (e.key === 'Home') { e.preventDefault(); select(opts[0].dataset.id) }
    else if (e.key === 'End') { e.preventDefault(); select(opts[opts.length - 1].dataset.id) }
    else if (e.key === 'Enter' && state.sel) { e.preventDefault(); if (narrow()) openDetail(); else { const h = $('source-h'); h.tabIndex = -1; h.focus() } }
  })
  $('back').addEventListener('click', backToList)
  for (const t of ['history', 'source', 'decision']) $('tab-' + t).addEventListener('click', () => showTab(t))
  $('skip-list').addEventListener('click', e => { e.preventDefault(); if (narrow()) backToList(); else $('list').focus() })
  $('skip-detail').addEventListener('click', e => { e.preventDefault(); const h = $('source-h'); h.tabIndex = -1; h.focus() })
  const only = $('changedonly'); if (only) only.addEventListener('change', () => { state.changedOnly = only.checked; renderList() })
  const reg = $('showreg'); if (reg) reg.addEventListener('click', () => { state.showRegister = !state.showRegister; reg.textContent = state.showRegister ? 'Show changes only' : 'Show full register'; renderList() })

  $('openreq').addEventListener('click', () => {
    const p = byId.get(state.sel); if (!p) return
    $('reqpanel').hidden = false; $('reqident').textContent = ident(p)
    $('question').value = 'Please confirm the thickness at ' + ident(p) + '.'; $('reqstatus').textContent = ''; $('packet').textContent = ''
    $('question').focus()
  })
  $('reqpanel').addEventListener('keydown', e => { if (e.key === 'Escape') { $('reqpanel').hidden = true; $('openreq').focus() } })
  $('save').addEventListener('click', () => {
    const p = byId.get(state.sel); const c = changes[p.id]
    const packet = {schemaVersion: 1, packetId: 'REQ-SYN-0007', caseId: 'SYN-CASE-1', baseRevision: 3, assetContext: p.asset, pointLabel: p.label,
      allowedMeasurementTypes: ['UT thickness'], question: $('question').value, sourceRefs: c ? [c.base, c.inc].filter(Boolean).map(r => r.src ? r.src + ':' + r.line : 'incoming source unavailable') : []}
    $('packet').textContent = JSON.stringify(packet, null, 1)
    $('reqstatus').textContent = 'Download requested for ' + ident(p) + '. Prototype: nothing is downloaded and nothing is sent.'
  })
  $('history').textContent = 'Select a point to see its observations.'; $('sourcebody').textContent = 'Select a point to see its source rows.'; $('decision').textContent = 'Select a point to see its decision.'
  showTab('source'); document.body.dataset.view = 'list'; renderList()
  window.__desk = {select, state}
})()
