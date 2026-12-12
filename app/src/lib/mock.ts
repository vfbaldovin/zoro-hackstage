// Răspunsuri false, cu formele exacte din contract și întârzieri realiste,
// ca stările de încărcare să se vadă și fără server. Pornește cu ?mock=1.
import type { Api } from './api'
import { ApiError } from './errors'
import type { Angle, Job, Moment } from './types'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const rid = () => Math.random().toString(16).slice(2, 8)

const SLOTS = [
  { slot: 'Deschiderea', stage: 'Scena mare', at: '2026-12-12T10:05:00+02:00' },
  { slot: 'Construim', stage: 'Masa Zoro', at: '2026-12-12T11:42:00+02:00' },
  { slot: 'Construim', stage: 'Masa Zoro', at: '2026-12-12T12:31:00+02:00' },
  { slot: 'Prânzul', stage: 'Bar', at: '2026-12-12T13:18:00+02:00' },
  { slot: 'Trecerea juriului', stage: 'Masa Zoro', at: '2026-12-12T14:30:00+02:00' },
  { slot: 'Trecerea juriului', stage: 'Masa Zoro', at: '2026-12-12T15:12:00+02:00' },
  { slot: 'Seara', stage: 'Scena mare', at: '2026-12-12T19:47:00+02:00' },
]

function thumb(i: number): string {
  const hues = [118, 312, 24, 190, 280, 48, 140]
  const h = hues[i % hues.length]
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${h} 90% 45%)'/><stop offset='1' stop-color='hsl(${(h + 60) % 360} 80% 12%)'/></linearGradient>
<radialGradient id='l' cx='.7' cy='.15' r='.6'><stop offset='0' stop-color='white' stop-opacity='.55'/><stop offset='1' stop-color='white' stop-opacity='0'/></radialGradient></defs>
<rect width='300' height='400' fill='url(#g)'/><rect width='300' height='400' fill='url(#l)'/>
<circle cx='150' cy='165' r='58' fill='rgba(0,0,0,.55)'/><path d='M50 400c10-90 60-140 100-140s90 50 100 140z' fill='rgba(0,0,0,.55)'/>
<circle cx='${60 + ((i * 47) % 180)}' cy='${300 + ((i * 13) % 60)}' r='26' fill='rgba(0,0,0,.35)'/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

interface MockJob {
  start: number
  excluded: Set<string>
  done?: { video?: string; poster?: string }
  generating?: boolean
}

const jobs = new Map<string, MockJob>()
let angles: Angle[] = []
let fan = 41

