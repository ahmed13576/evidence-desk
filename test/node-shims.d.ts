// Minimal ambient types for the Node built-ins the tests use. @types/node is not a Phase 01 dependency (01-RESEARCH.md lists the allowed packages).
declare module 'node:test' {
  interface TestOptions {skip?: boolean | string}
  function test(name: string, fn: () => void | Promise<void>): Promise<void>
  function test(name: string, options: TestOptions, fn: () => void | Promise<void>): Promise<void>
  export default test
}
declare module 'node:assert/strict' {
  interface Assert {
    (value: unknown, message?: string): asserts value
    ok(value: unknown, message?: string): asserts value
    equal(actual: unknown, expected: unknown, message?: string): void
    notEqual(actual: unknown, expected: unknown, message?: string): void
    deepEqual(actual: unknown, expected: unknown, message?: string): void
    match(value: string, re: RegExp, message?: string): void
    throws(fn: () => unknown, expected?: RegExp | object): void
    rejects(fn: () => Promise<unknown>, expected?: RegExp | object | ((e: unknown) => boolean)): Promise<void>
    fail(message?: string): never
  }
  const assert: Assert
  export default assert
}
declare module 'node:fs' {
  export function readFileSync(path: string | URL): Uint8Array
  export function writeFileSync(path: string, data: string): void
  export function appendFileSync(path: string, data: string): void
}
declare module 'node:child_process' {
  export function execFileSync(file: string, args: string[], options?: {encoding: 'utf8'; cwd?: string}): string
}
declare module 'node:http' {
  interface Address {port: number}
  interface Server {
    listen(port: number, host: string, cb: () => void): void
    address(): Address | string | null
    close(cb?: () => void): void
  }
  export function request(url: string, cb: (res: {statusCode?: number; headers: Record<string, string | string[] | undefined>}) => void): {end(): void; on(e: string, f: (err: unknown) => void): void}
  export type {Server}
}
// Playwright's file payloads are Node Buffers; the browser specs only create them.
declare const Buffer: {from(data: string | number[]): Uint8Array; alloc(size: number, fill?: string): Uint8Array}
