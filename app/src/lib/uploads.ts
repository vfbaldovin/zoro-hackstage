// Coada de urcare: 2 fișiere în paralel, progres pe fiecare și total, reîncercare automată,
// ecranul ținut aprins, apoi urmărirea indexării pe server. Merge și cât omul navighează.
import { useSyncExternalStore } from 'react'
import { api } from './api'
import { ApiError } from './errors'
import { keepAwake } from './device'
import { MAX_BYTES, MAX_SECONDS, inspectVideo, kindOf, preparePhoto, readTakenAt, type Kind } from './media'
import { session } from './session'

export type ItemState = 'preparing' | 'waiting' | 'uploading' | 'sent' | 'indexed' | 'error'

export interface UploadItem {
  id: string
  name: string
  kind: Kind
  size: number
  state: ItemState
  loaded: number
  total: number
  thumb: string
  message?: string
  mediaId?: string
  faces?: number
  attempts: number
  lastProgressAt: number
}

interface Internal {
  file: File
  blob?: Blob
  filename?: string
  takenAt?: string
  abort?: AbortController
}

const CONCURRENCY = 2
const RETRIES = 3
let items: UploadItem[] = []
const internals = new Map<string, Internal>()
const listeners = new Set<() => void>()
let release: (() => void) | null = null
let pollTimer: ReturnType<typeof setTimeout> | null = null
let snapshot = { items, slow: false }

function emit() {
  const now = Date.now()
  const slow = items.some((i) => i.state === 'uploading' && now - i.lastProgressAt > 8000)
  snapshot = { items, slow }
  for (const l of listeners) l()
  const active = items.some((i) => i.state === 'preparing' || i.state === 'waiting' || i.state === 'uploading')
  if (active && !release) release = keepAwake()
  if (!active && release) {
    release()
    release = null
  }
}

function update(id: string, p: Partial<UploadItem>) {
  items = items.map((i) => (i.id === id ? { ...i, ...p } : i))
  emit()
}

const uid = () => Math.random().toString(36).slice(2, 10)

async function prepare(item: UploadItem) {
  const int = internals.get(item.id)!
  const file = int.file
  if (item.kind === 'video') {
    if (file.size > MAX_BYTES) {
      update(item.id, { state: 'error', message: 'Clipul e prea mare (maxim 500 MB).' })
      return
    }
    const info = await inspectVideo(file)
    if (info.duration && info.duration > MAX_SECONDS + 0.5) {
      update(item.id, {
        state: 'error',
        thumb: info.thumb,
        message: 'Clipul are peste 60 de secunde. Taie-l în Photos și încearcă din nou.',
      })
      return
    }
    const ext = file.name.match(/\.(mov|mp4|m4v)$/i)?.[0] || (file.type === 'video/quicktime' ? '.mov' : '.mp4')
    int.blob = file
    int.filename = `${file.name.replace(/\.[^.]+$/, '') || 'clip'}${ext.toLowerCase()}`
    update(item.id, { state: 'waiting', thumb: info.thumb, total: file.size })
  } else {
    int.takenAt = await readTakenAt(file)
    const p = await preparePhoto(file)
    int.blob = p.blob
    int.filename = p.filename
    update(item.id, { state: 'waiting', thumb: p.thumb, total: p.blob.size })
  }
  pump()
}

function pump() {
  const running = items.filter((i) => i.state === 'uploading').length
  const next = items.filter((i) => i.state === 'waiting').slice(0, Math.max(0, CONCURRENCY - running))
  for (const it of next) void send(it)
}

