// Ecranul 6: dezvăluirea. „[NUME], E GATA.” → trei carduri în stil Wrapped → clipul pe tot ecranul,
// confetti, distribuire cu fișierul MP4 descărcat dinainte, salvare, refacere.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useToast } from '../components/chrome'
import { IconDownload, IconMute, IconRefresh, IconShare, IconUpload, IconUser, IconVolume, IconX } from '../components/icons'
import { Button, Sheet, Spinner } from '../components/ui'
import { api } from '../lib/api'
import { canShareFile, haptic, isIOS } from '../lib/device'
import { session, useSession } from '../lib/session'
import type { Job } from '../lib/types'

type Stage = 'intro' | 'cards' | 'video'
const CARD_MS = 2600

export function Reveal({
  job,
  onRedo,
  onUpload,
  onMyData,
}: {
  job: Job
  onRedo: () => void
  onUpload: () => void
  onMyData: () => void
}) {
  const s = useSession()
  const name = s?.name || 'Fan'
  const seen = useRef(sessionStorage.getItem(`pp.revealed.${s?.job_id}`) === '1')
  const [stage, setStage] = useState<Stage>(seen.current ? 'video' : 'intro')
  const n = job.moments.length
  const byOthers = job.moments.filter((m) => !m.by_me).length
  const fan = job.end_card?.fan_number ?? s?.fan_number ?? 0

  useEffect(() => {
    if (stage !== 'intro') return
    haptic([20, 60, 30])
    const t = setTimeout(() => setStage('cards'), 1100)
    return () => clearTimeout(t)
  }, [stage])

  useEffect(() => {
    if (stage === 'video' && s?.job_id) sessionStorage.setItem(`pp.revealed.${s.job_id}`, '1')
  }, [stage, s?.job_id])

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[480px] overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        {stage === 'intro' && (
          <motion.div
            key="intro"
            className="flex min-h-dvh items-center justify-center px-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.4 }}
          >
            <motion.h1
              className="text-center font-display text-[56px] uppercase leading-[1.05]"
              initial={{ letterSpacing: '0.2em', opacity: 0 }}
              animate={{ letterSpacing: '0.01em', opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {name},<br />
              <span className="text-neon text-glow">e gata.</span>
            </motion.h1>
          </motion.div>
        )}
        {stage === 'cards' && (
          <Cards
            key="cards"
            n={n}
            byOthers={byOthers}
            label={job.end_card?.label || 'Apariție de neuitat'}
            fan={fan}
            onEnd={() => setStage('video')}
          />
        )}
        {stage === 'video' && <Player key="video" job={job} name={name} onRedo={onRedo} onUpload={onUpload} onMyData={onMyData} />}
      </AnimatePresence>
    </div>
  )
}

// ------------------------------------------------------------------ cardurile Wrapped

function Cards({
  n,
  byOthers,
  label,
  fan,
  onEnd,
}: {
  n: number
  byOthers: number
  label: string
  fan: number
  onEnd: () => void
}) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  const cards = [
    { bg: 'bg-neon text-black', big: String(n), title: n === 1 ? 'Moment' : 'Momente', sub: 'în care apari, puse în ordinea orelor' },
    {
      bg: 'bg-magenta text-black',
      big: String(byOthers),
      title: byOthers === 1 ? 'Filmat de altcineva' : 'Filmate de alții',
      sub: 'oameni care te-au prins în cadru fără să știe',
    },
    { bg: 'bg-black text-white border-2 border-neon', big: `#${String(fan).padStart(4, '0')}`, title: label, sub: 'Fan Peach, Please! · HACKSTAGE 2026' },
  ]
  useEffect(() => {
    const t = setTimeout(() => (i < cards.length - 1 ? setI(i + 1) : onEnd()), CARD_MS)
    return () => clearTimeout(t)
  }, [i, cards.length, onEnd])
  const c = cards[i]
  return (
    <motion.div
      className="relative flex min-h-dvh flex-col p-3 pt-safe"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="relative z-20 flex gap-1.5 px-2 pt-2">
        {cards.map((_, k) => (
          <div key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
            <motion.div
              className="h-full bg-white"
              initial={{ width: k < i ? '100%' : '0%' }}
              animate={{ width: k < i ? '100%' : k === i ? '100%' : '0%' }}
              transition={{ duration: k === i ? CARD_MS / 1000 : 0, ease: 'linear' }}
            />
          </div>
        ))}
      </div>
      <button
        onClick={onEnd}
        className="absolute right-4 top-[max(28px,calc(env(safe-area-inset-top)+16px))] z-30 rounded-full bg-black/30 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur"
      >
        Sari
      </button>
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          className={`mt-3 flex flex-1 flex-col justify-between overflow-hidden rounded-[28px] p-7 ${c.bg}`}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          onClick={(e) => {
            const x = e.clientX / window.innerWidth
            if (x < 0.3 && i > 0) setI(i - 1)
            else if (i < cards.length - 1) setI(i + 1)
            else onEnd()
          }}
        >
          <p className="font-display text-[18px] uppercase tracking-[0.14em] opacity-80">Aftermovie-ul tău</p>
          <div>
            <motion.p
              className="font-display uppercase leading-[0.85]"
              style={{ fontSize: c.big.length > 3 ? 'clamp(80px, 26vw, 128px)' : 'clamp(140px, 48vw, 220px)' }}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 18 }}
            >
              {c.big}
            </motion.p>
            <motion.p
              className="mt-3 font-display text-[40px] uppercase leading-[1.05]"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.22 }}
            >
              {c.title}
            </motion.p>
            <motion.p className="mt-3 text-[16px] font-medium opacity-75" initial={{ opacity: 0 }} animate={{ opacity: 0.75 }} transition={{ delay: 0.35 }}>
              {c.sub}
            </motion.p>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

