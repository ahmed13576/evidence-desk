import {useCallback, useEffect, useState} from 'react'
import {CasesScreen} from './CasesScreen.tsx'
import {IntakeScreen} from './IntakeScreen.tsx'
import {CaseScreen} from './CaseScreen.tsx'
import type {StorageStatus} from '../storage/repository.ts'
import {navigation} from './focus.ts'
import type {DeskProps, IntakeTarget, ReceivedFile, View} from './types.ts'

const routeOf = (v: View) => (v.name === 'case' ? `#/case/${v.caseId}` : v.name === 'intake' ? '#/intake' : '#/')
const fromHash = (): View => {
  const m = /^#\/case\/([\w-]+)$/.exec(location.hash)
  return m ? {name: 'case', caseId: m[1]} : {name: 'cases'}
}

export function App({repo}: DeskProps) {
  const [view, setView] = useState<View>(fromHash)
  const [storage, setStorage] = useState<StorageStatus | null>(null)
  // One live region that exists from the start, so a screen reader announces text set after a commit completes.
  const [announcement, setAnnouncement] = useState('')
  const probe = useCallback(() => {
    setStorage(null)
    repo.status().then(setStorage, () => setStorage({kind: 'unavailable', message: 'Local storage could not be checked.'}))
  }, [repo])
  useEffect(probe, [probe])
  const go = useCallback((next: View) => {
    navigation.moved = true
    setView(next)
    if (location.hash !== routeOf(next)) location.hash = routeOf(next)
  }, [])
  useEffect(() => {
    const onHash = () => setView(v => (routeOf(v) === (location.hash || '#/') ? v : fromHash()))
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  const receive = (file: ReceivedFile, target: IntakeTarget | null = null) => go({name: 'intake', file, target})
  return (
    <main className="desk">
      <div className="sr-only" role="status" aria-live="polite" data-announcer>{announcement}</div>
      {view.name === 'cases' && <CasesScreen repo={repo} storage={storage} onRecheck={probe} onReceive={f => receive(f)} onOpen={(caseId, caseName) => go({name: 'case', caseId, caseName})} />}
      {view.name === 'intake' && (
        <IntakeScreen repo={repo} storage={storage} file={view.file} target={view.target} onCancel={() => go(view.target ? {name: 'case', caseId: view.target.caseId, caseName: view.target.caseName} : {name: 'cases'})}
          onSaved={(caseId, caseName, revision) => { setAnnouncement(`Saved to this device, revision ${revision}`); go({name: 'case', caseId, caseName}) }} />
      )}
      {view.name === 'case' && <CaseScreen key={view.caseId} repo={repo} caseId={view.caseId} caseName={view.caseName} onBack={() => go({name: 'cases'})}
        onAdd={(file, target) => receive(file, target)} />}
    </main>
  )
}
