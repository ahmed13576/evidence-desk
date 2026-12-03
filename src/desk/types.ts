import type {Repository, StorageStatus} from '../storage/repository.ts'

export interface ReceivedFile {bytes: Uint8Array; fileName: string}
/** Intake bound to an existing case at the revision the user saw. */
export interface IntakeTarget {caseId: string; caseName: string; revision: number}
export interface DeskProps {repo: Repository}
/** Result of opening storage once at start; null while it is still being checked. */
export interface StorageProps {storage: StorageStatus | null}

export type View =
  | {name: 'cases'}
  | {name: 'intake'; file: ReceivedFile; target: IntakeTarget | null}
  | {name: 'case'; caseId: string; caseName?: string}

export const SAMPLE_DIGEST = '8c26e56b4063bf97f760e6b334e828687197d7be51450672e57bb23d4ae387d4'
export const SAMPLE_URL = '/data/pudar-wbt-s6.csv'
