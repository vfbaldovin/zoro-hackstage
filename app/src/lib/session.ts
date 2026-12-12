// Sesiunea omului, ținută în localStorage: filmul îl așteaptă și dacă închide pagina.
import { useSyncExternalStore } from 'react'
import type { Angle } from './types'

export interface Session {
  token: string
  user_id: string
  name: string
  fan_number: number
  can_search: boolean
  angles: Angle[]
  uploads: number
  job_id?: string
  excluded: string[]
  created: string
  /** conturi „doar urc poze” de dinainte de selfie: le ștergem și pe ele la „Șterge tot” */
  previous_tokens?: string[]
}

const KEY = 'pp.session.v1'
let current: Session | null = read()
const listeners = new Set<() => void>()

function read(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

function emit() {
  for (const l of listeners) l()
}

export const session = {
  get: () => current,
  token: () => current?.token ?? null,
  set(next: Session | null) {
    current = next
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
    } catch {
      /* mod privat: rămâne doar în memorie */
    }
    emit()
  },
  patch(p: Partial<Session>) {
    if (!current) return
    session.set({ ...current, ...p })
  },
  clear() {
    session.set(null)
  },
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
}

export function useSession() {
  return useSyncExternalStore(session.subscribe, session.get, session.get)
}

/** Parametri din link: ?name= (precompletare), ?src=host (din Peach Please), ?mock=1. */
export const params = new URLSearchParams(location.search)
const hash = new URLSearchParams(location.hash.replace(/^#/, ''))

export const fromHost =
  params.get('src') === 'host' ||
  document.referrer.includes('/host') ||
  !!(window as unknown as { ReactNativeWebView?: unknown }).ReactNativeWebView

export const prefillName = (params.get('name') || '').slice(0, 40)

/**
 * Token primit de la gazdă (Peach Please). Îl citim din fragment (#token=, nu pleacă la server)
 * sau din query (?token=), apoi îl ștergem din bară cu replaceState, ca să nu rămână în istoric.
 */
export function takeTokenFromUrl(): string | null {
  const t = hash.get('token') || hash.get('lt') || params.get('token')
  if (!t) return null
  const clean = new URL(location.href)
  clean.searchParams.delete('token')
  clean.hash = ''
  history.replaceState(null, '', clean.toString())
  return t
}