async function send(item: UploadItem) {
  const int = internals.get(item.id)
  if (!int?.blob || !int.filename) return
  int.abort = new AbortController()
  update(item.id, { state: 'uploading', loaded: 0, lastProgressAt: Date.now(), message: undefined })
  try {
    const res = await api.uploadMedia(
      int.blob,
      int.filename,
      { taken_at: int.takenAt, source: 'fan' },
      (loaded, total) => update(item.id, { loaded, total, lastProgressAt: Date.now() }),
      int.abort.signal,
    )
    update(item.id, { state: 'sent', loaded: item.total || int.blob.size, mediaId: res.media_id })
    const s = session.get()
    if (s) session.patch({ uploads: (s.uploads || 0) + 1 })
    schedulePoll()
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError(0, 'network', 'Nu avem conexiune.')
    if (err.code === 'aborted') return
    const retryable = err.status === 0 || err.status >= 500
    const attempts = item.attempts + 1
    if (retryable && attempts < RETRIES) {
      update(item.id, { state: 'waiting', attempts, message: 'Reîncercăm…' })
      setTimeout(pump, 1500 * 2 ** attempts)
    } else {
      update(item.id, { state: 'error', attempts, message: err.message })
    }
  } finally {
    pump()
  }
}

/** Urmărim fișierele trimise până devin `indexed` (miniatura primește numărul de fețe). */
function schedulePoll() {
  if (pollTimer) return
  pollTimer = setTimeout(async () => {
    pollTimer = null
    const pending = items.filter((i) => i.state === 'sent' && i.mediaId)
    await Promise.all(
      pending.map(async (i) => {
        try {
          const st = await api.mediaStatus(i.mediaId!)
          if (st.status === 'indexed') update(i.id, { state: 'indexed', faces: st.faces })
          if (st.status === 'error') update(i.id, { state: 'indexed', faces: 0 })
        } catch {
          /* încercăm din nou la următoarea trecere */
        }
      }),
    )
    if (items.some((i) => i.state === 'sent')) schedulePoll()
  }, 3000)
}

export const uploads = {
  add(files: FileList | File[]) {
    const added: UploadItem[] = []
    for (const file of Array.from(files)) {
      const kind = kindOf(file)
      const id = uid()
      const base: UploadItem = {
        id,
        name: file.name,
        kind: kind || 'photo',
        size: file.size,
        state: 'preparing',
        loaded: 0,
        total: file.size,
        thumb: '',
        attempts: 0,
        lastProgressAt: Date.now(),
      }
      if (!kind) {
        added.push({ ...base, state: 'error', message: 'Formatul ăsta nu merge. Încearcă JPEG, MP4 sau MOV.' })
        continue
      }
      internals.set(id, { file })
      added.push(base)
    }
    items = [...added, ...items]
    emit()
    // pregătim pe rând, ca telefonul să nu decodeze 20 de poze deodată
    void (async () => {
      for (const it of added) if (it.state === 'preparing') await prepare(it)
    })()
  },
  retry(id: string) {
    const it = items.find((i) => i.id === id)
    if (!it || !internals.get(id)?.blob) return
    update(id, { state: 'waiting', attempts: 0, message: undefined })
    pump()
  },
  remove(id: string) {
    internals.get(id)?.abort?.abort()
    internals.delete(id)
    items = items.filter((i) => i.id !== id)
    emit()
  },
  reset() {
    for (const int of internals.values()) int.abort?.abort()
    internals.clear()
    items = []
    emit()
  },
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  get: () => snapshot,
}

// Verificăm „conexiune lentă” și când nu vine niciun eveniment de progres.
setInterval(() => {
  if (items.some((i) => i.state === 'uploading')) emit()
}, 2000)

export function useUploads() {
  return useSyncExternalStore(uploads.subscribe, uploads.get, uploads.get)
}

export function totals(list: UploadItem[]) {
  const valid = list.filter((i) => i.state !== 'error')
  const done = valid.filter((i) => i.state === 'sent' || i.state === 'indexed').length
  const bytes = valid.reduce((a, i) => a + (i.total || i.size), 0)
  const sent = valid.reduce(
    (a, i) => a + (i.state === 'sent' || i.state === 'indexed' ? i.total || i.size : i.state === 'uploading' ? i.loaded : 0),
    0,
  )
  const active = valid.some((i) => i.state === 'preparing' || i.state === 'waiting' || i.state === 'uploading')
  return { count: valid.length, done, bytes, sent, active, failed: list.length - valid.length }
}
