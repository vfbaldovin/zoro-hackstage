// Ecranul 3: urcă în fondul comun. Grilă cu miniaturi și progres, total sus, ecranul ținut aprins.
import { AnimatePresence, motion } from 'motion/react'
import { useRef } from 'react'
import { BottomBar, Screen, TopBar } from '../components/chrome'
import { IconAlert, IconCheck, IconFilm, IconImage, IconRefresh, IconUpload, IconX } from '../components/icons'
import { Button, ProgressRing, Spinner } from '../components/ui'
import { ACCEPT, formatBytes } from '../lib/media'
import { useSession } from '../lib/session'
import { totals, uploads, useUploads, type UploadItem } from '../lib/uploads'

export function Upload({
  onMake,
  onMyData,
  onScanMe,
}: {
  onMake: () => void
  onMyData: () => void
  onScanMe: () => void
}) {
  const s = useSession()
  const { items, slow } = useUploads()
  const t = totals(items)
  const input = useRef<HTMLInputElement>(null)
  const canSearch = !!s?.can_search
  const pick = () => input.current?.click()

  return (
    <Screen>
      <TopBar onMyData={onMyData} />
      <div className="px-5 pt-2">
        <p className="font-display text-[15px] tracking-[0.12em] text-neon">
          {canSearch ? 'PASUL 2 DIN 2 · FONDUL COMUN' : 'FONDUL COMUN'}
        </p>
        <h1 className="mt-2 font-display text-[42px] uppercase leading-[1.05]">
          Ai poze de azi? <span className="text-neon">Urcă-le.</span>
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-white/75">
          Te ajută pe tine și pe alții: în fiecare poză pot fi zeci de oameni care se caută.
        </p>

        <motion.button
          onClick={pick}
          whileTap={{ scale: 0.98 }}
          className="group mt-6 flex w-full items-center gap-4 rounded-3xl border-2 border-dashed border-neon/50 bg-neon/[0.06] px-5 py-5 text-left transition-colors hover:border-neon hover:bg-neon/[0.1]"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-neon text-black glow-neon">
            <IconUpload size={28} />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-[22px] uppercase leading-none tracking-[0.02em]">Alege din galerie</span>
            <span className="mt-1.5 text-[13.5px] text-white/60">Poze și clipuri, mai multe deodată · clipuri până la 60 s</span>
          </span>
        </motion.button>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) uploads.add(e.target.files)
            e.target.value = ''
          }}
        />

        <AnimatePresence>
          {t.count + t.failed > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 rounded-2xl border border-white/10 bg-surface/70 p-4"
            >
              <div className="flex items-center justify-between text-[14px]">
                <span className="font-semibold">
                  {t.done} din {t.count} urcate
                  <span className="font-normal text-white/50"> · {formatBytes(t.bytes)}</span>
                </span>
                {t.active ? (
                  <span className="flex items-center gap-1.5 text-neon">
                    <Spinner size={14} /> urcăm
                  </span>
                ) : t.count > 0 && t.done === t.count ? (
                  <span className="flex items-center gap-1 text-neon">
                    <IconCheck size={16} /> gata
                  </span>
                ) : null}
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-neon"
                  initial={false}
                  animate={{ width: `${t.bytes ? Math.round((t.sent / t.bytes) * 100) : 0}%` }}
                  transition={{ type: 'spring', stiffness: 60, damping: 18 }}
                />
              </div>
              {t.active && (
                <p className="mt-3 text-[13px] text-white/60">
                  {slow ? 'Conexiunea e lentă. Reîncercăm automat dacă se oprește.' : 'Ține ecranul aprins până termină.'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-4 grid grid-cols-3 gap-2.5 pb-6">
          <AnimatePresence initial={false}>
            {items.map((it) => (
              <Tile key={it.id} it={it} />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <BottomBar>
        {canSearch ? (
          <>
            <Button className="w-full" onClick={onMake}>
              Fă-mi aftermovie-ul
            </Button>
            {t.count === 0 && (
              <div className="mt-1 flex justify-center">
                <Button variant="ghost" onClick={onMake}>
                  Sar peste, caut doar în ce au urcat alții
                </Button>
              </div>
            )}
            {t.active && (
              <p className="mt-2 text-center text-[12.5px] text-white/50">Merge și cât urcăm: le punem și pe ele când ajung.</p>
            )}
          </>
        ) : (
          <>
            <Button className="w-full" variant={t.count ? 'secondary' : 'primary'} onClick={onScanMe}>
              Vreau și eu aftermovie
            </Button>
            <p className="mt-2 text-center text-[12.5px] text-white/50">
              Îți faci selfie-ul și te căutăm în tot ce s-a urcat. Fără selfie, nu te căutăm.
            </p>
          </>
        )}
      </BottomBar>
    </Screen>
  )
}

function Tile({ it }: { it: UploadItem }) {
  const p = it.total ? it.loaded / it.total : 0
  const busy = it.state === 'uploading' || it.state === 'waiting' || it.state === 'preparing'
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className="relative aspect-square overflow-hidden rounded-2xl bg-surface"
    >
      {it.thumb ? (
        <img src={it.thumb} alt="" className={`h-full w-full object-cover transition ${busy ? 'opacity-55' : ''}`} />
      ) : (
        <div className={`flex h-full w-full items-center justify-center text-white/35 ${it.state === 'preparing' ? 'skeleton' : ''}`}>
          {it.kind === 'video' ? <IconFilm size={28} /> : <IconImage size={28} />}
        </div>
      )}
      {it.kind === 'video' && it.state !== 'error' && (
        <span className="absolute left-1.5 top-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">Clip</span>
      )}
      {busy && (
        <div className="absolute inset-0 flex items-center justify-center">
          <ProgressRing value={it.state === 'uploading' ? p : 0} size={42} stroke={4}>
            {it.state !== 'uploading' && <Spinner size={14} className="text-white/70" />}
          </ProgressRing>
        </div>
      )}
      {(it.state === 'sent' || it.state === 'indexed') && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className="absolute bottom-1.5 right-1.5 flex h-6 min-w-6 items-center justify-center gap-1 rounded-full bg-neon px-1.5 text-[11px] font-bold text-black"
        >
          <IconCheck size={14} />
          {it.state === 'indexed' && typeof it.faces === 'number' && it.faces > 0 && <span>{it.faces}</span>}
        </motion.div>
      )}
      {it.state === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/80 p-2 text-center">
          <IconAlert size={18} className="text-danger" />
          <span className="line-clamp-3 text-[10.5px] leading-tight text-white/85">{it.message}</span>
          <div className="mt-0.5 flex gap-1.5">
            {it.message && !/60 de secunde|500 MB|Formatul/.test(it.message) && (
              <button
                onClick={() => uploads.retry(it.id)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15"
                aria-label="Reîncearcă"
              >
                <IconRefresh size={14} />
              </button>
            )}
            <button
              onClick={() => uploads.remove(it.id)}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15"
              aria-label="Scoate"
            >
              <IconX size={14} />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  )
}
