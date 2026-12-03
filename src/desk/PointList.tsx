import {useEffect, useRef} from 'react'
import type {KeyboardEvent} from 'react'
import type {PointView} from '../domain/projection.ts'

interface Props {points: PointView[]; selected: string; onSelect: (pointKey: string) => void}

/** Single-select listbox. Arrow keys, Home and End move the selection with no motion; the detail pane reads the same selection. */
export function PointList({points, selected, onSelect}: Props) {
  const box = useRef<HTMLDivElement>(null)
  const index = Math.max(0, points.findIndex(p => p.pointKey === selected))
  useEffect(() => { box.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({block: 'nearest'}) }, [selected])
  const move = (e: KeyboardEvent) => {
    const next = e.key === 'ArrowDown' ? index + 1 : e.key === 'ArrowUp' ? index - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? points.length - 1 : null
    if (next === null) return
    e.preventDefault()
    onSelect(points[Math.min(points.length - 1, Math.max(0, next))].pointKey)
  }
  return (
    <div ref={box} className="points" role="listbox" tabIndex={0} aria-label="Points" aria-activedescendant={`pt-${points[index]?.pointKey}`} onKeyDown={move}>
      {points.map(p => {
        const on = p.pointKey === selected
        return (
          <div key={p.pointKey} id={`pt-${p.pointKey}`} role="option" aria-selected={on} className={on ? 'point on' : 'point'} onClick={() => onSelect(p.pointKey)}>
            <span className="pt-label">{p.pointLabel}</span>
            <span className="pt-meta">{p.observations.length} {p.observations.length === 1 ? 'observation' : 'observations'}{on ? ' · selected' : ''}</span>
          </div>
        )
      })}
    </div>
  )
}
