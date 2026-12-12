// Scanarea feței în stil Face ID: cerc cu camera, 60 de liniuțe care se aprind în direcția capului,
// captură automată (centru → o parte → cealaltă), ajutor pe loc, bifă la final.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { FaceLandmarker } from '@mediapipe/tasks-vision'
import { Button, DrawnCheck, Spinner } from '../components/ui'
import { haptic, success, tick } from '../lib/device'
import { loadLandmarker, readFace } from '../lib/facemesh'
import { grabFrame } from '../lib/media'
import type { Angle } from '../lib/types'

type Side = 'left' | 'right'
type Phase = 'starting' | 'loading' | 'scan' | 'verifying' | 'finishing' | 'done' | 'manual'

const TICKS = 60
const YAW_T = 0.15 // prag pentru o parte (~20–25°)
const YAW_CENTER = 0.07
const HOLD_MS = 550
const STEP_TIMEOUT = 15000

// regiunile inelului (indexul liniuței, 0 = sus, în sensul acelor de ceas, 6° fiecare)
const TOP = [0, 1, 59, 2, 58, 3, 57, 4, 56, 5, 55]
const RIGHT = Array.from({ length: 21 }, (_, k) => 5 + k) // 30°–150°, de sus în jos
const LEFT = Array.from({ length: 21 }, (_, k) => 55 - k) // 330°–210°, de sus în jos

export interface CameraFail {
  kind: 'denied' | 'unavailable'
}

