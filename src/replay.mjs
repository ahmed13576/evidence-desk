// Label for the import-order list. Plain words, not a symbol: a symbol glyph can be missing from a user's fonts and render as an empty box.
export function orderLabel(index, order) {
  return (index + 1) + ' \u00b7 ' + order.map(id => id.split(':')[1]).join(' then ')
}

export function permutations(rows) {
  if (rows.length === 0) return [[]]
  return rows.flatMap((row, index) => {
    const rest = rows.filter((_, i) => i !== index)
    return permutations(rest).map(tail => [row, ...tail])
  })
}

function latestRows(rows) {
  if (!rows.length || new Set(rows.map(row => row.panel)).size !== 1)
    throw new Error('Expected readings from one panel')
  const date = rows.map(row => row.date).sort().at(-1)
  return rows.filter(row => row.date === date)
}

export function illustrativeImport(rows) {
  return latestRows(rows).at(-1)
}

export function correctedImport(rows, evidence) {
  rows = rows.map(row => row.id === evidence?.replacement ? {...row, supersedes: evidence.original} : row)
  const latest = latestRows(rows)
  const byId = new Map(latest.map(row => [row.id, row]))
  if (byId.size !== latest.length) throw new Error('Duplicate source ID')
  const replaced = new Set(latest.map(row => row.supersedes).filter(Boolean))
  const heads = latest.filter(row => !replaced.has(row.id))
  if (heads.length !== 1) throw new Error('Unresolved correction chain')
  const seen = new Set()
  let current = heads[0]
  while (current) {
    if (seen.has(current.id)) throw new Error('Circular correction')
    seen.add(current.id)
    if (!current.supersedes) break
    current = byId.get(current.supersedes)
    if (!current) throw new Error('Missing original')
  }
  if (seen.size !== latest.length) throw new Error('Disconnected corrections')
  return heads[0]
}

export function replay(rows, evidence) {
  if (rows.length !== 4) throw new Error('This exhaustive replay supports four readings')
  return permutations(rows).map(order => ({
    order: order.map(row => row.id),
    illustrative: illustrativeImport(order).id,
    conflict: latestRows(order).map(row => row.id).sort(), corrected: correctedImport(order, evidence).id
  }))
}

