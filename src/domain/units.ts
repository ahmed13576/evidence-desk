// Decimal normalization to millimetres at 0.01 mm. Integer (BigInt) arithmetic only, half-up rounding.
const GRAMMAR = /^[+-]?(\d+(\.\d*)?|\.\d+)$/

export const isDecimal = (raw: string) => GRAMMAR.test(raw.trim())

export type UnitResult = {ok: true; mm: string} | {ok: false; reason: string}

export const NOT_THICKNESS = 'not a valid thickness'

export function toMillimetres(raw: string, unit: string): UnitResult {
  const u = unit.trim().toLowerCase()
  if (u !== 'mm' && u !== 'in') return {ok: false, reason: `unsupported unit "${unit.trim()}"`}
  const t = raw.trim()
  if (!GRAMMAR.test(t) || t.startsWith('-')) return {ok: false, reason: NOT_THICKNESS}
  const [whole, frac = ''] = t.replace(/^\+/, '').split('.')
  const scale = 10n ** BigInt(frac.length)
  const n = BigInt((whole || '0') + frac)
  // hundredths of mm = n / scale * 100 (mm)   or   n / scale * 25.4 * 100 (in)
  const num = u === 'mm' ? n * 100n : n * 2540n
  const hundredths = (num * 2n + scale) / (scale * 2n)
  if (hundredths <= 0n) return {ok: false, reason: NOT_THICKNESS}
  const s = hundredths.toString().padStart(3, '0')
  return {ok: true, mm: `${s.slice(0, -2)}.${s.slice(-2)}`}
}
