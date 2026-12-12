// Ecranul 7: Datele mele. Listă cinstită și un singur buton de ștergere, cu confirmare.
import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useToast } from '../components/chrome'
import { IconFilm, IconImage, IconScan, IconShield, IconTrash } from '../components/icons'
import { Button, Sheet } from '../components/ui'
import { api } from '../lib/api'
import { ApiError } from '../lib/errors'
import { plural } from '../lib/media'
import { session, useSession } from '../lib/session'
import { uploads } from '../lib/uploads'

export function MyData({ open, onClose, onDeleted }: { open: boolean; onClose: () => void; onDeleted: () => void }) {
  const s = useSession()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)

  const close = () => {
    setConfirm(false)
    onClose()
  }

  const wipe = async () => {
    setBusy(true)
    try {
      await api.deleteMe()
    } catch (e) {
      // 401: tokenul nu mai e valid, deci pe server nu mai e nimic legat de el
      if (!(e instanceof ApiError && e.status === 401)) {
        toast(e instanceof ApiError ? e.message : 'Nu am putut șterge acum. Încearcă din nou.', 'error')
        setBusy(false)
        return
      }
    }
    await Promise.all((session.get()?.previous_tokens || []).map((t) => api.deleteToken(t)))
    uploads.reset()
    session.clear()
    setBusy(false)
    setConfirm(false)
    onClose()
    toast('Gata. Nu mai avem nimic despre tine.', 'success', 5000)
    onDeleted()
  }

  const angles = s?.angles?.length || 0
  const rows = [
    s?.can_search && {
      icon: <IconScan size={22} />,
      text: angles >= 3 ? 'Selfie-ul tău (3 unghiuri)' : angles > 1 ? `Selfie-ul tău (${angles} unghiuri)` : 'Selfie-ul tău (din față)',
    },
    s?.can_search && { icon: <IconShield size={22} />, text: 'Amprenta feței: un șir de numere, nu o poză' },
    { icon: <IconImage size={22} />, text: `${plural(s?.uploads || 0, 'fișier urcat', 'fișiere urcate')} de tine` },
    s?.job_id && { icon: <IconFilm size={22} />, text: '1 aftermovie' },
  ].filter(Boolean) as { icon: ReactNode; text: string }[]

  return (
    <Sheet open={open} onClose={close} title={confirm ? 'Ștergem tot?' : 'Datele mele'} tone={confirm ? 'danger' : 'default'}>
      <AnimatePresence mode="wait" initial={false}>
        {!confirm ? (
          <motion.div key="list" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
            {s && (
              <p className="text-[14px] text-white/60">
                {s.name} · Fan #{String(s.fan_number).padStart(4, '0')}
              </p>
            )}
            <ul className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
              {rows.map((r) => (
                <li key={r.text} className="flex items-center gap-3.5 px-4 py-3.5 text-[15px]">
                  <span className="text-neon">{r.icon}</span>
                  {r.text}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13px] leading-relaxed text-white/50">
              Totul stă pe serverul evenimentului, în UE. Nu vindem și nu dăm nimic mai departe.
            </p>
            <Button variant="danger" className="mt-6 w-full" onClick={() => setConfirm(true)}>
              <IconTrash size={22} /> Șterge tot
            </Button>
          </motion.div>
        ) : (
          <motion.div key="confirm" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}>
            <p className="text-[15.5px] leading-relaxed text-white/85">
              Ștergem selfie-ul, amprenta, fișierele tale și filmul. <b className="text-white">Nu se poate anula.</b>
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-white/60">
              Pozele în care apari, urcate de alții, rămân la ei, dar nu te mai putem găsi în ele.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="secondary" size="md" onClick={() => setConfirm(false)} disabled={busy}>
                Renunț
              </Button>
              <Button size="md" className="!bg-danger !text-white !shadow-none" onClick={wipe} loading={busy}>
                Da, șterge tot
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  )
}
