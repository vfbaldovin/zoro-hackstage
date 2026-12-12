// Rama paginii: bara de sus, mesajele scurte (toast) și containerul de ecran.
import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { fromHost } from '../lib/session'
import { IconAlert, IconArrowLeft, IconCheck, IconMegaphone, IconUser, PeachMark } from './icons'

// ------------------------------------------------------------------ toast

type Tone = 'info' | 'success' | 'error' | 'push'
interface Toast {
  id: number
  text: string
  tone: Tone
}

const ToastCtx = createContext<(text: string, tone?: Tone, ms?: number) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([])
  const n = useRef(0)
  const show = useCallback((text: string, tone: Tone = 'info', ms = 3600) => {
    const id = ++n.current
    setList((l) => [...l.filter((t) => t.text !== text), { id, text, tone }].slice(-2))
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), ms)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 px-4 pt-safe" aria-live="polite">
        <AnimatePresence initial={false}>
          {list.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 500, damping: 36 }}
              className={`pointer-events-auto mt-2 flex w-full max-w-[440px] items-start gap-3 rounded-2xl border px-4 py-3 text-[15px] leading-snug shadow-2xl backdrop-blur-xl ${
                t.tone === 'error'
                  ? 'border-danger/40 bg-[#2a0d0d]/95 text-white'
                  : t.tone === 'push'
                    ? 'border-magenta/50 bg-[#2a0724]/95 text-white glow-magenta'
                    : t.tone === 'success'
                      ? 'border-neon/40 bg-[#0d1f0a]/95 text-white'
                      : 'border-white/10 bg-[#1a1a1a]/95 text-white'
              }`}
              role={t.tone === 'error' ? 'alert' : 'status'}
            >
              <span className="mt-[1px] shrink-0">
                {t.tone === 'error' ? (
                  <IconAlert size={20} className="text-danger" />
                ) : t.tone === 'push' ? (
                  <IconMegaphone size={20} className="text-magenta" />
                ) : (
                  <IconCheck size={20} className="text-neon" />
                )}
              </span>
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

// ------------------------------------------------------------------ bara de sus

export function TopBar({
  onMyData,
  onBack,
  dim,
  right,
}: {
  onMyData?: () => void
  onBack?: () => void
  dim?: boolean
  right?: ReactNode
}) {
  return (
    <header className={`relative z-20 flex h-14 items-center justify-between gap-3 px-5 ${dim ? 'opacity-90' : ''}`}>
      <div className="flex min-w-0 items-center gap-2">
        {onBack ? (
          <button
            onClick={onBack}
            className="-ml-2 flex h-10 items-center gap-1 rounded-full pl-1.5 pr-3 text-[14px] font-medium text-white/85 hover:bg-white/10"
          >
            <IconArrowLeft size={20} />
            Înapoi
          </button>
        ) : fromHost ? (
          <a
            href="../host/"
            className="-ml-2 flex h-10 items-center gap-1 rounded-full pl-1.5 pr-3 text-[14px] font-medium text-white/85 hover:bg-white/10"
          >
            <IconArrowLeft size={20} />
            Peach Please
          </a>
        ) : (
          <div className="flex items-center gap-2">
            <PeachMark size={26} />
            <div className="flex items-baseline gap-1.5 font-display text-[15px] tracking-[0.04em]">
              <span>PEACH, PLEASE!</span>
              <span className="text-neon">· AFTERMOVIE</span>
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-1">
        {right}
        {onMyData && (
          <button
            onClick={onMyData}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/90 hover:bg-white/10"
            aria-label="Datele mele"
          >
            <IconUser size={20} />
          </button>
        )}
      </div>
    </header>
  )
}

// ------------------------------------------------------------------ ecran

export function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.main
      className={`relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col ${className}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.main>
  )
}

/** Bara de jos cu butonul principal, lipită de marginea ecranului, peste un gradient. */
export function BottomBar({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`sticky bottom-0 z-20 mt-auto bg-gradient-to-t from-black via-black/95 to-black/0 px-5 pb-safe pt-6 ${className}`}>
      {children}
    </div>
  )
}

export function useStableCallback<T extends (...a: never[]) => unknown>(fn: T): T {
  const ref = useRef(fn)
  ref.current = fn
  return useMemo(() => ((...a: never[]) => ref.current(...a)) as T, [])
}
