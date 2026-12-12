// Ecranul 1: bun venit și acord. Butonul principal merge doar cu prenume, 18+ și bifa de acord.
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { BottomBar, Screen, TopBar, useToast } from '../components/chrome'
import { IconScan, IconSearch, IconShield, IconTrash } from '../components/icons'
import { Button, Checkbox, Marquee, Sheet, Switch } from '../components/ui'
import { api } from '../lib/api'
import { ApiError } from '../lib/errors'
import { chromeIntentUrl, inAppBrowser } from '../lib/device'
import { prefillName, session } from '../lib/session'

export interface Pending {
  name: string
  consent: boolean
}

export function Welcome({ onScan, onUploadOnly }: { onScan: (p: Pending) => void; onUploadOnly: () => void }) {
  const [name, setName] = useState(prefillName)
  const [adult, setAdult] = useState(false)
  const [consent, setConsent] = useState(false)
  const [details, setDetails] = useState(false)
  const [busy, setBusy] = useState(false)
  const [inApp, setInApp] = useState(inAppBrowser())
  const toast = useToast()
  const ready = name.trim().length > 0 && adult && consent

  const uploadOnly = async () => {
    setBusy(true)
    try {
      const r = await api.join({ name: name.trim() || 'Fan', age_band: '18+', consent: false })
      session.set({
        token: r.token,
        user_id: r.user_id,
        name: name.trim() || 'Fan',
        fan_number: r.fan_number,
        can_search: r.can_search,
        angles: [],
        uploads: 0,
        excluded: [],
        created: new Date().toISOString(),
      })
      onUploadOnly()
    } catch (e) {
      toast(e instanceof ApiError ? e.message : 'Ceva n-a mers. Încearcă din nou.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Marquee items={['FIND YOURSELF IN THE CROWD', 'YOUR AFTERMOVIE IN 60 SECONDS', 'FILMAT DE TOȚI, MONTAT PENTRU TINE']} />
      <TopBar />
      <div className="px-5">
        <Hero />
        <h1 className="mt-6 font-display text-[44px] uppercase leading-[1.05] tracking-[0.005em] text-balance">
          Filmul tău de la festival.{' '}
          <span className="text-neon text-glow">În 60 de secunde.</span>
        </h1>
        <ul className="mt-6 space-y-3.5">
          {[
            { icon: <IconScan size={22} />, text: 'Îți scanăm fața o dată, din 3 unghiuri.' },
            { icon: <IconSearch size={22} />, text: 'Te căutăm doar pe tine în pozele și clipurile urcate de toți.' },
            { icon: <IconTrash size={22} />, text: 'Ștergi tot cu un buton, oricând.' },
          ].map((r, i) => (
            <motion.li
              key={i}
              className="flex items-center gap-3.5 text-[15.5px] leading-snug text-white/90"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neon/10 text-neon">{r.icon}</span>
              {r.text}
            </motion.li>
          ))}
        </ul>

        <div className="mt-8 rounded-3xl border border-white/10 bg-surface/80 p-5">
          <label htmlFor="name" className="block text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">
            Cum să-ți scriem pe film?
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 40))}
            placeholder="Ana"
            autoComplete="given-name"
            autoCapitalize="words"
            enterKeyHint="done"
            className="mt-2 h-14 w-full rounded-2xl border border-white/10 bg-black px-4 text-[18px] font-semibold text-white placeholder:text-white/25 focus:border-neon focus:outline-none"
          />
          <div className="mt-4 border-t border-white/10 pt-3">
            <Switch checked={adult} onChange={setAdult} label="Am peste 18 ani" description="La demo căutăm doar adulți." />
          </div>
          {!adult && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-1 text-[13px] leading-relaxed text-muted"
            >
              Sub 18 ani? La festival, de la 16 ani te căutăm doar cu acordul tău și totul rămâne privat. La 14–15 ani pornim
              după ce aprobă un părinte de pe telefonul lui. Până atunci poți urca poze fără față.
            </motion.p>
          )}
          <div className="mt-3 border-t border-white/10 pt-4">
            <Checkbox checked={consent} onChange={setConsent}>
              Sunt de acord să-mi fie folosită fața doar ca să fiu găsit în materialele de la HACKSTAGE. Amprenta feței nu
              pleacă de pe serverul evenimentului și nu e folosită la altceva.{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  setDetails(true)
                }}
                className="font-semibold text-neon underline underline-offset-4"
              >
                Detalii
              </button>
            </Checkbox>
          </div>
        </div>
      </div>

      <BottomBar>
        <Button className="w-full" disabled={!ready} onClick={() => onScan({ name: name.trim(), consent })}>
          Hai să te găsim
        </Button>
        <div className="mt-1 flex justify-center">
          <Button variant="ghost" onClick={uploadOnly} loading={busy}>
            Doar urc poze, fără față
          </Button>
        </div>
      </BottomBar>

      <Sheet open={details} onClose={() => setDetails(false)} title="Ce facem cu fața ta">
        <div className="space-y-4 text-[15px] leading-relaxed text-white/85">
          <p>
            Facem câteva poze ale feței tale din unghiuri diferite, ca să te recunoaștem mai bine în pozele și clipurile de la
            eveniment. Pozele merg doar la serverul nostru de la eveniment, într-un centru de date din UE.
          </p>
          <ul className="space-y-3">
            {[
              'Din poze păstrăm o amprentă a feței: un șir de numere, nu o poză.',
              'Căutăm doar oamenii care și-au făcut selfie-ul. Fețele celorlalți sunt comparate pe loc și aruncate.',
              'Recunoașterea rulează pe serverul nostru, nu într-un serviciu extern.',
              'Clipul tău poartă eticheta „Montaj realizat automat cu AI din imagini reale”.',
              'Din „Datele mele” (iconița de om, sus) ștergi tot, oricând, cu un buton.',
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <IconShield size={20} className="mt-0.5 shrink-0 text-neon" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-muted">
            Verificăm doar că ești chiar tu în fața camerei. Nu e o verificare de securitate.
          </p>
        </div>
        <Button
          className="mt-6 w-full"
          onClick={() => {
            setConsent(true)
            setDetails(false)
          }}
        >
          Am înțeles, sunt de acord
        </Button>
      </Sheet>

      <Sheet open={!!inApp} onClose={() => setInApp(null)} title="Deschide în browser">
        <p className="text-[15px] leading-relaxed text-white/85">
          {inApp} nu ne lasă să pornim camera aici. Atinge <b className="text-white">⋯</b> sus și alege{' '}
          <b className="text-white">„Deschide în browser”</b>.
        </p>
        {chromeIntentUrl() && (
          <a
            href={chromeIntentUrl()!}
            className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-neon font-display text-[20px] uppercase text-black glow-neon"
          >
            Deschide în Chrome
          </a>
        )}
        <Button variant="ghost" className="mt-2 w-full" onClick={() => setInApp(null)}>
          Continui aici, cu o poză din galerie
        </Button>
      </Sheet>
    </Screen>
  )
}

