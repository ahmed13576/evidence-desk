import {useCallback, useEffect, useState} from 'react'
import type {CaseRecord} from '../storage/schema.ts'
import {StorageFailureError} from '../storage/repository.ts'
import {RegisterInput} from './RegisterInput.tsx'
import {SAMPLE_URL} from './types.ts'
import {storageReason} from './saveMessages.ts'
import {useHeadingFocus} from './focus.ts'
import type {DeskProps, ReceivedFile, StorageProps} from './types.ts'

interface Props extends DeskProps, StorageProps {onReceive: (f: ReceivedFile) => void; onOpen: (caseId: string, caseName: string) => void; onRecheck: () => void}

export function CasesScreen({repo, storage, onRecheck, onReceive, onOpen}: Props) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true)
  const [cases, setCases] = useState<CaseRecord[] | null>(null)
  const [problem, setProblem] = useState<{unavailable: boolean; message: string} | null>(null)
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const usable = storage?.kind === 'ok'
  const load = useCallback(() => {
    setCases(null); setProblem(null)
    if (!usable) return
    repo.listCases().then(setCases, (e: unknown) =>
      setProblem({unavailable: e instanceof StorageFailureError && e.kind === 'unavailable', message: e instanceof Error ? e.message : 'Unknown error'}))
  }, [repo, usable])
  useEffect(load, [load])

  const useSample = async () => {
    setFetching(true); setFetchError(null)
    try {
      const r = await fetch(SAMPLE_URL)
      if (!r.ok) throw new Error(`The sample could not be fetched (HTTP ${r.status}).`)
      onReceive({bytes: new Uint8Array(await r.arrayBuffer()), fileName: 'pudar-wbt-s6.csv'})
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'The sample could not be fetched.')
    } finally { setFetching(false) }
  }

  return (
    <>
      <header className="masthead"><h1 className="title" tabIndex={-1} ref={headingRef}>Evidence Desk</h1><p className="sub">Receive an inspection register and keep the evidence on this device.</p></header>
      <section aria-labelledby="receive-h">
        <h2 id="receive-h">Receive a register</h2>
        <div className="row">
          <RegisterInput id="register-file" label="Choose a CSV register" onReceive={onReceive} />
          <button type="button" onClick={useSample} disabled={fetching}>Use the published WBT-S6 sample</button>
        </div>
        {fetching && <p role="status" className="status">Fetching the published WBT-S6 sample</p>}
        {fetchError && <p role="alert" className="status bad">{fetchError}</p>}
      </section>
      <section aria-labelledby="cases-h">
        <h2 id="cases-h">Saved cases</h2>
        {storage && storage.kind !== 'ok' ? (
          <div role="alert" className="status bad">
            <p>{storageReason(storage)}</p>
            {storage.kind === 'unavailable' && <p className="hint">{storage.message} You can still choose a file to preview how it would be read; Save stays off.</p>}
            {storage.kind === 'unavailable' && <button type="button" onClick={onRecheck}>Try again</button>}
          </div>
        ) : problem ? (
          <div role="alert" className="status bad">
            <p>{problem.unavailable ? 'Storage unavailable. This browser cannot keep cases for the desk, so nothing can be saved or reopened here.' : `Saved cases could not be read: ${problem.message}`}</p>
            <button type="button" onClick={load}>Try again</button>
          </div>
        ) : storage === null || cases === null ? (
          <p role="status" className="status">Loading cases from this browser</p>
        ) : cases.length === 0 ? (
          <p className="empty">No saved cases in this browser yet. Choose a CSV register above to start one.</p>
        ) : (
          <ul className="cases">
            {cases.map(c => (
              <li key={c.caseId}>
                <button type="button" className="case-open" onClick={() => onOpen(c.caseId, c.name)}>Open {c.name}</button>
                <span className="meta">{c.assetContexts.join(', ') || 'No asset context'} · rev {c.revision} · {c.importCount} {c.importCount === 1 ? 'import' : 'imports'}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="note">Cases are stored only in this browser. Clearing site data removes them.</p>
    </>
  )
}
