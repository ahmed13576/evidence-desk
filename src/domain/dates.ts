import type {DateFormat} from './types.ts'

const patterns: Record<DateFormat, {re: RegExp; order: [number, number, number]}> = {
  'YYYY-MM-DD': {re: /^(\d{4})-(\d{2})-(\d{2})$/, order: [1, 2, 3]},
  'DD/MM/YYYY': {re: /^(\d{2})\/(\d{2})\/(\d{4})$/, order: [3, 2, 1]},
  'MM/DD/YYYY': {re: /^(\d{2})\/(\d{2})\/(\d{4})$/, order: [3, 1, 2]}
}

const daysIn = (y: number, m: number) => (m === 2 ? (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31)

/** Parse only by the confirmed format. Returns canonical YYYY-MM-DD, or null. No time of day or zone is accepted. */
export function parseDate(raw: string, format: DateFormat): string | null {
  const p = patterns[format]
  const m = p?.re.exec(raw.trim())
  if (!m) return null
  const y = Number(m[p.order[0]])
  const mo = Number(m[p.order[1]])
  const d = Number(m[p.order[2]])
  if (y < 1 || mo < 1 || mo > 12 || d < 1 || d > daysIn(y, mo)) return null
  return `${String(y).padStart(4, '0')}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}
