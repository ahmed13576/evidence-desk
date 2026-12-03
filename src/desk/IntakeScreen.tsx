import {useEffect, useMemo, useState} from 'react'
import {buildDraft, readHeaders} from '../domain/intake.ts'
import {emptyMapping} from '../domain/mapping.ts'
import type {Draft, Mapping} from '../domain/types.ts'
import {MappingForm} from './MappingForm.tsx'
import {PreviewTable} from './PreviewTable.tsx'
import {QuarantineList} from './QuarantineList.tsx'
import {TextField} from './Fields.tsx'
import {useHeadingFocus} from './focus.ts'
import {describeSaveFailure, storageReason} from './saveMessages.ts'
import type {SaveProblem} from './saveMessages.ts'
import type {DeskProps, IntakeTarget, ReceivedFile, StorageProps} from './types.ts'

interface Props extends DeskProps, StorageProps {
  file: ReceivedFile
  target: IntakeTarget | null
  onCancel: () => void
  onSaved: (caseId: string, caseName: string, revision: number) => void
}

const kib = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MiB` : `${Math.max(1, Math.round(n / 1024))} KiB`)

export function IntakeScreen({repo, storage, file, target, onCancel, onSaved}: Props) {
  const info = useMemo(() => readHeaders(file.bytes), [file])
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true)
  const [readError, setReadError] = useState<string | null>(null)
  const [mapping, setMapping] = useState<Mapping>(emptyMapping)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set())
  const [caseName, setCaseName] = useState(file.fileName.replace(/\.[^.]+$/, ''))
  const [actor, setActor] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<SaveProblem | null>(null)
  const [reloaded, setReloaded] = useState<string | null>(null)
  const [already, setAlready] = useState<string | null>(null)
  // The revision this draft will be saved against. It changes only when the user reloads the case after a stale-tab rejection.
  const [revision, setRevision] = useState(target?.revision ?? 0)

  useEffect(() => {
    let live = true
    setReadError(null)
    buildDraft(file.bytes, file.fileName, mapping).then(d => { if (live) setDraft(d) },
      (e: unknown) => { if (live) setReadError(e instanceof Error ? e.message : 'Unknown error') })
    return () => { live = false }
  }, [file, mapping])

  const touch = (f: string) => setTouched(t => (t.has(f) ? t : new Set(t).add(f)))
  const current = draft !== null && draft.mapping === mapping ? draft : null
  const errors: Record<string, string> = {}
  // The asset context blocker is always shown: the file cannot be read as evidence without it.
  for (const e of current?.mappingErrors ?? []) if ((touched.has(e.field) || e.field === 'assetContext') && !errors[e.field]) errors[e.field] = e.message
  const dateNote = draft?.dateAmbiguous && !mapping.dateFormat ? 'These dates read validly as day first or month first. Choose the format.' : null
  if (dateNote) delete errors.dateFormat

  const reasons: string[] = []
  if (!info.ok) reasons.push(info.error)
  else if (readError) reasons.push(`This register could not be read with these settings: ${readError}`)
  else if (!current) reasons.push('The file is still being read.')
  else {
    reasons.push(...current.fileErrors, ...current.mappingErrors.map(e => e.message))
    if (!target && !caseName.trim()) reasons.push('Enter a case name.')
    if (!actor.trim()) reasons.push('Enter who is saving this (a label you type, not a login).')
    if (!confirmed) reasons.push('Confirm that you checked how the columns, dates and units are read.')
  }
  if (storage && storage.kind !== 'ok') reasons.unshift(storageReason(storage))
  const canSave = reasons.length === 0 && !saving && current !== null

  const save = async () => {
    if (!current || !canSave) return
    setSaving(true); setProblem(null); setReloaded(null)
    try {
      const done = await repo.commitImport(target?.caseId ?? null, revision, current, actor, caseName)
      if (done.outcome === 'already-imported') {
        setAlready(`Already imported as import ${done.existing?.importNumber} on ${new Date(done.existing?.importedAt ?? '').toLocaleDateString('en-CA')}. Nothing was added.`)
        setSaving(false)
      } else onSaved(done.caseId, target?.caseName ?? caseName.trim(), done.revision)
    } catch (e) {
      setProblem(describeSaveFailure(e))
      setSaving(false)
    }
  }

  const reload = async () => {
    if (!target) return
    try {
      const now = await repo.caseRevision(target.caseId)
      if (now === null) { setProblem({kind: 'blocked', text: 'This case is no longer in this browser. Your draft is kept.'}); return }
      setRevision(now); setProblem(null)
      setReloaded(`Reloaded: this case is now at revision ${now}. Your draft is kept. Save again to add it as revision ${now + 1}.`)
      document.getElementById('save-button')?.focus()
    } catch (e) { setProblem(describeSaveFailure(e)) }
  }

  return (
    <>
      <p className="crumbs"><button type="button" className="linkish" onClick={onCancel}>{target ? `Back to ${target.caseName}` : 'Back to cases'}</button></p>
      <header className="masthead">
        <h1 className="title" tabIndex={-1} ref={headingRef}>Confirm how this register is read</h1>
        <p className="identity">{target ? <>Adding to case <strong>{target.caseName}</strong> · rev {revision} (current)</> : 'New case'} · {file.fileName} · {kib(file.bytes.length)}</p>
      </header>
      {!info.ok ? (
        <div role="alert" className="status bad"><p>{info.error}</p><p>Choose a different file from the cases screen.</p></div>
      ) : !current && !draft ? (
        <p role="status" className="status">Reading {file.fileName}</p>
      ) : (
        <>
          <section aria-labelledby="map-h">
            <h2 id="map-h">Columns, units and dates</h2>
            <p className="hint">{info.headers.length} columns, {info.rowCount} data rows. Nothing is guessed: choose each column and the date format.</p>
            <MappingForm headers={info.headers} mapping={mapping} onChange={m => { setAlready(null); setConfirmed(false); setMapping(m) }} errors={errors} touch={touch} dateNote={dateNote} />
          </section>
          <section aria-labelledby="prev-h">
            <h2 id="prev-h">Preview</h2>
            {draft && <QuarantineList draft={draft} />}
            {draft && <PreviewTable draft={draft} />}
          </section>
          <section aria-labelledby="save-h">
            <h2 id="save-h">Save to this device</h2>
            {!target && <TextField id="f-case" label="Case name" value={caseName} onChange={setCaseName} error={touched.has('caseName') && !caseName.trim() ? 'Enter a case name.' : null}
              onBlur={() => touch('caseName')} />}
            <TextField id="f-actor" label="Saved by (entered label, not an authenticated identity)" value={actor} onChange={setActor} />
            <label className="check"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
              <span>I have checked how these columns, dates and units are read</span></label>
            <div className="row">
              <button type="button" id="save-button" className="primary" onClick={save} disabled={!canSave} aria-describedby="save-reason">{saving ? 'Saving to this device' : 'Save to this device'}</button>
              <div id="save-reason" className="save-reason">
                {saving ? <p role="status">Saving to this device</p> : reasons.length === 0 && current
                  ? <p>Ready: {current.occurrences.length} observed records will be saved{current.quarantine.length ? `, ${current.quarantine.length} rows will be quarantined` : ''}.</p>
                  : <><p>Save is unavailable until:</p><ul>{reasons.map(r => <li key={r}>{r}</li>)}</ul></>}
              </div>
            </div>
            {problem && (
              <div role="alert" className="status bad">
                <p>{problem.text}</p>
                {problem.kind === 'conflict' && <button type="button" onClick={reload}>Reload case and retry</button>}
                {problem.kind === 'retry' && <button type="button" onClick={save} disabled={!canSave}>Retry</button>}
              </div>
            )}
            {/* One live region that is mounted before its text arrives, so a screen reader announces the notice. */}
            <div role="status" aria-live="polite">
              {reloaded && <p className="status">{reloaded}</p>}
              {already && (
                <div className="status">
                  <p>{already}</p>
                  {target && <button type="button" onClick={onCancel}>Back to {target.caseName}</button>}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </>
  )
}
