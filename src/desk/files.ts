import {checkFileSize, readHeaders} from '../domain/intake.ts'
import type {ReceivedFile} from './types.ts'

export async function readFile(file: File): Promise<ReceivedFile> {
  return {bytes: new Uint8Array(await file.arrayBuffer()), fileName: file.name}
}

export type Received = {ok: true; file: ReceivedFile} | {ok: false; error: string}

/** Size is checked before any byte is read; row count and structure are checked before a draft is built. Nothing is stored. */
export async function receiveFile(file: File): Promise<Received> {
  const big = checkFileSize(file.size)
  if (big) return {ok: false, error: big}
  const received = await readFile(file)
  const info = readHeaders(received.bytes)
  return info.ok ? {ok: true, file: received} : {ok: false, error: info.error}
}
