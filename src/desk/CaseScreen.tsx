import {useEffect, useMemo, useState} from 'react'
import {effectiveImports, effectiveOccurrences, project} from '../domain/projection.ts'
import type {LoadedCase} from '../storage/repository.ts'
import {ObservationTable} from './ObservationTable.tsx'
import {PointList} from './PointList.tsx'
import {RegisterInput} from './RegisterInput.tsx'
import {useHeadingFocus} from './focus.ts'
import {SAMPLE_DIGEST} from './types.ts'
import type {DeskProps, IntakeTarget, ReceivedFile} from './types.ts'

interface Props extends DeskProps {
  caseId: string
  caseName?: string
  onBack: () => void
  onAdd: (file: ReceivedFile, target: IntakeTarget) => void
}

type State = {kind: 'loading'} | {kind: 'missing'} | {kind: 'error'; message: string} | {kind: 'ready'; loaded: LoadedCase}

export function CaseScreen({repo, caseId, caseName, onBack, onAdd}: Props) {
  const [state, setState] = useState<State>({kind: 'loading'})
  const [selected, setSelected] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  // The newest revision another tab may have committed. Checked when this tab regains attention, never polled.
  const [latest, setLatest] = useState<number | null>(null)
  useEffect(() => {
    let live = true
    repo.loadCase(caseId).then(
      loaded => { if (live) setState(loaded ? {kind: 'ready', loaded} : {kind: 'missing'}) },
      (e: unknown) => { if (live) setState({kind: 'error', message: e instanceof Error ? e.message : 'Unknown error'}) })
    return () => { live = false }
  }, [repo, caseId, reloadKey])
  useEffect(() => {
    const check = () => { repo.caseRevision(caseId).then(r => setLatest(r), () => undefined) }
    const onVisible = () => { if (document.visibilityState === 'visible') check() }
    addEventListener('focus', check)
    document.addEventListener('visibilitychange', onVisible)
    return () => { removeEventListener('focus', check); document.removeEventListener('visibilitychange', onVisible) }
  }, [repo, caseId])

  const loaded = state.kind === 'ready' ? state.loaded : null
  const headingRef = useHeadingFocus<HTMLHeadingElement>(loaded !== null)
  // Only the import in effect for each source counts; superseded interpretations stay stored and are labelled below.
  const inEffect = useMemo(() => new Set(effectiveImports(loaded?.imports ?? []).map(i => i.importId)), [loaded])
  const view = useMemo(() => (loaded ? project(effectiveOccurrences(loaded.imports, loaded.occurrences)) : null), [loaded])
  const importNames = useMemo(() => new Map((loaded?.imports ?? []).map(i => [i.importId, i.fileName])), [loaded])

  if (state.kind === 'loading') return <p role="status" className="status">Opening {caseName ?? 'case'}</p>
  if (state.kind !== 'ready' || !loaded || !view) {
    return (
      <>
        <p className="crumbs"><button type="button" className="linkish" onClick={onBack}>Back to cases</button></p>
        <p role="alert" className="status bad">{state.kind === 'missing' ? 'This case is not in this browser.' : `The case could not be opened: ${state.kind === 'error' ? state.message : ''}`}</p>
      </>
    )
  }
  const point = view.points.find(p => p.pointKey === selected) ?? view.points[0]
  const c = loaded.case
  const outOfDate = latest !== null && latest !== c.revision
  const quarantined = loaded.quarantine
  const counted = quarantined.filter(q => inEffect.has(q.importId)).length
  const effective = loaded.imports.filter(i => inEffect.has(i.importId))

  return (
    <>
      <p className="crumbs"><button type="button" className="linkish" onClick={onBack}>Back to cases</button></p>
      <header className="masthead">
        <h1 className="title" tabIndex={-1} ref={headingRef}>{c.name}</h1>
        <p className="identity">{c.assetContexts.join(', ')} · rev {c.revision} {outOfDate ? `(out of date, now ${latest})` : '(current)'}</p>
        {outOfDate && (
          <div role="alert" className="status bad">
            <p>This case changed in another tab (now revision {latest}). What you see is revision {c.revision}.</p>
            <button type="button" onClick={() => { setLatest(null); setState({kind: 'loading'}); setReloadKey(k => k + 1) }}>Reload case</button>
          </div>
        )}
        <p className="status ok">Saved on this device · rev {c.revision}</p>
        <p className="note">This browser holds the only copy of this case. Clearing site data removes it.</p>
      </header>
      <p className="counts"><strong>{view.observationCount}</strong> observed records at <strong>{view.pointCount}</strong> {view.pointCount === 1 ? 'point' : 'points'}
        {view.conflictCount > 0 && <> · {view.conflictCount} with competing values</>}{counted > 0 && <> · {counted} rows quarantined</>}</p>
      {loaded.imports.some(i => i.digest === SAMPLE_DIGEST) && (
        <p className="attribution">Data: A. Pudar (2025), Appendix A, WBT-S6 (<a href="https://doi.org/10.5281/zenodo.16780668">dataset and attribution</a>),
          licensed <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Dates are normalized to ISO format.</p>
      )}
      <section aria-labelledby="imp-h">
        <h2 id="imp-h">Imports</h2>
        <ul className="effective">{effective.map(i => <li key={i.importId}>{i.fileName}: Mapping in effect: v{i.mappingVersion}</li>)}</ul>
        <div className="scroll" role="region" aria-label="Imports table" tabIndex={0}>
          <table>
            <thead><tr><th scope="col">Import, source SHA-256 and mapping</th><th scope="col" className="num">Read</th><th scope="col" className="num">Quarantined</th></tr></thead>
            <tbody>{loaded.imports.map(i => (
              <tr key={i.importId}>
                <td className="wrap stack">
                  <span className="stack-date">{i.fileName}</span>
                  <span className="mono-line">SHA-256 {i.digest}</span>
                  <span className="stack-src">Mapping v{i.mappingVersion}{i.mappingVersion > 1 ? ` · Reinterpreted by mapping v${i.mappingVersion}` : ''}{!inEffect.has(i.importId) ? ' · superseded, not counted' : ''}</span>
                </td>
                <td className="num">{i.occurrenceCount}</td><td className="num">{i.quarantineCount}</td>
              </tr>))}</tbody>
          </table>
        </div>
        <div className="add"><RegisterInput id="add-file" label="Add a register to this case" onReceive={f => onAdd(f, {caseId: c.caseId, caseName: c.name, revision: c.revision})} /></div>
      </section>
      <section aria-labelledby="pts-h" className="desk-grid">
        <h2 id="pts-h">Points</h2>
        {point ? (
          <>
            <PointList points={view.points} selected={point.pointKey} onSelect={setSelected} />
            <div className="detail"><h3 className="point-title">{point.assetContext} / {point.pointLabel}</h3><ObservationTable point={point} importNames={importNames} /></div>
          </>
        ) : <p className="empty">No observed records. Every row in this case was quarantined.</p>}
      </section>
      {quarantined.length > 0 && (
        <section aria-labelledby="q-h">
          <h2 id="q-h">Quarantined rows</h2>
          <p className="hint">These rows are kept with the case and excluded from the counts above.</p>
          <div className="scroll" role="region" aria-label="Quarantined rows table" tabIndex={0}>
            <table className="qtable"><thead><tr><th scope="col" className="num">Line</th><th scope="col">Reason</th><th scope="col">Row as received</th></tr></thead>
              <tbody>{quarantined.map(q => <tr key={q.id}><td className="num">{q.line}{!inEffect.has(q.importId) && <><br />superseded import</>}</td><td className="wrap">{q.reason}</td><td className="wrap">{q.rawFields.join(', ')}</td></tr>)}</tbody></table>
          </div>
        </section>
      )}
    </>
  )
}
