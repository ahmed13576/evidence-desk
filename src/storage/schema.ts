// IndexedDB schema v1. Every import writes to all of these stores inside one readwrite transaction.
export const DB_NAME = 'evidence-desk'
export const DB_VERSION = 1
export const STORES = ['cases', 'sources', 'imports', 'occurrences', 'quarantine', 'events'] as const
export type StoreName = (typeof STORES)[number]

export interface CaseRecord {
  caseId: string; name: string; assetContexts: string[]; revision: number; importCount: number
  createdAt: string; updatedAt: string; schemaVersion: 1
}
export interface SourceRecord {caseId: string; digest: string; fileName: string; size: number; bytes: Uint8Array; receivedAt: string}
export interface ImportRecord {
  importId: string; caseId: string; fileName: string; size: number; digest: string; mappingJson: string; mappingDigest: string
  mappingVersion: number; parserSchemaVersion: number; identitySchemaVersion: string
  occurrenceCount: number; quarantineCount: number; revision: number; importedAt: string
  /** Asset contexts of this import's occurrences. The case lists only the contexts of imports in effect. */
  assetContexts: string[]
}
export interface EventRecord {
  /** Position of this event within its transaction. Event IDs are random UUIDs, so order must never depend on key order. */
  seq: number
  eventId: string; caseId: string; type: 'SourceReceived' | 'ImportConfirmed'; expectedRevision: number; resultingRevision: number
  actorLabel: string; timestamp: string; refs: string[]
}

export function upgrade(db: IDBDatabase): void {
  db.createObjectStore('cases', {keyPath: 'caseId'})
  db.createObjectStore('sources', {keyPath: ['caseId', 'digest']})
  for (const name of ['imports', 'occurrences', 'quarantine'] as const) {
    db.createObjectStore(name, {keyPath: name === 'imports' ? 'importId' : 'id'}).createIndex('caseId', 'caseId')
  }
  db.createObjectStore('events', {keyPath: ['caseId', 'eventId']}).createIndex('caseId', 'caseId')
}
