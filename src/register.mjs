// This reader is scoped to the pinned six-column public fixture. User-uploaded CSV needs a general parser.
const output = document.querySelector('#status')
const grid = document.querySelector('#grid')
const body = document.querySelector('tbody')
const question = document.querySelector('#question')
const save = document.querySelector('#save')
const message = document.querySelector('#message')
const source = '/data/pudar-wbt-s6.csv'

async function openRegister() {
  const response = await fetch(source)
  if (!response.ok) throw new Error('Sample unavailable')
  const bytes = await response.arrayBuffer()
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), n => n.toString(16).padStart(2,'0')).join('')
  if (digest !== '8c26e56b4063bf97f760e6b334e828687197d7be51450672e57bb23d4ae387d4') throw new Error('Unexpected sample revision')
  const [, ...lines] = new TextDecoder().decode(bytes).trimEnd().split(/\r?\n/)
  const points = new Map()
  lines.forEach((line,index) => {
    const [readingId,tank,point,,mm,date] = line.split(',')
    if (!points.has(point)) points.set(point,[])
    points.get(point).push({readingId,tank,point,mm,date,sourceRow:index+1})
  })
  for (const key of [...points.keys()].sort()) grid.add(new Option(key,key))
  grid.value = 'B2'
  let selected = []
  const drafts = new Map()
  function render() {
    selected = [...points.get(grid.value)].sort((a,b) => a.date.localeCompare(b.date) || a.sourceRow-b.sourceRow)
    document.querySelector('#history').textContent = 'WBT-S6 / '+grid.value+' · '+selected.length+' readings'
    body.replaceChildren()
    for (const row of selected) {
      const tr = body.insertRow()
      for (const cell of [row.readingId,row.date,row.mm,row.sourceRow]) tr.insertCell().textContent = cell
    }
    question.value = drafts.get(grid.value) ?? ''
    message.textContent = ''
    save.disabled = !question.value.trim()
  }
  grid.disabled = false
  grid.addEventListener('change', render)
  question.addEventListener('input', () => {drafts.set(grid.value,question.value); save.disabled = !question.value.trim()})
  save.addEventListener('click', () => {
    const handoff = {format:'inspection-replay.field-question.v1',source:'https://doi.org/10.5281/zenodo.16780668',subsetSha256:digest,tank:'WBT-S6',point:grid.value,question:question.value.trim(),measurements:selected}
    const url = URL.createObjectURL(new Blob([JSON.stringify(handoff,null,2)],{type:'application/json'}))
    const link = document.createElement('a')
    link.href = url
    link.download = 'WBT-S6-'+grid.value+'-field-question.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url),1000)
    message.textContent = 'Download requested for WBT-S6 / '+grid.value+'.'
  })
  output.textContent = lines.length+' published readings across '+points.size+' grid locations. Field questions stay in this tab until downloaded.'
  render()
}
openRegister().catch(err => {output.textContent = 'Could not open the point register. '+err.message})
