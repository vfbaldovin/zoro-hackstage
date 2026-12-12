// Ecranul 2: intro → scanarea în stil Face ID → înscrierea pe server.
// Rezerve reale: poză din galerie (fără cameră, WebView, Instagram) și captură manuală (fără model).
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { BottomBar, Screen, TopBar, useStableCallback, useToast } from '../components/chrome'
import { IconImage } from '../components/icons'
import { Button, DrawnCheck } from '../components/ui'
import { api } from '../lib/api'
import { ApiError } from '../lib/errors'
import { hasCamera, keepAwake, success, unlockAudio } from '../lib/device'
import { loadLandmarker } from '../lib/facemesh'
import { selfieFromFile } from '../lib/media'
import { session } from '../lib/session'
import type { Angle } from '../lib/types'
import { FaceScanner, type CameraFail } from './FaceScanner'
import type { Pending } from './Welcome'

type View = 'intro' | 'scan' | 'blocked' | 'gallery-done'

export function Selfie({ pending, onBack, onDone }: { pending: Pending; onBack: () => void; onDone: () => void }) {
  const [view, setView] = useState<View>('intro')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [blocked, setBlocked] = useState<CameraFail['kind'] | null>(null)
  const [starting, setStarting] = useState(false)
  const [galleryBusy, setGalleryBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const toast = useToast()

  // pregătim scanerul cât omul citește intro-ul
  useEffect(() => {
    loadLandmarker().catch(() => {})
  }, [])

  // ecranul rămâne aprins cât e deschisă camera; camera se oprește când plecăm
  useEffect(() => {
    if (!stream) return
    const release = keepAwake()
    return () => {
      release()
      for (const t of stream.getTracks()) t.stop()
    }
  }, [stream])

  const start = async () => {
    unlockAudio()
    if (!hasCamera()) {
      setBlocked('unavailable')
      setView('blocked')
      return
    }
    setStarting(true)
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      setStream(s)
      setView('scan')
    } catch (e) {
      const name = (e as DOMException)?.name
      setBlocked(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'unavailable')
      setView('blocked')
    } finally {
      setStarting(false)
    }
  }

  /** Prima poză (din față) face înscrierea; celelalte unghiuri merg la /api/join/frame. */
  const onCapture = useStableCallback(async (angle: Angle, blob: Blob): Promise<boolean> => {
    try {
      const s = session.get()
      if (angle === 'center' && !s?.can_search) {
        const r = await api.join({ name: pending.name, age_band: '18+', consent: pending.consent, selfie: blob })
        const previous = s ? [...(s.previous_tokens || []), s.token] : []
        session.set({
          token: r.token,
          user_id: r.user_id,
          name: pending.name,
          fan_number: r.fan_number,
          can_search: r.can_search,
          angles: ['center'],
          uploads: s?.uploads || 0,
          excluded: [],
          created: new Date().toISOString(),
          previous_tokens: previous,
        })
        return true
      }
      const r = await api.joinFrame(blob, angle)
      session.patch({ angles: r.angles_done })
      return true
    } catch (e) {
      if (angle === 'center') toast(e instanceof ApiError ? e.message : 'Ceva n-a mers. Mai încearcă o dată.', 'error')
      return false
    }
  })

  const onFinish = useStableCallback(() => onDone())
  const onCameraFail = useStableCallback((f: CameraFail) => {
    setStream(null)
    setBlocked(f.kind)
    setView('blocked')
  })

  const fromGallery = async (file: File | undefined) => {
    if (!file) return
    setGalleryBusy(true)
    try {
      const blob = await selfieFromFile(file)
      const ok = await onCapture('center', blob)
      if (ok) {
        success()
        setView('gallery-done')
        setTimeout(onDone, 1400)
      }
    } finally {
      setGalleryBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const galleryInput = (
    <input
      ref={fileRef}
      type="file"
      accept="image/*"
      capture="user"
      className="hidden"
      onChange={(e) => fromGallery(e.target.files?.[0])}
    />
  )

  if (view === 'scan' && stream) {
    return (
      <Screen>
        <TopBar onBack={() => { setStream(null); setView('intro') }} />
        <FaceScanner
          name={pending.name}
          stream={stream}
          onCapture={onCapture}
          onFinish={onFinish}
          onCameraFail={onCameraFail}
        />
        <p className="px-8 pb-4 text-center text-[12px] leading-relaxed text-white/45">
          Folosim pozele doar ca să te găsim în materialele de la eveniment. Le poți șterge oricând din „Datele mele”.
        </p>
      </Screen>
    )
  }

  if (view === 'gallery-done') {
    return (
      <Screen className="items-center justify-center px-8 text-center">
        <motion.div
          className="flex h-40 w-40 items-center justify-center rounded-full bg-neon glow-neon"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          <DrawnCheck size={110} delay={0.15} />
        </motion.div>
        <p className="mt-8 font-display text-[32px] uppercase leading-none text-neon">Gata, {pending.name}!</p>
        <p className="mt-3 text-white/70">Te căutăm după poza asta.</p>
      </Screen>
    )
  }

  if (view === 'blocked') {
    return (
      <Screen>
        <TopBar onBack={() => setView('intro')} />
        <div className="flex flex-1 flex-col items-center px-6 pt-10 text-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-white/20 text-white/50">
            <IconImage size={44} />
          </div>
          <h1 className="mt-8 font-display text-[32px] uppercase leading-[1.02]">
            {blocked === 'denied' ? 'Fără cameră nu te putem scana' : 'Camera nu e disponibilă'}
          </h1>
          <p className="mt-4 max-w-[34ch] text-[15.5px] leading-relaxed text-white/75">
            {blocked === 'denied'
              ? 'Deschide Setări › Safari › Cameră › Permite, apoi revino. Sau folosește o poză din galerie, din față, doar cu tine.'
              : 'Poți continua cu o poză din galerie: din față, doar cu tine, cu lumină bună.'}
          </p>
        </div>
        <BottomBar>
          <Button className="w-full" loading={galleryBusy} onClick={() => fileRef.current?.click()}>
            Folosesc o poză din galerie
          </Button>
          {blocked === 'denied' && (
            <div className="mt-1 flex justify-center">
              <Button variant="ghost" onClick={start}>
                Încerc din nou camera
              </Button>
            </div>
          )}
          {galleryInput}
        </BottomBar>
      </Screen>
    )
  }

  return (
    <Screen>
      <TopBar onBack={onBack} />
      <div className="flex flex-1 flex-col items-center px-6 pt-4 text-center">
        <ScanIllustration />
        <p className="mt-8 font-display text-[15px] tracking-[0.12em] text-neon">PASUL 1 DIN 2 · SCANAREA FEȚEI</p>
        <h1 className="mt-2 font-display text-[38px] uppercase leading-[1.05]">
          Ține telefonul la nivelul ochilor
        </h1>
        <p className="mt-4 max-w-[34ch] text-[16px] leading-relaxed text-white/75">
          Privești drept, apoi întorci încet capul stânga–dreapta. Durează 10 secunde.
        </p>
      </div>
      <BottomBar>
        <Button className="w-full" loading={starting} onClick={start}>
          Pornește camera
        </Button>
        <div className="mt-1 flex justify-center">
          <Button variant="ghost" loading={galleryBusy} onClick={() => fileRef.current?.click()}>
            Folosesc o poză din galerie
          </Button>
        </div>
        {galleryInput}
      </BottomBar>
    </Screen>
  )
}

function ScanIllustration() {
  const reduce = useReducedMotion()
  const n = 48
  return (
    <div className="relative mt-4 h-[220px] w-[220px]" aria-hidden="true">
      <div className="absolute inset-6 rounded-full bg-neon/15 blur-3xl" />
      <svg viewBox="0 0 220 220" className="relative">
        {Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * Math.PI * 2
          return (
            <motion.line
              key={i}
              x1={110 + Math.sin(a) * 82}
              y1={110 - Math.cos(a) * 82}
              x2={110 + Math.sin(a) * 98}
              y2={110 - Math.cos(a) * 98}
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ stroke: 'rgba(255,255,255,.18)' }}
              animate={reduce ? undefined : { stroke: ['rgba(255,255,255,.18)', '#39FF14', 'rgba(255,255,255,.18)'] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: (i / n) * 2.4, ease: 'easeInOut' }}
            />
          )
        })}
        <circle cx="110" cy="110" r="70" fill="#0c0c0c" stroke="rgba(255,255,255,.08)" />
        <circle cx="110" cy="96" r="22" fill="rgba(255,255,255,.16)" />
        <path d="M70 150c6-22 22-32 40-32s34 10 40 32" fill="rgba(255,255,255,.16)" />
      </svg>
    </div>
  )
}
