// Un singur loc pentru discuția cu serverul. Pe același origin: /api și /files.
// Mod fals: ?mock=1 în link sau VITE_MOCK=true la dezvoltare. În producție e oprit.
import { ApiError } from './errors'
import { mockApi } from './mock'
import { session, params } from './session'
import type {
  AgeBand,
  Angle,
  ClipRequest,
  FrameResponse,
  Job,
  JoinResponse,
  Live,
  MediaResponse,
  MediaStatus,
  Stats,
  UploadMeta,
} from './types'

export { ApiError }

const NETWORK_MSG = 'Nu avem conexiune. Verifică internetul și încearcă din nou.'
const GENERIC_MSG = 'Ceva n-a mers. Încearcă din nou.'

/** Ascultători pentru 401: App-ul închide sesiunea și revine la început. */
export const onUnauthorized = new Set<() => void>()

export interface Api {
  mock: boolean
  join(input: { name: string; age_band: AgeBand; consent: boolean; selfie?: Blob }): Promise<JoinResponse>
  joinFrame(frame: Blob, angle: Angle): Promise<FrameResponse>
  uploadMedia(
    file: Blob,
    filename: string,
    meta: UploadMeta,
    onProgress: (loaded: number, total: number) => void,
    signal: AbortSignal,
  ): Promise<MediaResponse>
  mediaStatus(id: string): Promise<MediaStatus>
  createClip(body: ClipRequest): Promise<{ job_id: string }>
  clip(id: string): Promise<Job>
  shared(id: string): Promise<void>
  deleteMe(): Promise<void>
  /** Șterge un cont vechi al aceluiași om (alt token). Un 401 înseamnă că nu mai există. */
  deleteToken(token: string): Promise<void>
  stats(): Promise<Stats>
  live(): Promise<Live>
  fileUrl(path: string | null | undefined): string
}

function authHeaders(): Record<string, string> {
  const t = session.token()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

async function toError(res: Response): Promise<ApiError> {
  let code = 'error'
  let message = GENERIC_MSG
  try {
    const body = await res.json()
    if (body && typeof body === 'object') {
      code = body.error || code
      message = body.message || message
    }
  } catch {
    /* corp fără JSON (proxy, timeout) */
  }
  if (res.status === 413) message = 'Fișierul e prea mare (maxim 500 MB).'
  if (res.status === 502 || res.status === 504) message = 'Serverul răspunde greu acum. Încearcă din nou peste câteva secunde.'
  if (res.status === 401) for (const fn of onUnauthorized) fn()
  return new ApiError(res.status, code, message)
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, { ...init, headers: { ...authHeaders(), ...(init.headers || {}) } })
  } catch {
    throw new ApiError(0, 'network', NETWORK_MSG)
  }
  if (!res.ok) throw await toError(res)
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

const real: Api = {
  mock: false,
  join({ name, age_band, consent, selfie }) {
    const fd = new FormData()
    fd.set('event', 'hackstage')
    fd.set('name', name)
    fd.set('age_band', age_band)
    fd.set('consent', consent ? 'true' : 'false')
    if (selfie) fd.set('selfie', selfie, 'selfie.jpg')
    return call('/api/join', { method: 'POST', body: fd })
  },
  joinFrame(frame, angle) {
    const fd = new FormData()
    fd.set('frame', frame, `frame-${angle}.jpg`)
    fd.set('angle', angle)
    return call('/api/join/frame', { method: 'POST', body: fd })
  },
  uploadMedia(file, filename, meta, onProgress, signal) {
    // XHR, nu fetch: avem progres pe fiecare fișier.
    return new Promise((resolve, reject) => {
      const fd = new FormData()
      fd.set('file', file, filename)
      if (meta.taken_at) fd.set('taken_at', meta.taken_at)
      fd.set('source', meta.source || 'fan')
      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/media')
      const t = session.token()
      if (t) xhr.setRequestHeader('Authorization', `Bearer ${t}`)
      xhr.upload.onprogress = (e) => onProgress(e.loaded, e.lengthComputable ? e.total : file.size)
      xhr.onload = async () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText))
          } catch {
            reject(new ApiError(500, 'server_error', GENERIC_MSG))
          }
        } else {
          reject(await toError(new Response(xhr.responseText || null, { status: xhr.status })))
        }
      }
      xhr.onerror = () => reject(new ApiError(0, 'network', NETWORK_MSG))
      xhr.onabort = () => reject(new ApiError(0, 'aborted', 'Oprit.'))
      signal.addEventListener('abort', () => xhr.abort(), { once: true })
      xhr.send(fd)
    })
  },
  mediaStatus: (id) => call(`/api/media/${encodeURIComponent(id)}`),
  createClip: (body) =>
    call('/api/clips', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  clip: (id) => call(`/api/clips/${encodeURIComponent(id)}`),
  shared: (id) => call(`/api/clips/${encodeURIComponent(id)}/shared`, { method: 'POST' }),
  deleteMe: () => call('/api/me', { method: 'DELETE' }),
  async deleteToken(token) {
    try {
      await fetch('/api/me', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    } catch {
      /* fără rețea: rămâne de șters la următoarea încercare */
    }
  },
  stats: () => call('/api/stats'),
  live: () => call('/api/live'),
  fileUrl: (p) => (p ? new URL(p, location.origin).toString() : ''),
}

const wantMock =
  params.get('mock') === '1' ||
  sessionStorage.getItem('pp.mock') === '1' ||
  (import.meta.env.DEV && import.meta.env.VITE_MOCK === 'true')
if (params.get('mock') === '1') sessionStorage.setItem('pp.mock', '1')
if (params.get('mock') === '0') sessionStorage.removeItem('pp.mock')

export const api: Api = wantMock && params.get('mock') !== '0' ? mockApi : real
