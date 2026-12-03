import {IDENTITY_SCHEMA_VERSION} from './types.ts'

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('')

export async function sha256Hex(data: Uint8Array | string): Promise<string> {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data
  return hex(await crypto.subtle.digest('SHA-256', bytes as BufferSource))
}

/** RFC 8785 form of an array of strings: after NFC and trim, JSON.stringify output is the canonical form. */
export function keyText(fields: string[]): string {
  const clean = fields.map(f => {
    if (!f.isWellFormed()) throw new Error('invalid text')
    return f.normalize('NFC').trim()
  })
  return JSON.stringify([IDENTITY_SCHEMA_VERSION, ...clean])
}

const keyOf = async (fields: string[]) => sha256Hex(keyText(fields))

export const pointKey = (assetContext: string, pointLabel: string) => keyOf([assetContext, pointLabel])
export const observationKey = (assetContext: string, pointLabel: string, measurementType: string, observationDate: string) =>
  keyOf([assetContext, pointLabel, measurementType, observationDate])
export const anchorKey = (assetContext: string, sourceSystem: string, sourceRecordId: string) =>
  keyOf([assetContext, sourceSystem, sourceRecordId])
