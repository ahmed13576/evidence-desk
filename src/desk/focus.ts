import {useEffect, useRef} from 'react'

/**
 * After the user moves to another screen (or saves), keyboard focus would otherwise fall to the page body when the old control unmounts.
 * The new screen's heading takes it (tabIndex -1, no focus ring), once the screen has something to show. The first page load is left alone.
 */
export const navigation = {moved: false}

export function useHeadingFocus<T extends HTMLElement>(ready: boolean) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!ready || !navigation.moved) return
    const active = document.activeElement
    if (!active || active === document.body) ref.current?.focus()
  }, [ready])
  return ref
}
