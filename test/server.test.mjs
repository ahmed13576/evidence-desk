// Server routing tests: the starter routes keep working, /desk and dist files come from an allow list, traversal is a 404.
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, writeFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {createServer} from '../src/server.mjs'

async function withServer(distDir, fn) {
  const server = createServer({distDir})
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  try { await fn(base) } finally { await new Promise(resolve => server.close(resolve)) }
}

function fakeDist() {
  const dir = mkdtempSync(path.join(tmpdir(), 'desk-dist-'))
  mkdirSync(path.join(dir, 'assets'))
  writeFileSync(path.join(dir, 'desk.html'), '<!doctype html><title>desk</title>')
  writeFileSync(path.join(dir, 'assets', 'app-abc.js'), 'export {}')
  writeFileSync(path.join(dir, 'assets', 'app-abc.css'), 'body{}')
  return dir
}

test('without a build, /desk says to build the desk first', async () => {
  await withServer(path.join(tmpdir(), 'no-such-dist-dir'), async base => {
    const r = await fetch(`${base}/desk`)
    assert.equal(r.status, 404)
    assert.equal(await r.text(), 'Build the desk first: npm run build')
  })
})

test('/desk and emitted assets are served with CSP, nosniff and the right content type', async () => {
  const dir = fakeDist()
  try {
    await withServer(dir, async base => {
      const page = await fetch(`${base}/desk`)
      assert.equal(page.status, 200)
      assert.match(page.headers.get('content-type'), /^text\/html/)
      assert.equal(page.headers.get('x-content-type-options'), 'nosniff')
      assert.equal(page.headers.get('content-security-policy'),
        "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
      const js = await fetch(`${base}/assets/app-abc.js`)
      assert.equal(js.status, 200)
      assert.match(js.headers.get('content-type'), /^text\/javascript/)
      assert.match((await fetch(`${base}/assets/app-abc.css`)).headers.get('content-type'), /^text\/css/)
    })
  } finally { rmSync(dir, {recursive: true, force: true}) }
})

test('traversal, encoded traversal and unlisted names return 404', async () => {
  const dir = fakeDist()
  try {
    await withServer(dir, async base => {
      for (const p of ['/desk/../package.json', '/desk/%2e%2e/package.json', '/dist/../package.json', '/assets/../../package.json',
        '/assets/%2e%2e/%2e%2e/package.json', '/assets/missing.js', '/package.json', '/desk.html', '/dist/desk.html', '/src/server.mjs', '/.git/config']) {
        const r = await fetch(base + p)
        assert.equal(r.status, 404, p)
        await r.arrayBuffer()
      }
    })
  } finally { rmSync(dir, {recursive: true, force: true}) }
})

test('starter routes are unchanged', async () => {
  await withServer(path.join(tmpdir(), 'no-such-dist-dir'), async base => {
    for (const p of ['/', '/register.html', '/data/pudar-wbt-s6.csv', '/style.css', '/src/replay.mjs']) {
      const r = await fetch(base + p)
      assert.equal(r.status, 200, p)
      await r.arrayBuffer()
    }
    const post = await fetch(`${base}/`, {method: 'POST'})
    assert.equal(post.status, 404)
  })
})
