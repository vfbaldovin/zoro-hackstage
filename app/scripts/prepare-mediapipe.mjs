// Pune în public/mediapipe fișierele de care are nevoie scanerul de față (fără CDN la rulare):
// - runtime-ul wasm, copiat din node_modules/@mediapipe/tasks-vision (Apache-2.0)
// - modelul face_landmarker.task, descărcat o dată de la Google (Apache-2.0)
// Nu oprește niciodată build-ul: fără model, selfie-ul cade pe poza simplă.
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public', 'mediapipe')
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

try {
  await mkdir(join(out, 'wasm'), { recursive: true })
  const src = join(root, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm')
  for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
    await copyFile(join(src, f), join(out, 'wasm', f))
  }
  const model = join(out, 'face_landmarker.task')
  if (!existsSync(model) || (await stat(model)).size < 1_000_000) {
    const r = await fetch(MODEL_URL)
    if (!r.ok) throw new Error(`HTTP ${r.status} la model`)
    await writeFile(model, Buffer.from(await r.arrayBuffer()))
    console.log('[mediapipe] face_landmarker.task descărcat')
  }
} catch (e) {
  console.warn(`[mediapipe] ${e.message}. Selfie-ul va merge cu poza simplă.`)
}
