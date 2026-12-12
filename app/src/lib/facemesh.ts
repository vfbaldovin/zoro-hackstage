// MediaPipe Face Landmarker, încărcat leneș din fișierele găzduite de noi (public/mediapipe).
// GPU întâi, CPU dacă GPU-ul nu pornește. Modelul se încarcă o singură dată.
import type { FaceLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision'

let promise: Promise<FaceLandmarker> | null = null

export function loadLandmarker(): Promise<FaceLandmarker> {
  if (!promise) {
    promise = (async () => {
      const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision')
      const base = new URL('mediapipe/', document.baseURI).toString()
      const fileset = await FilesetResolver.forVisionTasks(base + 'wasm')
      const make = (delegate: 'GPU' | 'CPU') =>
        FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate },
          runningMode: 'VIDEO',
          numFaces: 2,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })
      try {
        return await make('GPU')
      } catch {
        return await make('CPU')
      }
    })()
    promise.catch(() => {
      promise = null
    })
  }
  return promise
}

export interface FaceReading {
  /** câte fețe vede */
  count: number
  /** distanța dintre colțurile exterioare ale ochilor, raportată la latura pătratului vizibil */
  size: number
  /** cât de departe e nasul de centrul cercului (0 = centru, 1 = marginea) */
  offCenter: number
  /**
   * Rotirea capului: >0 = nasul spre dreapta imaginii, adică spre stânga omului
   * (în previzualizarea în oglindă: spre stânga ecranului). ~0 din față, ~0,15 la 20–25°.
   */
  yaw: number
}

const NOSE = 1
const EYE_R = 33 // ochiul drept al omului (stânga imaginii)
const EYE_L = 263 // ochiul stâng al omului (dreapta imaginii)

export function readFace(lms: NormalizedLandmark[][], vw: number, vh: number): FaceReading {
  if (!lms.length) return { count: 0, size: 0, offCenter: 1, yaw: 0 }
  // în sala plină alegem fața cea mai mare
  const pick = lms
    .map((f) => ({ f, d: Math.hypot((f[EYE_L].x - f[EYE_R].x) * vw, (f[EYE_L].y - f[EYE_R].y) * vh) }))
    .sort((a, b) => b.d - a.d)
  const f = pick[0].f
  const eyePx = pick[0].d
  const side = Math.min(vw, vh)
  const midX = ((f[EYE_L].x + f[EYE_R].x) / 2) * vw
  const noseX = f[NOSE].x * vw
  const noseY = f[NOSE].y * vh
  const offCenter = Math.hypot(noseX - vw / 2, noseY - vh / 2) / (side / 2)
  // a doua față contează doar dacă e destul de mare (nu un om din fundal)
  const count = pick.filter((p) => p.d > eyePx * 0.55).length
  return { count, size: eyePx / side, offCenter, yaw: (noseX - midX) / Math.max(1, eyePx) }
}
