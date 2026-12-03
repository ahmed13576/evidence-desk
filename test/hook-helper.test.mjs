// Behaviour tests for scripts/run-tests-for-saved-file.sh (the PostFileSave hook helper), using a throwaway git repo and a fake `npm`.
// Nothing here runs the real test suite, so it cannot recurse into itself.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync, execFileSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, symlinkSync, utimesSync, chmodSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const helper = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../scripts/run-tests-for-saved-file.sh')
const haveGit = spawnSync('git', ['--version']).status === 0 && spawnSync('bash', ['--version']).status === 0

function fixture({npmBody = 'exit 0'} = {}) {
  const base = mkdtempSync(path.join(tmpdir(), 'hook-helper-'))
  const repo = path.join(base, 'repo')
  mkdirSync(path.join(repo, 'src'), {recursive: true})
  execFileSync('git', ['init', '-q', repo])
  writeFileSync(path.join(repo, 'package.json'), '{"name":"x","private":true}')
  writeFileSync(path.join(repo, 'src', 'a.mjs'), '')
  mkdirSync(path.join(repo, 'scripts'))
  const trustedHelper = path.join(repo, 'scripts', 'run-tests-for-saved-file.sh')
  writeFileSync(trustedHelper, readFileSync(helper, 'utf8').replaceAll('\r\n', '\n'))
  const bin = path.join(base, 'bin')
  mkdirSync(bin)
  const log = path.join(base, 'npm.log')
  writeFileSync(path.join(bin, 'npm'), `#!/usr/bin/env bash\necho "npm $*" >> "${log}"\n${npmBody}\n`)
  chmodSync(path.join(bin, 'npm'), 0o755)
  const run = (file, cwd = base) => spawnSync('bash', [trustedHelper], {
    cwd, input: JSON.stringify({hook_event_name: 'PostFileSave', file_path: file}),
    env: {...process.env, PATH: `${bin}:${process.env.PATH}`}, encoding: 'utf8'
  })
  const runs = () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').length : 0)
  return {base, repo, run, runs, gitdir: path.join(repo, '.git'), cleanup: () => rmSync(base, {recursive: true, force: true})}
}

test('runs npm test once in the repo that owns the saved file, from a parent working directory', {skip: !haveGit}, () => {
  const f = fixture()
  try {
    const r = f.run(path.join(f.repo, 'src', 'a.mjs'))
    assert.equal(r.status, 0, r.stderr)
    assert.equal(f.runs(), 1)
    assert.match(r.stdout, /repo=.*repo /)
    assert.equal(existsSync(path.join(f.gitdir, 'evidence-desk-tests.lock.d')), false, 'lock released')
  } finally { f.cleanup() }
})

test('a failing test run propagates its exit code', {skip: !haveGit}, () => {
  const f = fixture({npmBody: 'exit 7'})
  try {
    assert.equal(f.run(path.join(f.repo, 'src', 'a.mjs')).status, 7)
  } finally { f.cleanup() }
})

test('a file outside any git repository exits 2 and runs nothing', {skip: !haveGit}, () => {
  const f = fixture()
  try {
    mkdirSync(path.join(f.base, 'loose'))
    const r = f.run(path.join(f.base, 'loose', 'x.mjs'))
    assert.equal(r.status, 2)
    assert.equal(f.runs(), 0)
  } finally { f.cleanup() }
})

test('a save during a held lock queues a rerun and says it is not a pass', {skip: !haveGit}, () => {
  const f = fixture()
  try {
    mkdirSync(path.join(f.gitdir, 'evidence-desk-tests.lock.d'))
    const r = f.run(path.join(f.repo, 'src', 'a.mjs'))
    assert.equal(r.status, 0)
    assert.equal(f.runs(), 0)
    assert.match(r.stderr, /did NOT run tests/)
    assert.equal(existsSync(path.join(f.gitdir, 'evidence-desk-tests.rerun')), true)
  } finally { f.cleanup() }
})

test('the running process reruns once when a save arrives during the run', {skip: !haveGit}, () => {
  const f = fixture()
  // First fake run simulates a save that arrives mid-run by creating the marker; the second run leaves none.
  const marker = path.join(f.gitdir, 'evidence-desk-tests.rerun')
  writeFileSync(path.join(f.base, 'bin', 'npm'), `#!/usr/bin/env bash\necho run >> "${path.join(f.base, 'npm.log')}"\n[ "$(wc -l < "${path.join(f.base, 'npm.log')}")" -eq 1 ] && : > "${marker}"\nexit 0\n`)
  try {
    const r = f.run(path.join(f.repo, 'src', 'a.mjs'))
    assert.equal(r.status, 0, r.stderr)
    assert.equal(f.runs(), 2)
  } finally { f.cleanup() }
})

test('a stale lock (older than 2 minutes) is taken over', {skip: !haveGit}, () => {
  const f = fixture()
  try {
    const lock = path.join(f.gitdir, 'evidence-desk-tests.lock.d')
    mkdirSync(lock)
    const old = new Date(Date.now() - 10 * 60 * 1000)
    utimesSync(lock, old, old)
    const r = f.run(path.join(f.repo, 'src', 'a.mjs'))
    assert.equal(r.status, 0, r.stderr)
    assert.equal(f.runs(), 1)
  } finally { f.cleanup() }
})

test('a symlink at the lock path is refused and the link target is untouched', {skip: !haveGit}, () => {
  const f = fixture()
  try {
    const victim = path.join(f.base, 'victim')
    writeFileSync(victim, 'keep me')
    symlinkSync(victim, path.join(f.gitdir, 'evidence-desk-tests.lock.d'))
    const r = f.run(path.join(f.repo, 'src', 'a.mjs'))
    assert.equal(r.status, 2)
    assert.equal(readFileSync(victim, 'utf8'), 'keep me')
    assert.equal(f.runs(), 0)
  } finally { f.cleanup() }
})

test('shell metacharacters in the saved path are data, not commands', {skip: !haveGit}, () => {
  const f = fixture()
  try {
    const odd = path.join(f.repo, 'src', '$(touch PWNED) \'q\' "d".mjs')
    writeFileSync(odd, '')
    const r = f.run(odd)
    assert.equal(r.status, 0, r.stderr)
    assert.equal(existsSync(path.join(f.base, 'PWNED')), false)
    assert.equal(existsSync(path.join(f.repo, 'PWNED')), false)
    assert.equal(existsSync(path.join(f.repo, 'src', 'PWNED')), false)
  } finally { f.cleanup() }
})


test('a sibling repository save is refused without tests or lock writes', {skip: !haveGit}, () => {
  const f = fixture()
  try {
    const sibling = path.join(f.base, 'sibling')
    mkdirSync(path.join(sibling, 'src'), {recursive: true})
    execFileSync('git', ['init', '-q', sibling])
    writeFileSync(path.join(sibling, 'package.json'), '{"scripts":{"test":"echo should-not-run"}}')
    const r = f.run(path.join(sibling, 'src', 'other.mjs'))
    assert.equal(r.status, 2, r.stderr)
    assert.match(r.stderr, /different repository/)
    assert.equal(f.runs(), 0)
    assert.equal(existsSync(path.join(sibling, '.git', 'evidence-desk-tests.lock.d')), false)
    assert.equal(existsSync(path.join(f.gitdir, 'evidence-desk-tests.lock.d')), false)
  } finally { f.cleanup() }
})
