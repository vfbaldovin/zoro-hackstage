// Pregătirea fișierelor înainte de urcare: ora din EXIF (înainte de micșorare, canvas-ul o șterge),
// micșorarea pozelor la 1920 px, durata și miniatura clipurilor.

export type Kind = 'photo' | 'video'

export const ACCEPT = 'image/jpeg,image/png,video/mp4,video/quicktime'
export const MAX_BYTES = 500 * 1024 * 1024
export const MAX_SECONDS = 60

const VIDEO_EXT = /\.(mov|mp4|m4v)$/i
const PHOTO_EXT = /\.(jpe?g|png|heic|heif)$/i

export function kindOf(file: File): Kind | null {
  if (file.type.startsWith('video/') || VIDEO_EXT.test(file.name)) return 'video'
  if (file.type.startsWith('image/') || PHOTO_EXT.test(file.name)) return 'photo'
  return null
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

/** ISO 8601 cu fusul orar local, de exemplu 2026-12-12T18:00:00+02:00. */
export function isoLocal(d: Date): string {
  const off = -d.getTimezoneOffset()
  const sign = off >= 0 ? '+' : '-'
  const a = Math.abs(off)
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` +
    `${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`
  )
}

/** `DateTimeOriginal` (+ `OffsetTimeOriginal`) din poză. Fără oră: undefined (serverul încearcă și el). */
export async function readTakenAt(file: File): Promise<string | undefined> {
  try {
    const { default: exifr } = await import('exifr')
    const t = await exifr.parse(file, {
      pick: ['DateTimeOriginal', 'CreateDate', 'OffsetTimeOriginal', 'OffsetTime'],
      reviveValues: false,
    })
    const raw: string | undefined = t?.DateTimeOriginal || t?.CreateDate
    if (!raw || typeof raw !== 'string') return undefined
    const m = raw.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/)
    if (!m) return undefined
    const off: string | undefined = t?.OffsetTimeOriginal || t?.OffsetTime
    if (off && /^[+-]\d{2}:\d{2}$/.test(off)) return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${off}`
    return isoLocal(new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]))
  } catch {
    return undefined
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('decode'))
    img.src = src
  })
}

function canvasBlob(c: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', quality),
  )
}

export interface PreparedPhoto {
  blob: Blob
  filename: string
  thumb: string
}

/**
 * Poza devine JPEG de cel mult `max` px (orientarea EXIF e aplicată de browser la desenare).
 * Dacă browserul nu o poate citi (HEIC pe Android), o trimitem cum e și o convertește serverul.
 */
export async function preparePhoto(file: File, max = 1920): Promise<PreparedPhoto> {
  const url = URL.createObjectURL(file)
  const base = file.name.replace(/\.[^.]+$/, '') || 'poza'
  try {
    const img = await loadImage(url)
    const w = img.naturalWidth
    const h = img.naturalHeight
    const scale = Math.min(1, max / Math.max(w, h))
    const thumb = drawThumb(img, w, h)
    const keep = file.type === 'image/jpeg' && scale === 1 && file.size < 6 * 1024 * 1024
    if (keep) return { blob: file, filename: `${base}.jpg`, thumb }
    const c = document.createElement('canvas')
    c.width = Math.round(w * scale)
    c.height = Math.round(h * scale)
    const g = c.getContext('2d')!
    g.imageSmoothingQuality = 'high'
    g.drawImage(img, 0, 0, c.width, c.height)
    return { blob: await canvasBlob(c, 0.85), filename: `${base}.jpg`, thumb }
  } catch {
    const ext = (file.name.match(/\.[^.]+$/)?.[0] || '.jpg').toLowerCase()
    return { blob: file, filename: `${base}${ext}`, thumb: '' }
  } finally {
    URL.revokeObjectURL(url)
  }
}

function drawThumb(src: CanvasImageSource, w: number, h: number, size = 220): string {
  try {
    const c = document.createElement('canvas')
    const s = size / Math.min(w, h)
    c.width = size
    c.height = size
    const g = c.getContext('2d')!
    g.drawImage(src, (size - w * s) / 2, (size - h * s) / 2, w * s, h * s)
    return c.toDataURL('image/jpeg', 0.7)
  } catch {
    return ''
  }
}

export interface VideoInfo {
  duration: number | null
  thumb: string
}

/** Durata și un cadru pentru miniatură. Nu toate browserele decodează HEVC: atunci rămânem fără cadru. */
export function inspectVideo(file: File): Promise<VideoInfo> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'metadata'
    let duration: number | null = null
    const done = (thumb = '') => {
      clearTimeout(timer)
      URL.revokeObjectURL(url)
      v.removeAttribute('src')
      v.load()
      resolve({ duration, thumb })
    }
    const timer = setTimeout(() => done(), 5000)
    v.onloadedmetadata = () => {
      duration = Number.isFinite(v.duration) ? v.duration : null
      try {
        v.currentTime = Math.min(0.5, (duration || 1) / 3)
      } catch {
        done()
      }
    }
    v.onseeked = () => done(v.videoWidth ? drawThumb(v, v.videoWidth, v.videoHeight) : '')
    v.onerror = () => done()
    v.src = url
  })
}

/** Selfie din fișier (rezervă fără cameră): JPEG de cel mult 1280 px, cum cere contractul. */
export async function selfieFromFile(file: File): Promise<Blob> {
  const p = await preparePhoto(file, 1280)
  return p.blob
}

/** Cadru din video, neoglindit, ca JPEG de cel mult `max` px pe latura mare. */
export async function grabFrame(video: HTMLVideoElement, max: number, quality = 0.88): Promise<Blob> {
  const w = video.videoWidth
  const h = video.videoHeight
  const s = Math.min(1, max / Math.max(w, h))
  const c = document.createElement('canvas')
  c.width = Math.round(w * s)
  c.height = Math.round(h * s)
  c.getContext('2d')!.drawImage(video, 0, 0, c.width, c.height)
  return canvasBlob(c, quality)
}

export function formatBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`
  return `${(n / 1024 / 1024 / 1024).toFixed(1)} GB`
}

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })
}

export function plural(n: number, one: string, many: string): string {
  // Română: 1 moment, 2–19 momente, 20+ „de momente”
  if (n === 1) return `1 ${one}`
  const mod = n % 100
  return mod === 0 || mod >= 20 ? `${n} de ${many}` : `${n} ${many}`
}