// ------------------------------------------------------------------ clipul

function Player({
  job,
  name,
  onRedo,
  onUpload,
  onMyData,
}: {
  job: Job
  name: string
  onRedo: () => void
  onUpload: () => void
  onMyData: () => void
}) {
  const toast = useToast()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [file, setFile] = useState<File | null>(null)
  const [blobUrl, setBlobUrl] = useState<string | null>(null)
  const [fetching, setFetching] = useState(true)
  const [tip, setTip] = useState(false)
  const [fallback, setFallback] = useState(false)
  const [redo, setRedo] = useState(false)
  const [review, setReview] = useState(false)
  const [out, setOut] = useState<string[]>([])
  const videoUrl = api.fileUrl(job.video_url)
  const posterUrl = api.fileUrl(job.poster_url)
  const filename = useMemo(() => `aftermovie-${name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}.mp4`, [name])

  // descărcăm fișierul imediat, ca atingerea pe „Distribuie” să nu-și piardă activarea
  useEffect(() => {
    if (!videoUrl) {
      setFetching(false)
      return
    }
    let alive = true
    let url: string | null = null
    fetch(videoUrl)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        if (!alive) return
        const f = new File([b], filename, { type: b.type && b.type !== 'application/octet-stream' ? b.type : 'video/mp4' })
        url = URL.createObjectURL(f)
        setFile(f)
        setBlobUrl(url)
      })
      .catch(() => {})
      .finally(() => alive && setFetching(false))
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [videoUrl, filename])

  // confetti verde și magenta
  useEffect(() => {
    let cancelled = false
    import('canvas-confetti').then(({ default: confetti }) => {
      if (cancelled) return
      const opts = { colors: ['#39FF14', '#FF1FD1', '#FFFFFF'], disableForReducedMotion: true, ticks: 220, scalar: 1.05 }
      confetti({ ...opts, particleCount: 90, spread: 75, origin: { x: 0.2, y: 0.75 }, angle: 60 })
      confetti({ ...opts, particleCount: 90, spread: 75, origin: { x: 0.8, y: 0.75 }, angle: 120 })
      setTimeout(() => !cancelled && confetti({ ...opts, particleCount: 60, spread: 120, origin: { y: 0.4 } }), 450)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const toggleSound = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (v.paused) void v.play()
  }

  const markShared = () => {
    const id = session.get()?.job_id
    if (id) api.shared(id).catch(() => {})
  }

  const doShare = async () => {
    localStorage.setItem('pp.shareTip', '1')
    setTip(false)
    try {
      if (file && canShareFile(file)) {
        await navigator.share({ files: [file], title: 'Aftermovie-ul meu', text: 'Montat automat de Peach, Please! din ce au filmat toți.' })
        markShared()
      } else if (navigator.share && videoUrl && !videoUrl.startsWith('blob:')) {
        await navigator.share({ url: videoUrl, title: 'Aftermovie-ul meu' })
        markShared()
      } else {
        setFallback(true)
      }
    } catch (e) {
      if ((e as DOMException)?.name !== 'AbortError') setFallback(true)
    }
  }

  const share = () => {
    if (fetching) {
      toast('Pregătim fișierul, încă o secundă…')
      return
    }
    if (!localStorage.getItem('pp.shareTip') && file && canShareFile(file)) {
      setTip(true)
      return
    }
    void doShare()
  }

  const save = async () => {
    if (isIOS && file && canShareFile(file)) {
      toast('Alege „Salvează videoclipul” din listă.')
      try {
        await navigator.share({ files: [file] })
      } catch (e) {
        if ((e as DOMException)?.name !== 'AbortError') setFallback(true)
      }
      return
    }
    const a = document.createElement('a')
    a.href = blobUrl || videoUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const redoWithExclusions = () => {
    const cur = session.get()
    session.patch({ job_id: undefined, excluded: Array.from(new Set([...(cur?.excluded || []), ...out])) })
    setReview(false)
    onRedo()
  }

  return (
    <motion.div className="relative min-h-dvh" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      {videoUrl ? (
        <video
          ref={videoRef}
          src={videoUrl}
          poster={posterUrl || undefined}
          playsInline
          muted
          autoPlay
          loop
          preload="auto"
          onClick={toggleSound}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : posterUrl ? (
        <img src={posterUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#173d10] to-black" />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-black via-black/70 to-transparent" />

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-safe">
        <div className="mt-2 font-display text-[15px] tracking-[0.06em]">
          PEACH, PLEASE! <span className="text-neon">· AFTERMOVIE</span>
        </div>
        <button
          onClick={onMyData}
          className="mt-2 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/30 backdrop-blur"
          aria-label="Datele mele"
        >
          <IconUser size={20} />
        </button>
      </div>

      {videoUrl && (
        <motion.button
          onClick={toggleSound}
          className="absolute left-1/2 top-[22%] z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-black/55 px-4 py-2.5 text-[14px] font-semibold backdrop-blur-md"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: muted ? 1 : 0, y: 0 }}
          transition={{ delay: muted ? 0.8 : 0 }}
          aria-label={muted ? 'Pornește sunetul' : 'Oprește sunetul'}
        >
          {muted ? <IconVolume size={18} /> : <IconMute size={18} />}
          {muted ? 'Atinge pentru sunet' : ''}
        </motion.button>
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-safe">
        <p className="font-display text-[34px] uppercase leading-none">Filmul tău, {name}</p>
        <p className="mt-2 text-[12.5px] text-white/65">Montaj realizat automat cu AI din imagini reale.</p>
        <div className="mt-4 flex gap-3">
          <Button className="flex-1" onClick={share} loading={false}>
            {fetching ? <Spinner size={20} /> : <IconShare size={22} />} Distribuie
          </Button>
          <Button variant="white" className="w-14 !px-0" onClick={save} aria-label="Salvează">
            <IconDownload size={24} />
          </Button>
        </div>
        <div className="mt-1 flex justify-center">
          <Button variant="ghost" onClick={() => setRedo(true)}>
            <IconRefresh size={18} /> Refă
          </Button>
        </div>
      </div>

      <Sheet open={tip} onClose={() => setTip(false)} title="Pune-l pe Story">
        <ol className="space-y-3 text-[15.5px] text-white/85">
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neon font-display text-black">1</span>
            Din listă alege <b className="text-white">Instagram</b>.
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neon font-display text-black">2</span>
            Apoi <b className="text-white">Story</b>. Clipul e deja vertical.
          </li>
        </ol>
        <Button className="mt-6 w-full" onClick={doShare}>
          <IconShare size={22} /> Distribuie
        </Button>
      </Sheet>

      <Sheet open={fallback} onClose={() => setFallback(false)} title="Salvează clipul">
        <p className="text-[15.5px] leading-relaxed text-white/85">
          Ține apăsat pe video și alege <b className="text-white">„Salvează videoclipul”</b>. Apoi îl pui pe Story din Instagram.
        </p>
        {(blobUrl || videoUrl) && (
          <a
            href={blobUrl || videoUrl}
            download={filename}
            className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-neon font-display text-[20px] uppercase text-black glow-neon"
          >
            <IconDownload size={22} /> Descarcă MP4
          </a>
        )}
      </Sheet>

      <Sheet open={redo} onClose={() => setRedo(false)} title="Refă filmul">
        <div className="space-y-2.5">
          <RedoRow
            icon={<IconX size={22} />}
            title="Scoate fețele care nu sunt ale tale"
            sub="Le alegi, apoi refacem fără ele"
            onClick={() => {
              setRedo(false)
              setReview(true)
            }}
          />
          <RedoRow icon={<IconUpload size={22} />} title="Urcă mai multe poze" sub="Și le punem în filmul nou" onClick={onUpload} />
          <RedoRow
            icon={<IconRefresh size={22} />}
            title="Fă-l din nou"
            sub="Cu tot ce s-a urcat între timp"
            onClick={() => {
              session.patch({ job_id: undefined })
              onRedo()
            }}
          />
        </div>
      </Sheet>

      <Sheet open={review} onClose={() => setReview(false)} title="Ești tu în toate?">
        <p className="text-[14px] text-white/70">Atinge fețele care nu sunt ale tale.</p>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {job.moments.map((m) => {
            const isOut = out.includes(m.face_id)
            return (
              <button
                key={m.face_id}
                onClick={() => setOut((o) => (isOut ? o.filter((x) => x !== m.face_id) : [...o, m.face_id]))}
                className="relative aspect-square overflow-hidden rounded-2xl"
                aria-pressed={isOut}
                aria-label={isOut ? 'Pune înapoi' : 'Nu sunt eu'}
              >
                <img src={api.fileUrl(m.thumb_url)} alt="" className={`h-full w-full object-cover transition ${isOut ? 'opacity-25' : ''}`} />
                {isOut && (
                  <span className="absolute inset-0 flex items-center justify-center text-danger">
                    <IconX size={34} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <Button className="mt-6 w-full" disabled={out.length === 0} onClick={redoWithExclusions}>
          {out.length ? `Refă fără ${out.length === 1 ? 'una' : out.length}` : 'Alege fețele'}
        </Button>
      </Sheet>
    </motion.div>
  )
}

function RedoRow({ icon, title, sub, onClick }: { icon: ReactNode; title: string; sub: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left hover:bg-white/[0.08]"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neon/10 text-neon">{icon}</span>
      <span>
        <span className="block text-[16px] font-semibold">{title}</span>
        <span className="block text-[13px] text-white/55">{sub}</span>
      </span>
    </button>
  )
}