export function FaceScanner({
  name,
  stream,
  onCapture,
  onFinish,
  onCameraFail,
}: {
  name: string
  stream: MediaStream
  /** Trimite cadrul la server. true = acceptat. */
  onCapture: (angle: Angle, blob: Blob) => Promise<boolean>
  onFinish: (angles: Angle[]) => void
  onCameraFail: (f: CameraFail) => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  // ultimele funcții primite, ca bucla (pornită o singură dată) să nu țină versiuni vechi
  const cb = useRef({ onCapture, onFinish, onCameraFail })
  cb.current = { onCapture, onFinish, onCameraFail }
  const [phase, setPhase] = useState<Phase>('starting')
  const [hint, setHint] = useState('Pune-ți fața în cerc')
  const [fill, setFill] = useState({ top: 0, left: 0, right: 0 })
  const [target, setTarget] = useState<Side | 'center'>('center')
  const [stuck, setStuck] = useState(false)
  const [doneAngles, setDoneAngles] = useState<Angle[]>([])

  // starea buclei, fără re-randări
  const st = useRef({
    landmarker: null as FaceLandmarker | null,
    phase: 'starting' as Phase,
    holdSince: 0,
    sideStreak: 0,
    required: ['left', 'right'] as Side[],
    captured: new Set<Angle>(),
    pending: [] as Promise<void>[],
    stepStart: performance.now(),
    lastDetect: 0,
    dark: false,
    lastLuma: 0,
    fill: { top: 0, left: 0, right: 0 },
    hint: '',
    busy: false,
  })

  const setPhaseBoth = (p: Phase) => {
    st.current.phase = p
    setPhase(p)
  }

  const setHintOnce = (h: string) => {
    if (st.current.hint !== h) {
      st.current.hint = h
      setHint(h)
    }
  }

  const pushFill = (f: { top: number; left: number; right: number }) => {
    const q = (v: number) => Math.round(v * 20) / 20
    const n = { top: q(f.top), left: q(f.left), right: q(f.right) }
    const o = st.current.fill
    if (n.top !== o.top || n.left !== o.left || n.right !== o.right) {
      st.current.fill = n
      setFill(n)
    }
  }

  const nextStep = () => {
    const s = st.current
    s.stepStart = performance.now()
    s.sideStreak = 0
    setStuck(false)
    if (s.required.length === 0) {
      void finish()
      return
    }
    const t = s.required[0]
    setTarget(t)
    setHintOnce(t === 'left' ? 'Întoarce încet capul spre stânga' : 'Acum spre dreapta')
  }

  const finish = async () => {
    const s = st.current
    if (s.phase === 'finishing' || s.phase === 'done') return
    setPhaseBoth('finishing')
    setHintOnce('Gata aproape…')
    await Promise.all(s.pending)
    s.pending = []
    // un cadru respins de server: îl mai cerem o dată
    if (s.required.length > 0) {
      setPhaseBoth('scan')
      nextStep()
      return
    }
    for (const t of stream.getTracks()) t.stop() // LED-ul se stinge: semn de încredere
    setPhaseBoth('done')
    pushFill({ top: 1, left: 1, right: 1 })
    success()
    const angles = Array.from(s.captured)
    setDoneAngles(angles)
    setTimeout(() => cb.current.onFinish(angles), 1500)
  }

  // camera în <video>
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.srcObject = stream
    v.play().catch(() => {})
    const onReady = () => {
      if (st.current.phase === 'starting') setPhaseBoth(st.current.landmarker ? 'scan' : 'loading')
    }
    v.addEventListener('loadeddata', onReady)
    const track = stream.getVideoTracks()[0]
    const onEnded = () => {
      if (st.current.phase !== 'done') cb.current.onCameraFail({ kind: 'unavailable' })
    }
    track?.addEventListener('ended', onEnded)
    return () => {
      v.removeEventListener('loadeddata', onReady)
      track?.removeEventListener('ended', onEnded)
    }
  }, [stream])

  // modelul: dacă nu vine în 12 s, trecem pe captura manuală
  useEffect(() => {
    let alive = true
    const fallback = setTimeout(() => {
      if (alive && !st.current.landmarker) setPhaseBoth('manual')
    }, 12000)
    loadLandmarker()
      .then((lm) => {
        if (!alive) return
        st.current.landmarker = lm
        clearTimeout(fallback)
        if (st.current.phase === 'loading' || st.current.phase === 'starting') {
          if (videoRef.current && videoRef.current.readyState >= 2) setPhaseBoth('scan')
        }
        st.current.stepStart = performance.now()
      })
      .catch(() => alive && setPhaseBoth('manual'))
    return () => {
      alive = false
      clearTimeout(fallback)
    }
  }, [])

  // bucla de detecție, ~15 cadre/s
  useEffect(() => {
    let raf = 0
    const luma = document.createElement('canvas')
    luma.width = 24
    luma.height = 24
    const lctx = luma.getContext('2d', { willReadFrequently: true })

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const s = st.current
      const v = videoRef.current
      if (!v || !s.landmarker || s.phase !== 'scan' || s.busy) return
      if (now - s.lastDetect < 66 || v.readyState < 2) return
      s.lastDetect = now
      let res
      try {
        res = s.landmarker.detectForVideo(v, now)
      } catch {
        return
      }
      const vw = v.videoWidth
      const vh = v.videoHeight
      if (!vw || !vh) return

      // lumina, de două ori pe secundă
      if (lctx && now - s.lastLuma > 500) {
        s.lastLuma = now
        lctx.drawImage(v, vw * 0.25, vh * 0.2, vw * 0.5, vh * 0.6, 0, 0, 24, 24)
        const d = lctx.getImageData(0, 0, 24, 24).data
        let sum = 0
        for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
        s.dark = sum / (d.length / 4) < 42
      }

      const f = readFace(res.faceLandmarks, vw, vh)
      const stepAge = now - s.stepStart
      if (stepAge > STEP_TIMEOUT) setStuck(true)

      const centerDone = s.captured.has('center')
      if (f.count === 0) {
        s.holdSince = 0
        setHintOnce(s.dark ? 'E prea întuneric. Caută o lumină.' : 'Pune-ți fața în cerc')
        if (!centerDone) pushFill({ ...s.fill, top: 0 })
        return
      }
      if (f.count > 1) {
        s.holdSince = 0
        setHintOnce('Văd mai multe fețe. Rămâi singur în cadru.')
        return
      }
      if (f.size < 0.16) {
        s.holdSince = 0
        setHintOnce('Apropie-te puțin')
        return
      }
      if (f.size > 0.6) {
        s.holdSince = 0
        setHintOnce('Ține telefonul puțin mai departe')
        return
      }
      if (f.offCenter > 0.42) {
        s.holdSince = 0
        setHintOnce('Pune-ți fața în mijlocul cercului')
        return
      }
      if (s.dark) setHintOnce('E prea întuneric. Caută o lumină.')

      // 1. centru: privești drept, ții o clipă
      if (!centerDone) {
        if (Math.abs(f.yaw) < YAW_CENTER) {
          if (!s.holdSince) s.holdSince = now
          const p = Math.min(1, (now - s.holdSince) / HOLD_MS)
          pushFill({ ...s.fill, top: p })
          if (!s.dark) setHintOnce('Privește drept. Nu te mișca…')
          if (p >= 1) void captureCenter()
        } else {
          s.holdSince = 0
          pushFill({ ...s.fill, top: 0 })
          setHintOnce('Privește drept în cameră')
        }
        return
      }

      // 2–3. părțile: yaw > 0 = stânga omului (stânga ecranului, în oglindă)
      const dir: Side | null = f.yaw > 0 ? 'left' : f.yaw < 0 ? 'right' : null
      const mag = Math.abs(f.yaw)
      const want = s.required[0]
      if (!want) return
      const fillNow = { ...s.fill }
      if (dir && s.required.includes(dir)) fillNow[dir] = Math.max(s.fill[dir] * 0.92, Math.min(1, mag / YAW_T))
      pushFill(fillNow)
      if (dir && s.required.includes(dir) && mag >= YAW_T) {
        s.sideStreak += 1
        if (s.sideStreak >= 2) void captureSide(dir)
      } else {
        s.sideStreak = 0
      }
    }

    const captureCenter = async () => {
      const s = st.current
      const v = videoRef.current
      if (!v || s.busy) return
      s.busy = true
      tick(1100)
      haptic(12)
      setPhaseBoth('verifying')
      setHintOnce('Te verificăm…')
      try {
        const blob = await grabFrame(v, 1280)
        const ok = await cb.current.onCapture('center', blob)
        if (ok) {
          s.captured.add('center')
          pushFill({ top: 1, left: 0, right: 0 })
          setPhaseBoth('scan')
          nextStep()
        } else {
          s.holdSince = 0
          pushFill({ top: 0, left: 0, right: 0 })
          setPhaseBoth('scan')
          setHintOnce('Mai încercăm o dată. Privește drept.')
        }
      } finally {
        s.busy = false
      }
    }

    const captureSide = async (side: Side) => {
      const s = st.current
      const v = videoRef.current
      if (!v || s.busy) return
      s.busy = true
      tick(side === 'left' ? 1250 : 1480)
      haptic(10)
      try {
        const blob = await grabFrame(v, 640)
        s.required = s.required.filter((x) => x !== side)
        s.captured.add(side)
        pushFill({ ...s.fill, [side]: 1 })
        s.pending.push(
          cb.current.onCapture(side, blob).then((ok) => {
            if (!ok) {
              s.captured.delete(side)
              if (!s.required.includes(side)) s.required.push(side)
              pushFill({ ...st.current.fill, [side]: 0 })
            }
          }),
        )
        nextStep()
      } finally {
        s.busy = false
      }
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const skipSides = () => {
    st.current.required = []
    if (st.current.captured.has('center')) void finish()
    else setHintOnce('Întâi privește drept în cameră')
  }

  const manualShot = async () => {
    const v = videoRef.current
    if (!v || st.current.busy) return
    st.current.busy = true
    setPhaseBoth('verifying')
    try {
      const blob = await grabFrame(v, 1280)
      const ok = await cb.current.onCapture('center', blob)
      if (ok) {
        st.current.captured.add('center')
        st.current.required = []
        st.current.phase = 'scan'
        void finish()
      } else setPhaseBoth('manual')
    } finally {
      st.current.busy = false
    }
  }

  const size = Math.min(typeof window !== 'undefined' ? window.innerWidth - 56 : 320, 320)
  const R = size / 2
  const camR = R - 30
  const isDone = phase === 'done'
  const centerDone = fill.top >= 1

  const tickLit = (i: number) => {
    if (isDone) return true
    const inR = (arr: number[], p: number) => {
      const k = arr.indexOf(i)
      return k >= 0 && k < Math.round(p * arr.length)
    }
    return inR(TOP, fill.top) || inR(LEFT, fill.left) || inR(RIGHT, fill.right)
  }

  const title =
    phase === 'done'
      ? doneAngles.length >= 3
        ? `Gata, ${name}! Te știm din 3 unghiuri.`
        : `Gata, ${name}! Te-am înscris.`
      : phase === 'loading' || phase === 'starting'
        ? 'Pregătim scanerul…'
        : phase === 'manual'
          ? 'Privește drept și fă selfie-ul'
          : hint

  return (
    <div className="flex flex-1 flex-col items-center">
      <div className="relative mt-4" style={{ width: size, height: size }}>
        {/* camera în cerc, în oglindă (ce trimitem e neoglindit) */}
        <div
          className="absolute overflow-hidden rounded-full bg-[#0b0b0b]"
          style={{ left: R - camR, top: R - camR, width: camR * 2, height: camR * 2 }}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="h-full w-full object-cover"
            style={{ transform: 'scaleX(-1)' }}
          />
          <AnimatePresence>
            {(phase === 'starting' || phase === 'loading') && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center bg-black/60"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="h-2/3 w-2/3 animate-pulse-soft rounded-full border-2 border-white/15" />
              </motion.div>
            )}
            {phase === 'verifying' && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center bg-black/45 text-neon"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Spinner size={40} />
              </motion.div>
            )}
            {isDone && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center bg-neon"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <DrawnCheck size={camR} delay={0.15} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* liniuțele */}
        <svg width={size} height={size} className="absolute inset-0" aria-hidden="true">
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {Array.from({ length: TICKS }).map((_, i) => {
            const a = (i / TICKS) * Math.PI * 2
            const lit = tickLit(i)
            const r1 = camR + 9
            const r2 = camR + (lit ? 24 : 18)
            return (
              <motion.line
                key={i}
                x1={R + Math.sin(a) * r1}
                y1={R - Math.cos(a) * r1}
                initial={false}
                animate={{
                  x2: R + Math.sin(a) * r2,
                  y2: R - Math.cos(a) * r2,
                  stroke: lit ? '#39FF14' : 'rgba(255,255,255,0.22)',
                }}
                transition={{ duration: isDone ? 0.25 : 0.18, delay: isDone ? i * 0.006 : 0 }}
                strokeWidth={3.4}
                strokeLinecap="round"
                filter={lit ? 'url(#glow)' : undefined}
              />
            )
          })}
        </svg>

        {/* săgeata pe partea cerută */}
        <AnimatePresence>
          {phase === 'scan' && centerDone && target !== 'center' && (
            <motion.div
              key={target}
              className={`absolute top-1/2 -translate-y-1/2 font-display text-[34px] text-neon ${target === 'left' ? '-left-2' : '-right-2'}`}
              initial={{ opacity: 0, x: target === 'left' ? 10 : -10 }}
              animate={{ opacity: [0.4, 1, 0.4], x: target === 'left' ? [-2, -10, -2] : [2, 10, 2] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.3, repeat: Infinity }}
              aria-hidden="true"
            >
              {target === 'left' ? '←' : '→'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-7 min-h-[96px] px-6 text-center" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className={`font-display uppercase leading-[1.05] ${isDone ? 'text-[30px] text-neon' : 'text-[26px] text-white'}`}
          >
            {title}
          </motion.p>
        </AnimatePresence>
        {!isDone && phase === 'scan' && (
          <div className="mt-3 flex justify-center gap-2" aria-hidden="true">
            {(['center', 'left', 'right'] as const).map((a) => {
              const ok = a === 'center' ? centerDone : fill[a] >= 1
              return (
                <span
                  key={a}
                  className={`rounded-full px-2.5 py-1 text-[12px] font-semibold uppercase tracking-wider transition-colors ${
                    ok ? 'bg-neon text-black' : 'bg-white/[0.07] text-white/55'
                  }`}
                >
                  {a === 'center' ? 'Față' : a === 'left' ? 'Stânga' : 'Dreapta'}
                </span>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-auto w-full px-5 pb-safe">
        {phase === 'manual' && (
          <Button className="w-full" onClick={manualShot}>
            Fă selfie-ul
          </Button>
        )}
        {phase === 'scan' && stuck && centerDone && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Button variant="secondary" className="w-full" onClick={skipSides}>
              Continuă doar cu poza din față
            </Button>
          </motion.div>
        )}
        {phase === 'scan' && (
          <div className="flex justify-center">
            <Button variant="ghost" onClick={skipSides}>
              Nu pot să-mi mișc capul
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
