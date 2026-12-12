// Ce poate telefonul: cameră, distribuire, browser din aplicație, ecran aprins, vibrații.

const ua = navigator.userAgent

export const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isAndroid = /Android/i.test(ua)

/** WebView-ul aplicației Peach Please (react-native-webview): acolo nu arătăm „Deschide în browser”. */
export const inHostWebView = !!(window as unknown as { ReactNativeWebView?: unknown }).ReactNativeWebView

export type InApp = 'Instagram' | 'Facebook' | 'TikTok' | null
export function inAppBrowser(): InApp {
  if (inHostWebView) return null
  if (/Instagram/i.test(ua)) return 'Instagram'
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook'
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return 'TikTok'
  return null
}

/** Pe Android putem încerca să deschidem pagina direct în Chrome. */
export function chromeIntentUrl(): string | null {
  if (!isAndroid) return null
  const u = new URL(location.href)
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;end`
}

export const hasCamera = (): boolean => window.isSecureContext && !!navigator.mediaDevices?.getUserMedia

export function canShareFile(file: File): boolean {
  try {
    return !!navigator.canShare && navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

// ------------------------------------------------------------------ ecran aprins

let lock: WakeLockSentinel | null = null
let holders = 0

async function request() {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return
  try {
    lock = await navigator.wakeLock.request('screen')
    lock.addEventListener('release', () => (lock = null))
  } catch {
    /* refuzat (baterie slabă, iframe fără permisiune): nu e critic */
  }
}

document.addEventListener('visibilitychange', () => {
  if (holders > 0 && document.visibilityState === 'visible' && !lock) void request()
})

/** Ține ecranul aprins cât timp cineva are nevoie (selfie, urcare, montaj). Întoarce eliberarea. */
export function keepAwake(): () => void {
  holders += 1
  if (holders === 1) void request()
  let released = false
  return () => {
    if (released) return
    released = true
    holders = Math.max(0, holders - 1)
    if (holders === 0 && lock) {
      void lock.release()
      lock = null
    }
  }
}

// ------------------------------------------------------------------ feedback: tic și vibrație

let ctx: AudioContext | null = null

/** Pornim sunetul dintr-o atingere (cerință iOS). */
export function unlockAudio() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!ctx && AC) ctx = new AC()
    void ctx?.resume()
  } catch {
    ctx = null
  }
}

export function tick(freq = 1320, dur = 0.05, gain = 0.06) {
  if (!ctx || ctx.state !== 'running') return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  g.gain.setValueAtTime(gain, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
  o.connect(g).connect(ctx.destination)
  o.start()
  o.stop(ctx.currentTime + dur + 0.02)
}

export function success() {
  tick(880, 0.08, 0.05)
  setTimeout(() => tick(1320, 0.12, 0.06), 90)
  haptic([12, 40, 18])
}

export function haptic(pattern: number | number[] = 10) {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* iOS Safari nu are vibrate */
  }
}
