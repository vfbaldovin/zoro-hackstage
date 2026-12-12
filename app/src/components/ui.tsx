// Componentele de bază: buton, inel de progres, bifă animată, foaie de jos, bandă cu text, comutator.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { IconX } from './icons'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'white'

const variants: Record<Variant, string> = {
  primary: 'bg-neon text-black glow-neon disabled:bg-[#1d3a16] disabled:text-black/45 disabled:shadow-none',
  secondary: 'border-2 border-neon text-neon bg-transparent disabled:border-line disabled:text-muted',
  white: 'bg-white text-black disabled:opacity-40',
  ghost: 'text-white/80 underline-offset-4 hover:text-white disabled:opacity-40',
  danger: 'border-2 border-danger text-danger bg-transparent disabled:opacity-40',
}

export function Button({
  variant = 'primary',
  loading,
  children,
  className = '',
  size = 'lg',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  loading?: boolean
  size?: 'lg' | 'md' | 'sm'
}) {
  const sizes = {
    lg: 'h-14 px-6 text-[20px] rounded-2xl',
    md: 'h-12 px-5 text-[17px] rounded-xl',
    sm: 'h-10 px-4 text-[15px] rounded-xl',
  }
  const isGhost = variant === 'ghost'
  return (
    <motion.button
      whileTap={rest.disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 600, damping: 30 }}
      className={[
        'relative inline-flex select-none items-center justify-center gap-2 transition-[background,color,box-shadow,border-color] duration-200',
        isGhost ? 'h-11 px-2 font-sans text-[15px] font-medium' : `font-display uppercase tracking-[0.02em] ${sizes[size]}`,
        variants[variant],
        className,
      ].join(' ')}
      aria-busy={loading || undefined}
      {...(rest as object)}
      disabled={rest.disabled || loading}
    >
      <span className={loading ? 'invisible flex items-center gap-2' : 'flex items-center gap-2'}>{children}</span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </span>
      )}
    </motion.button>
  )
}

export function Spinner({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`animate-spin ${className}`} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".2" strokeWidth="3" fill="none" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** Inel de progres. `value` între 0 și 1. */
export function ProgressRing({
  value,
  size = 44,
  stroke = 4,
  color = '#39FF14',
  track = 'rgba(255,255,255,.14)',
  children,
}: {
  value: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - v) }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  )
}

/** Bifă desenată din linie, ca la finalul Face ID. */
export function DrawnCheck({ size = 72, color = '#000', delay = 0 }: { size?: number; color?: string; delay?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" aria-hidden="true">
      <motion.path
        d="M14 27.5l8 8L38.5 18"
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, delay, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  )
}

/** Foaie de jos, cu fundal întunecat și tragere în jos ca să se închidă. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  tone = 'default',
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
  tone?: 'default' | 'danger'
}) {
  const id = useId()
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" role="presentation">
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? id : undefined}
            className={`relative w-full max-w-[480px] rounded-t-[28px] border-t bg-[#121212] px-6 pb-safe pt-3 shadow-2xl ${
              tone === 'danger' ? 'border-danger/40' : 'border-white/10'
            }`}
            initial={reduce ? { opacity: 0 } : { y: '100%' }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 40 }}
            drag={reduce ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) onClose()
            }}
          >
            <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/20" />
            <div className="mb-2 flex items-start justify-between gap-4">
              {title ? (
                <h2 id={id} className="font-display text-[26px] uppercase leading-[1.05] tracking-[0.01em]">
                  {title}
                </h2>
              ) : (
                <span />
              )}
              <button
                onClick={onClose}
                className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/10"
                aria-label="Închide"
              >
                <IconX size={20} />
              </button>
            </div>
            <div className="max-h-[72dvh] overflow-y-auto no-scrollbar pb-2">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

/** Banda verde care curge, ca în aplicația festivalului. */
export function Marquee({ items }: { items: string[] }) {
  const text = items.join('  ▼  ') + '  ▼  '
  return (
    <div className="relative overflow-hidden bg-neon py-[7px] text-black" aria-hidden="true">
      <div className="flex w-max animate-marquee whitespace-nowrap font-display text-[13px] tracking-[0.08em]">
        <span className="pr-0">{text.repeat(3)}</span>
        <span>{text.repeat(3)}</span>
      </div>
    </div>
  )
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: ReactNode
  description?: ReactNode
}) {
  const id = useId()
  return (
    <label htmlFor={id} className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-1">
      <span className="flex flex-col">
        <span className="text-[16px] font-medium text-white">{label}</span>
        {description && <span className="text-[13px] text-muted">{description}</span>}
      </span>
      <span className="relative shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          aria-checked={checked}
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          className={`block h-[31px] w-[51px] rounded-full transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-neon ${
            checked ? 'bg-neon' : 'bg-[#3a3a3a]'
          }`}
        />
        <motion.span
          className="absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-md"
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 700, damping: 35 }}
        />
      </span>
    </label>
  )
}

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
}) {
  const id = useId()
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3.5 py-1">
      <span className="relative mt-[1px] shrink-0">
        <input
          id={id}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span
          className={`flex h-[26px] w-[26px] items-center justify-center rounded-[8px] border-2 transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-neon ${
            checked ? 'border-neon bg-neon text-black' : 'border-white/35 bg-transparent'
          }`}
        >
          <AnimatePresence>
            {checked && (
              <motion.svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 700, damping: 30 }}
              >
                <path d="m5 12.5 4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            )}
          </AnimatePresence>
        </span>
      </span>
      <span className="text-[14px] leading-[1.45] text-white/85">{children}</span>
    </label>
  )
}

/** Cifră care urcă de la 0 (pentru „TE-AM GĂSIT ÎN 7 MOMENTE” și cardurile Wrapped). */
export function CountUp({ to, duration = 0.9 }: { to: number; duration?: number }) {
  return (
    <motion.span
      key={to}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: Math.min(0.4, duration), ease: [0.16, 1, 0.3, 1] }}
      className="tabular-nums"
    >
      {to}
    </motion.span>
  )
}
