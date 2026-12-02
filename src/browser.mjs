import {orderLabel, replay} from './replay.mjs'
const element = id => document.getElementById(id)
async function load(name) {
  const response = await fetch('/fixtures/'+name+'.json')
  if (!response.ok) throw new Error('Fixture unavailable')
  const bytes = await response.arrayBuffer()
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  const sha256 = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2,'0')).join('')
  return {data: JSON.parse(new TextDecoder().decode(bytes)), sha256}
}
async function start() {
  const [sheet, amendment] = await Promise.all([load('readings'),load('correction')])
  const rows = sheet.data
  const evidence = amendment.data
  let applied = false
  let downloadUrl
  const byId = new Map(rows.map(row => [row.id,row]))
  function source(id, label) {
    const link = document.createElement('a')
    link.href = '#'+id
    link.textContent = label ?? id
    return link
  }
  for (const row of rows) {
    const tr = element('sheet').insertRow()
    tr.id = row.id
    for (const value of [row.id,row.date,row.thicknessMm+' mm']) tr.insertCell().textContent = value
  }
  const apply = element('apply')
  apply.disabled = false
  apply.addEventListener('click', () => {
    if (applied) return
    applied = true
    // Keep the button focusable: a disabled control drops keyboard focus to <body>. The state is carried by text and aria-disabled.
    apply.setAttribute('aria-disabled', 'true')
    apply.textContent = 'Correction loaded'
    element('amendment').append('Amendment 01 identifies ',source(evidence.replacement),' as the correction for ',source(evidence.original),'.')
    show()
  })
  const runs = replay(rows,evidence)
  const select = element('order')
  runs.forEach((run,i) => select.add(new Option(orderLabel(i,run.order),i)))
  function result(id) { return source(id,byId.get(id).thicknessMm+' mm') }
  function show() {
    const run = runs[Number(select.value)]
    element('conflict').replaceChildren(result(run.conflict[0]),' / ',result(run.conflict[1]))
    element('illustrative').replaceChildren(result(run.illustrative))
    element('corrected').replaceChildren(applied ? result(run.corrected) : 'Awaiting source amendment')
    const counts = new Map()
    for (const item of runs) counts.set(item.illustrative,(counts.get(item.illustrative) ?? 0)+1)
    const outcomes = [...counts].map(([id,n]) => byId.get(id).thicknessMm+' mm in '+n+' orders').join(', ')
    element('summary').textContent = runs.length+' orders checked. Last-entry selection gives '+outcomes+'. '+(applied ? 'The amendment selects '+byId.get(run.corrected).thicknessMm+' mm in every order.' : 'Both latest readings remain in the original source.')
    const record = {format:'inspection-replay.example.v1',sourceSha256:sheet.sha256,rows,selectedOrder:run.order,amendment:applied ? evidence : null,amendmentSha256:applied ? amendment.sha256 : null,runs:runs.map(({order,illustrative,conflict,corrected}) => ({order,illustrative,conflict,corrected:applied ? corrected : null}))}
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    downloadUrl = URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
    element('download').href = downloadUrl
  }
  select.addEventListener('change',show)
  show()
}
start().catch(() => {element('summary').textContent = 'Could not load the replay. Refresh to try again.'})