import { useSyncExternalStore } from 'react'

export const PAGES = [
  { id: 'equal-return', hash: '#/', label: 'Equal return' },
  { id: 'bonus-bet', hash: '#/bonus-bet', label: 'Bonus bet' },
] as const

export type Page = (typeof PAGES)[number]

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** The page in the address bar. An unknown address shows the first page. */
export function usePage(): Page {
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash)
  return PAGES.find((page) => page.hash === hash) ?? PAGES[0]
}

/** The same width as in styles.css. */
const desktop = window.matchMedia('(min-width: 48rem)')

function subscribeToDesktop(onChange: () => void) {
  desktop.addEventListener('change', onChange)
  return () => desktop.removeEventListener('change', onChange)
}

export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribeToDesktop, () => desktop.matches)
}
