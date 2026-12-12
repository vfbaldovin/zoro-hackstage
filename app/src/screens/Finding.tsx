// Ecranele 4–5: căutarea („Te-am găsit în N momente”, „Ești tu?”) și montajul cu progres real.
// Cere aftermovie-ul, întreabă serverul la 2 s, arată miniaturile încă din `working`.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BottomBar, Screen, TopBar, useToast } from '../components/chrome'
import { IconSearch, IconUpload, IconX } from '../components/icons'
import { Button, CountUp, ProgressRing, Sheet } from '../components/ui'
import { api } from '../lib/api'
import { ApiError } from '../lib/errors'
import { keepAwake } from '../lib/device'
import { formatTime, plural } from '../lib/media'
import { session, useSession } from '../lib/session'
import type { Job, Moment } from '../lib/types'

const MONTAGE_LINES = ['Alegem cele mai bune secunde…', 'Tăiem pe ritmul piesei…', 'Punem numele tău pe final…', 'Dăm culoare…']

export function Finding({
  onDone,
  onUpload,
  onMyData,
}: {
  onDone: (job: Job) => void
  onUpload: () => void
  onMyData: () => void
}) {
  const s = useSession()
  const toast = useToast()
  const [job, setJob] = useState<Job | null>(null)
  const [poolSize, setPoolSize] = useState<number | null>(null)
  const [fatal, setFatal] = useState<string | null>(null)
  const [restartKey, setRestartKey] = useState(0)
  const [picked, setPicked] = useState<Moment | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [montageSince, setMontageSince] = useState<number | null>(null)
  const [lineIdx, setLineIdx] = useState(0)
  const [retrying, setRetrying] = useState(false)
  const retries = useRef(0)
  const latched = useRef(false)
  const excluded = new Set(s?.excluded || [])

  useEffect(() => keepAwake(), [])

  useEffect(() => {
    api.stats().then((st) => setPoolSize(st.media)).catch(() => {})
  }, [])

  // creăm jobul (sau îl reluăm din sesiune) și îl urmărim la 2 s
  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout>
    setFatal(null)
    const run = async () => {
      try {
        let id = session.get()?.job_id
        if (!id) {
          const r = await api.createClip({ song: 'auto', vertical: true, exclude_faces: session.get()?.excluded || [] })
          id = r.job_id
          session.patch({ job_id: id })
        }
        const poll = async () => {
          if (!alive) return
          try {
            const j = await api.clip(id!)
            if (!alive) return
            // Abia înscris: serverul încă te caută prin ce s-a urcat deja (rescan în fundal).
            // Un „no_match” acum e prea devreme, așa că mai întrebăm de câteva ori.
            if (j.status === 'no_match') {
              const age = Date.now() - new Date(session.get()?.created || 0).getTime()
              if (age < 4 * 60_000 && retries.current < 8) {
                retries.current += 1
                setRetrying(true)
                setJob({ ...j, status: 'working', moments: [], progress: 0 })
                timer = setTimeout(() => {
                  session.patch({ job_id: undefined })
                  if (alive) setRestartKey((k) => k + 1)
                }, 10000)
                return
              }
              setRetrying(false)
            }
            setJob(j)
            if (j.status === 'done') {
              timer = setTimeout(() => alive && onDone(j), 700)
              return
            }
            if (j.status === 'no_match' || j.status === 'error') return
          } catch (e) {
            if (e instanceof ApiError && e.status === 404) {
              session.patch({ job_id: undefined })
              if (alive) setRestartKey((k) => k + 1)
              return
            }
          }
          timer = setTimeout(poll, 2000)
        }
        await poll()
      } catch (e) {
        if (alive) setFatal(e instanceof ApiError ? e.message : 'Ceva n-a mers. Încearcă din nou.')
      }
    }
    void run()
    return () => {
      alive = false
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey])

  const moments = (job?.moments || []).filter((m) => !excluded.has(m.face_id))
  const status = job?.status
  // odată intrați în montaj nu ne mai întoarcem la grilă, chiar dacă progresul sare
  if (status === 'working' && (job?.progress ?? 0) >= 0.1 && moments.length > 0) latched.current = true
  const montage = status === 'working' && latched.current && moments.length > 0
  const finding = !montage && (status === 'queued' || status === 'working' || !job)

  useEffect(() => {
    if (montage && !montageSince) setMontageSince(Date.now())
    if (!montage) return
    const t = setInterval(() => setLineIdx((i) => (i + 1) % MONTAGE_LINES.length), 3000)
    return () => clearInterval(t)
  }, [montage, montageSince])

  const restart = (extraExcluded?: string[]) => {
    const cur = session.get()
    session.patch({
      job_id: undefined,
      excluded: Array.from(new Set([...(cur?.excluded || []), ...(extraExcluded || [])])),
    })
    setJob(null)
    setMontageSince(null)
    latched.current = false
    retries.current = 0
    setRetrying(false)
    setRestartKey((k) => k + 1)
  }

  // „Nu sunt eu”: fața iese din clip; refacem cu `exclude_faces` după ce omul termină de ales
  const pendingExclude = useRef<string[]>([])
  const excludeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const notMe = (m: Moment) => {
    setPicked(null)
    const cur = session.get()
    session.patch({ excluded: Array.from(new Set([...(cur?.excluded || []), m.face_id])) })
    pendingExclude.current.push(m.face_id)
    clearTimeout(excludeTimer.current)
    excludeTimer.current = setTimeout(() => {
      pendingExclude.current = []
      toast('Refacem filmul fără fețele scoase.', 'success')
      restart()
    }, reviewOpen ? 60_000 : 1800)
  }

  const closeReview = () => {
    setReviewOpen(false)
    if (pendingExclude.current.length) {
      clearTimeout(excludeTimer.current)
      pendingExclude.current = []
      toast('Refacem filmul fără fețele scoase.', 'success')
      restart()
    }
  }

  if (fatal || status === 'error') {
    return (
      <Screen>
        <TopBar onMyData={onMyData} />
        <Centered
          title="Ceva s-a blocat la montaj"
          text={fatal || 'Încercăm din nou? Momentele găsite rămân.'}
          icon={<IconX size={40} />}
        />
        <BottomBar>
          <Button className="w-full" onClick={() => restart()}>
            Încearcă din nou
          </Button>
        </BottomBar>
      </Screen>
    )
  }

  if (status === 'no_match') {
    return (
      <Screen>
        <TopBar onMyData={onMyData} />
        <Centered
          title="Încă nu apari în ce s-a urcat până acum"
          text="Fă-ți o poză în colțul foto sau urcă clipurile tale. Cu cât urcă mai mulți, cu atât te găsim mai ușor."
          icon={<IconSearch size={40} />}
        />
        <BottomBar>
          <Button className="w-full" onClick={onUpload}>
            <IconUpload size={22} /> Urcă poze
          </Button>
          <Button variant="secondary" className="mt-3 w-full" onClick={() => restart()}>
            Caută din nou
          </Button>
        </BottomBar>
      </Screen>
    )
  }

  const slow = montageSince && Date.now() - montageSince > 20000

  return (
    <Screen className="overflow-hidden">
      {/* fundalul montajului: momentele care trec lent (Ken Burns) */}
      <AnimatePresence>
        {montage && (
          <motion.div className="pointer-events-none fixed inset-0 z-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnimatePresence mode="sync">
              <motion.img
                key={moments[lineIdx % moments.length]?.face_id}
                src={api.fileUrl(moments[lineIdx % moments.length]?.thumb_url)}
                alt=""
                className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-45 blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.45 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2 }}
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-1 flex-col">
        <TopBar onMyData={onMyData} />

        {montage ? (
          <div className="flex flex-1 flex-col items-center px-6 pt-8 text-center">
            <ProgressRing value={job?.progress ?? 0} size={208} stroke={10}>
              <div className="flex flex-col items-center">
                <span className="font-display text-[56px] leading-none tabular-nums">{Math.round((job?.progress ?? 0) * 100)}</span>
                <span className="mt-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/60">procente</span>
              </div>
            </ProgressRing>
            <AnimatePresence mode="wait">
              <motion.p
                key={lineIdx}
                className="mt-8 font-display text-[28px] uppercase leading-tight"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                {MONTAGE_LINES[lineIdx]}
              </motion.p>
            </AnimatePresence>
            <p className="mt-3 text-[15px] text-white/70">
              {plural(moments.length, 'moment', 'momente')} cu tine, pe ritmul piesei.
            </p>
            {slow && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 max-w-[32ch] text-[13.5px] text-white/55">
                Durează mai mult decât de obicei. Poți închide, filmul te așteaptă aici.
              </motion.p>
            )}
            <div className="mt-auto w-full pb-safe pt-6">
              <Button variant="ghost" className="w-full" onClick={() => setReviewOpen(true)}>
                Ești tu în toate? Verifică fețele
              </Button>
            </div>
          </div>
        ) : (
          <div className="px-5 pt-3">
            <AnimatePresence mode="wait">
              {moments.length === 0 ? (
                <motion.div key="searching" exit={{ opacity: 0 }}>
                  <p className="font-display text-[15px] tracking-[0.12em] text-neon">TE CĂUTĂM</p>
                  <h1 className="mt-2 font-display text-[38px] uppercase leading-[1.05]">
                    Căutăm prin {poolSize ? plural(poolSize, 'fișier', 'poze și clipuri') : 'pozele și clipurile'}…
                  </h1>
                  {retrying && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-[14.5px] leading-relaxed text-white/70">
                      Abia te-ai înscris, așa că te căutăm acum prin tot ce s-a urcat până la tine. Durează puțin.
                    </motion.p>
                  )}
                </motion.div>
              ) : (
                <motion.div key="found" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="font-display text-[15px] tracking-[0.12em] text-neon">TE-AM GĂSIT</p>
                  <h1 className="mt-2 font-display text-[42px] uppercase leading-[1.05]">
                    Te-am găsit în <span className="text-neon text-glow"><CountUp to={moments.length} /></span>{' '}
                    {moments.length === 1 ? 'moment' : 'momente'}
                  </h1>
                </motion.div>
              )}
            </AnimatePresence>

            {(job?.pending_media ?? 0) > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1.5 text-[13px] text-white/80"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon" />
                Mai indexăm {plural(job!.pending_media, 'fișier urcat', 'fișiere urcate')} de tine. Le punem și pe ele.
              </motion.p>
            )}

            <div className="mt-5 grid grid-cols-3 gap-2.5 pb-28">
              {finding && moments.length === 0
                ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[3/4] rounded-2xl skeleton" style={{ animationDelay: `${i * 0.12}s` }} />)
                : moments.map((m, i) => <MomentCard key={m.face_id} m={m} i={i} onPick={() => setPicked(m)} />)}
              {finding &&
                moments.length > 0 &&
                Array.from({ length: Math.max(0, 3 - (moments.length % 3 || 3)) }).map((_, i) => (
                  <div key={`s${i}`} className="aspect-[3/4] rounded-2xl skeleton" />
                ))}
            </div>
            {moments.length > 0 && (
              <p className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[480px] bg-gradient-to-t from-black via-black/90 to-transparent px-5 pb-safe pt-10 text-center text-[13px] text-white/55">
                Atinge o poză dacă nu ești tu în ea.
              </p>
            )}
          </div>
        )}
      </div>

      <Sheet open={!!picked} onClose={() => setPicked(null)} title="Ești tu?">
        {picked && (
          <div>
            <img src={api.fileUrl(picked.thumb_url)} alt="" className="mx-auto aspect-[3/4] w-48 rounded-2xl object-cover" />
            <p className="mt-4 text-center text-[14px] text-white/70">{caption(picked)}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="danger" size="md" onClick={() => notMe(picked)}>
                Nu sunt eu
              </Button>
              <Button size="md" onClick={() => setPicked(null)}>
                Da, eu
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={reviewOpen} onClose={closeReview} title="Ești tu în toate?">
        <p className="text-[14px] text-white/70">Atinge fețele care nu sunt ale tale. Le scoatem și refacem filmul.</p>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {(job?.moments || []).map((m) => {
            const out = excluded.has(m.face_id)
            return (
              <button
                key={m.face_id}
                onClick={() => (out ? undefined : notMe(m))}
                className={`relative aspect-square overflow-hidden rounded-2xl ${out ? 'opacity-30' : ''}`}
                aria-label={out ? 'Scoasă' : 'Nu sunt eu'}
              >
                <img src={api.fileUrl(m.thumb_url)} alt="" className="h-full w-full object-cover" />
                {out && (
                  <span className="absolute inset-0 flex items-center justify-center text-danger">
                    <IconX size={32} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <Button className="mt-6 w-full" onClick={closeReview}>
          Gata
        </Button>
      </Sheet>
    </Screen>
  )
}

function caption(m: Moment): string {
  const parts = [formatTime(m.taken_at), m.stage || m.slot, m.source === 'cheers_cam' ? 'Cheers Cam' : m.by_me ? 'filmat de tine' : 'filmat de altcineva']
  return parts.filter(Boolean).join(' · ')
}

function MomentCard({ m, i, onPick }: { m: Moment; i: number; onPick: () => void }) {
  return (
    <motion.button
      onClick={onPick}
      className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface text-left [perspective:800px]"
      initial={{ rotateY: 90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22, delay: Math.min(i, 3) * 0.05 }}
      whileTap={{ scale: 0.96 }}
      layout
    >
      <img src={api.fileUrl(m.thumb_url)} alt="" className="h-full w-full object-cover" loading="lazy" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 pt-8">
        <p className="font-display text-[15px] leading-none">{formatTime(m.taken_at) || '—'}</p>
        <p className="mt-1 line-clamp-1 text-[10.5px] leading-tight text-white/75">{m.stage || m.slot || 'HACKSTAGE'}</p>
        <p className={`mt-0.5 text-[10px] font-semibold ${m.by_me ? 'text-white/55' : 'text-neon'}`}>
          {m.source === 'cheers_cam' ? 'Cheers Cam' : m.by_me ? 'filmat de tine' : 'filmat de altcineva'}
        </p>
      </div>
    </motion.button>
  )
}

function Centered({ title, text, icon }: { title: string; text: string; icon: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center px-7 pt-14 text-center">
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-white/[0.06] text-white/70"
      >
        {icon}
      </motion.div>
      <h1 className="mt-8 font-display text-[34px] uppercase leading-[1]">{title}</h1>
      <p className="mt-4 max-w-[34ch] text-[15.5px] leading-relaxed text-white/70">{text}</p>
    </div>
  )
}
