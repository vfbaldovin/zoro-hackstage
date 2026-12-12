// Fluxul modulului fanului: bun venit → selfie → urcare → căutare și montaj → dezvăluire.
// Fără rute pe cale (pagina e servită static la /app): starea ecranului stă aici și în sesiune.
import { AnimatePresence } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useToast } from './components/chrome'
import { api, onUnauthorized } from './lib/api'
import { prefillName, params, session, takeTokenFromUrl } from './lib/session'
import type { Job } from './lib/types'
import { uploads } from './lib/uploads'
import { Finding } from './screens/Finding'
import { MyData } from './screens/MyData'
import { Reveal } from './screens/Reveal'
import { Selfie } from './screens/Selfie'
import { Upload } from './screens/Upload'
import { Welcome, type Pending } from './screens/Welcome'

type Name = 'welcome' | 'selfie' | 'upload' | 'finding' | 'reveal'

function adoptToken(token: string, extra: { name?: string | null; can_search?: string | null }) {
  const cur = session.get()
  if (cur?.token === token) return
  session.set({
    token,
    user_id: '',
    name: (extra.name || prefillName || cur?.name || 'Fan').slice(0, 40),
    fan_number: 0,
    can_search: extra.can_search === '1' || extra.can_search === 'true',
    angles: [],
    uploads: 0,
    excluded: [],
    created: new Date().toISOString(),
  })
}

// tokenul dat de gazdă în link (#token=…&name=…&can_search=1), apoi șters din bară
const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''))
const urlToken = takeTokenFromUrl()
if (urlToken) adoptToken(urlToken, { name: hashParams.get('name') || params.get('name'), can_search: hashParams.get('can_search') || params.get('can_search') })

function initial(): Name {
  const s = session.get()
  if (!s) return 'welcome'
  if (s.can_search && s.job_id) return 'finding'
  return 'upload'
}

export function App() {
  const [screen, setScreen] = useState<Name>(initial)
  const [pending, setPending] = useState<Pending>({ name: prefillName, consent: false })
  const [job, setJob] = useState<Job | null>(null)
  const [myData, setMyData] = useState(false)
  const toast = useToast()
  const lastPush = useRef(sessionStorage.getItem('pp.push') || '')

  const go = (n: Name) => {
    setScreen(n)
    window.scrollTo({ top: 0 })
  }

  // token expirat sau șters pe server: o luăm de la capăt, fără ton de eroare
  useEffect(() => {
    const fn = () => {
      if (!session.get()) return
      uploads.reset()
      session.clear()
      toast('Sesiunea a expirat. Pornim de la capăt.', 'info', 4500)
      setMyData(false)
      go('welcome')
    }
    onUnauthorized.add(fn)
    return () => {
      onUnauthorized.delete(fn)
    }
  }, [toast])

  // puntea cu aplicația gazdă (iframe sau WebView): { type: "context", token, name, can_search }
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin && e.origin !== 'null' && e.origin !== location.origin) return
      let data = e.data
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data)
        } catch {
          return
        }
      }
      if (data?.type === 'context' && typeof data.token === 'string') {
        adoptToken(data.token, { name: data.name, can_search: data.can_search ? '1' : '0' })
        go(initial())
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])

  // „Filmează acum!” din tabloul casei de discuri: apare la următoarea întrebare a lui /api/live
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tickLive = async () => {
      if (document.visibilityState === 'visible') {
        try {
          const l = await api.live()
          const p = l.push
          if (p?.t && p.text && p.t !== lastPush.current) {
            const fresh = Date.now() - new Date(p.t).getTime() < 5 * 60 * 1000
            lastPush.current = p.t
            sessionStorage.setItem('pp.push', p.t)
            if (fresh) toast(p.text, 'push', 7000)
          }
        } catch {
          /* public și opțional */
        }
      }
      timer = setTimeout(tickLive, 8000)
    }
    timer = setTimeout(tickLive, 2500)
    return () => clearTimeout(timer)
  }, [toast])

  const openMyData = () => setMyData(true)

  return (
    <>
      <AnimatePresence mode="wait">
        {screen === 'welcome' && (
          <Welcome
            key="welcome"
            onScan={(p) => {
              setPending(p)
              go('selfie')
            }}
            onUploadOnly={() => go('upload')}
          />
        )}
        {screen === 'selfie' && <Selfie key="selfie" pending={pending} onBack={() => go('welcome')} onDone={() => go('upload')} />}
        {screen === 'upload' && (
          <Upload
            key="upload"
            onMyData={openMyData}
            onMake={() => {
              session.patch({ job_id: undefined })
              go('finding')
            }}
            onScanMe={() => go('welcome')}
          />
        )}
        {screen === 'finding' && (
          <Finding
            key="finding"
            onMyData={openMyData}
            onUpload={() => go('upload')}
            onDone={(j) => {
              setJob(j)
              go('reveal')
            }}
          />
        )}
        {screen === 'reveal' && job && (
          <Reveal key="reveal" job={job} onMyData={openMyData} onUpload={() => go('upload')} onRedo={() => go('finding')} />
        )}
      </AnimatePresence>
      <MyData open={myData} onClose={() => setMyData(false)} onDeleted={() => go('welcome')} />
    </>
  )
}