/** Un clip mic, generat în pagină (canvas + MediaRecorder), ca ecranul final să aibă ce reda. */
async function makeVideo(name: string): Promise<{ video?: string; poster?: string }> {
  const c = document.createElement('canvas')
  c.width = 540
  c.height = 960
  const g = c.getContext('2d')!
  const draw = (t: number) => {
    const p = (t % 3000) / 3000
    const grd = g.createLinearGradient(0, 0, 540, 960)
    grd.addColorStop(0, `hsl(${110 + p * 200} 90% 40%)`)
    grd.addColorStop(1, '#050505')
    g.fillStyle = grd
    g.fillRect(0, 0, 540, 960)
    g.fillStyle = 'rgba(0,0,0,.45)'
    g.beginPath()
    g.arc(270, 420 + Math.sin(p * Math.PI * 2) * 20, 120 + p * 30, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#fff'
    g.font = '64px Anton, Impact, sans-serif'
    g.textAlign = 'center'
    g.fillText(name.toUpperCase(), 270, 760)
    g.font = '22px Inter, sans-serif'
    g.fillStyle = 'rgba(255,255,255,.8)'
    g.fillText('Montaj realizat automat cu AI din imagini reale', 270, 900)
  }
  draw(0)
  const poster = c.toDataURL('image/jpeg', 0.8)
  const type = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(
    (t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t),
  )
  if (!type || !c.captureStream) return { poster }
  const stream = c.captureStream(30)
  const rec = new MediaRecorder(stream, { mimeType: type })
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const t0 = performance.now()
  let raf = 0
  const loop = () => {
    draw(performance.now() - t0)
    raf = requestAnimationFrame(loop)
  }
  loop()
  rec.start()
  await wait(3000)
  rec.stop()
  await new Promise((r) => (rec.onstop = r))
  cancelAnimationFrame(raf)
  return { video: URL.createObjectURL(new Blob(chunks, { type: type.split(';')[0] })), poster }
}

let mockName = 'Ana'

export const mockApi: Api = {
  mock: true,
  async join({ name, selfie, consent }) {
    await wait(700)
    if (selfie && !consent) throw new ApiError(403, 'no_consent', 'Avem nevoie de acordul tău ca să te căutăm în poze.')
    mockName = name || 'Fan'
    angles = selfie ? ['center'] : []
    fan += 1
    return { user_id: 'u_' + rid(), token: 'mock_' + rid(), fan_number: fan, can_search: !!selfie }
  },
  async joinFrame(_frame, angle) {
    await wait(450)
    if (!angles.includes(angle)) angles.push(angle)
    return { accepted: true, angles_done: angles, complete: ['center', 'left', 'right'].every((a) => angles.includes(a as Angle)) }
  },
  async uploadMedia(file, _name, _meta, onProgress, signal) {
    const total = file.size || 1
    const steps = 12
    for (let i = 1; i <= steps; i++) {
      if (signal.aborted) throw new ApiError(0, 'aborted', 'Oprit.')
      await wait(120 + Math.min(900, total / 400000))
      onProgress((total * i) / steps, total)
    }
    return { media_id: 'm_' + rid(), status: 'queued' }
  },
  async mediaStatus() {
    await wait(300)
    return { status: 'indexed', faces: 1 + Math.floor(Math.random() * 6), time_source: 'phone' }
  },
  async createClip(body) {
    await wait(400)
    const id = 'j_' + rid()
    jobs.set(id, { start: Date.now(), excluded: new Set(body.exclude_faces) })
    return { job_id: id }
  },
  async clip(id) {
    await wait(180)
    const j = jobs.get(id)
    if (!j) throw new ApiError(404, 'not_found', 'Aftermovie-ul nu există.')
    const el = Date.now() - j.start
    const all: Moment[] = SLOTS.map((s, i) => ({
      media_id: 'm_' + i,
      face_id: 'f_' + i,
      taken_at: s.at,
      time_source: 'phone',
      slot: s.slot,
      stage: s.stage,
      by_me: i % 3 === 0,
      source: i === 3 ? 'cheers_cam' : 'fan',
      angles: [],
      thumb_url: thumb(i),
    })).filter((m) => !j.excluded.has(m.face_id))
    const shown = Math.max(0, Math.min(all.length, Math.floor((el - 1600) / 650)))
    const moments = all.slice(0, shown)
    const findDone = shown === all.length
    const renderStart = 1600 + all.length * 650 + 400
    const progress = findDone ? Math.min(1, 0.1 + ((el - renderStart) / 7000) * 0.9) : (0.1 * shown) / all.length
    const base: Job = {
      status: el < 900 ? 'queued' : 'working',
      progress: Math.max(0, Math.round(progress * 100) / 100),
      pending_media: el < 3000 ? 2 : 0,
      song: 'demo',
      from: null,
      to: null,
      moments,
      end_card: null,
    }
    if (findDone && progress >= 1) {
      if (!j.done && !j.generating) {
        j.generating = true
        makeVideo(mockName).then((d) => (j.done = d))
      }
      if (j.done) {
        const byOthers = moments.filter((m) => !m.by_me).length
        return {
          ...base,
          status: 'done',
          progress: 1,
          pending_media: 0,
          video_url: j.done.video ?? null,
          poster_url: j.done.poster ?? null,
          end_card: {
            label: byOthers >= 3 ? 'Vedeta mulțimii' : 'Motorul ringului',
            fan_number: fan,
            stats: [`${moments.length} momente`, `${byOthers} filmate de alții`],
          },
        }
      }
      return { ...base, progress: 0.99 }
    }
    return base
  },
  async shared() {
    await wait(150)
  },
  async deleteMe() {
    await wait(800)
    angles = []
  },
  async deleteToken() {
    await wait(200)
  },
  async stats() {
    await wait(200)
    return { event: 'hackstage', users: 12, media: 240, clips_created: 9, clips_shared: 4 }
  },
  async live() {
    return { energy: 0.6, phones: 9, push: null }
  },
  fileUrl: (p) => (p ? (p.startsWith('data:') || p.startsWith('blob:') ? p : new URL(p, location.origin).toString()) : ''),
}