/** Trei „clipuri” verticale care plutesc: aftermovie, scanare, momente găsite. Fără imagini, doar forme. */
function Hero() {
  const reduce = useReducedMotion()
  const float = (d: number) =>
    reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 5 + d, repeat: Infinity, ease: 'easeInOut' as const } }
  return (
    <div className="relative mt-3 h-[218px] select-none" aria-hidden="true">
      <div className="absolute inset-x-6 top-6 h-40 rounded-full bg-neon/25 blur-[60px]" />
      <div className="absolute right-4 top-10 h-32 w-32 rounded-full bg-magenta/30 blur-[50px]" />
      <motion.div
        {...float(0.6)}
        className="absolute left-[4%] top-8 h-[176px] w-[104px] -rotate-[9deg] overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-[#ff1fd1] via-[#5b0a4b] to-black shadow-2xl"
      >
        <div className="absolute inset-x-3 bottom-3 space-y-1.5">
          <div className="h-1.5 w-14 rounded bg-white/70" />
          <div className="h-1.5 w-9 rounded bg-white/40" />
        </div>
        <div className="absolute left-3 top-3 flex items-center gap-1 text-[9px] font-bold tracking-wider text-white/90">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          REC
        </div>
      </motion.div>
      <motion.div
        {...float(0)}
        className="absolute left-1/2 top-0 z-10 h-[206px] w-[122px] -translate-x-1/2 overflow-hidden rounded-[22px] border border-neon/40 bg-gradient-to-b from-[#173d10] via-[#0b1d08] to-black glow-neon"
      >
        <svg viewBox="0 0 122 206" className="absolute inset-0">
          {Array.from({ length: 40 }).map((_, i) => {
            const a = (i / 40) * Math.PI * 2
            const lit = i < 26
            return (
              <line
                key={i}
                x1={61 + Math.sin(a) * 38}
                y1={86 - Math.cos(a) * 38}
                x2={61 + Math.sin(a) * 45}
                y2={86 - Math.cos(a) * 45}
                stroke={lit ? '#39FF14' : 'rgba(255,255,255,.25)'}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            )
          })}
          <circle cx="61" cy="86" r="31" fill="rgba(0,0,0,.6)" />
          <circle cx="61" cy="79" r="10" fill="rgba(255,255,255,.35)" />
          <path d="M43 108c3-11 10-16 18-16s15 5 18 16" fill="rgba(255,255,255,.35)" />
        </svg>
        <div className="absolute inset-x-0 bottom-4 text-center font-display text-[13px] tracking-wider text-neon">TE-AM GĂSIT</div>
      </motion.div>
      <motion.div
        {...float(1.2)}
        className="absolute right-[4%] top-9 h-[176px] w-[104px] rotate-[8deg] overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-[#ff8a65] via-[#4a1f14] to-black shadow-2xl"
      >
        <div className="absolute left-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-[9px] font-bold text-white">14:30</div>
        <div className="absolute inset-x-3 bottom-3 font-display text-[12px] leading-tight text-white">
          FAN
          <br />
          #0042
        </div>
      </motion.div>
    </div>
  )
}
