import type {ReceivedFile} from './types.ts'

export async function readFile(file: File): Promise<ReceivedFile> {
  return {bytes: new Uint8Array(await file.arrayBuffer()), fileName: file.name}
}
