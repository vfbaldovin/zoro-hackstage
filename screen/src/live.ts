// Telefonul în mulțime: măsoară mișcarea și nivelul sunetului pe telefon, trimite doar două numere
// la 2 s (POST /api/sensors, contract §4) și arată energia sălii din GET /api/live.
// Sunetul nu pleacă de pe telefon: din microfon păstrăm doar volumul mediu al ferestrei.

type Live = { energy: number; phones: number; push: { text: string; t: string } | null };
type Slot = { slot: string; stage: string; start: string; end: string };
type Sample = { t: string; level: number | null; motion: number | null };

const SEND_MS = 2000;
const LIVE_MS = 2000;
const ACTIVE_MOTION = 1.2; // m/s² RMS peste care fereastra contează ca „în mișcare”
const $ = (id: string) => document.getElementById(id)!;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

// ---------- tokenul: îl refolosim pe cel din /app dacă omul e deja înscris, altfel intrăm fără selfie
const APP_KEY = 'pp.session.v1';
const LIVE_KEY = 'pp.live.v1';

function storedToken(): string | null {
  for (const key of [APP_KEY, LIVE_KEY]) {
    try {
      const t = JSON.parse(localStorage.getItem(key) || 'null')?.token;
      if (t) return t;
    } catch {
      /* nimic */
    }
  }
  return null;
}

async function joinAnonymous(): Promise<string> {
  const form = new FormData();
  form.append('event', 'hackstage');
  form.append('age_band', '18+');
  const r = await fetch('/api/join', { method: 'POST', body: form });
  const body = await r.json().catch(() => null);
  if (!r.ok || !body?.token) throw new Error(body?.message || 'Serverul nu răspunde.');
  try {
    localStorage.setItem(LIVE_KEY, JSON.stringify({ token: body.token, user_id: body.user_id }));
  } catch {
    /* mod privat */
  }
  return body.token;
}

let token: string | null = null;

// ---------- senzorii
let motionSq = 0;
let motionN = 0;
let gravity: [number, number, number] | null = null;
let analyser: AnalyserNode | null = null;
let audioCtx: AudioContext | null = null;
let stream: MediaStream | null = null;
let audioBuf: Float32Array | null = null;
let levelSum = 0;
let levelN = 0;
let audioTimer = 0;

function onMotion(e: DeviceMotionEvent) {
  let x: number, y: number, z: number;
  const a = e.acceleration;
  if (a && a.x != null && a.y != null && a.z != null) {
    [x, y, z] = [a.x, a.y, a.z];
  } else {
    // unele Android-uri dau doar accelerația cu gravitație: o scoatem cu un filtru trece-jos
    const g = e.accelerationIncludingGravity;
    if (!g || g.x == null || g.y == null || g.z == null) return;
    gravity = gravity
      ? [gravity[0] * 0.9 + g.x * 0.1, gravity[1] * 0.9 + g.y * 0.1, gravity[2] * 0.9 + g.z * 0.1]
      : [g.x, g.y, g.z];
    [x, y, z] = [g.x - gravity[0], g.y - gravity[1], g.z - gravity[2]];
  }
  motionSq += x * x + y * y + z * z;
  motionN++;
}

async function startMotion(): Promise<boolean> {
  if (typeof DeviceMotionEvent === 'undefined') return false;
  const req = (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
  if (req) {
    try {
      if ((await req()) !== 'granted') return false;
    } catch {
      return false;
    }
  }
  window.addEventListener('devicemotion', onMotion);
  return true;
}

async function startSound(): Promise<boolean> {
  if (!navigator.mediaDevices?.getUserMedia) return false;
  // pe iOS contextul audio trebuie creat chiar în apăsare, înainte de primul await
  audioCtx = new AudioContext();
  audioCtx.resume().catch(() => undefined);
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch {
    audioCtx.close().catch(() => undefined);
    audioCtx = null;
    return false;
  }
  await audioCtx.resume().catch(() => undefined);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 2048;
  audioCtx.createMediaStreamSource(stream).connect(analyser);
  audioBuf = new Float32Array(analyser.fftSize);
  audioTimer = window.setInterval(() => {
    if (!analyser || !audioBuf) return;
    analyser.getFloatTimeDomainData(audioBuf as Float32Array<ArrayBuffer>);
    let sq = 0;
    for (let i = 0; i < audioBuf.length; i++) sq += audioBuf[i] * audioBuf[i];
    const db = 20 * Math.log10(Math.sqrt(sq / audioBuf.length) + 1e-9);
    // -60 dBFS = liniște, -10 dBFS = concert lângă boxe; relativ, nu calibrat
    levelSum += clamp((db + 60) / 50);
    levelN++;
  }, 100);
  return true;
}

function stopSensors() {
  window.removeEventListener('devicemotion', onMotion);
  clearInterval(audioTimer);
  stream?.getTracks().forEach((t) => t.stop());
  audioCtx?.close().catch(() => undefined);
  stream = null;
  audioCtx = null;
  analyser = null;
}

// ---------- ce arată pagina
let lineup: Slot[] = [];
let crowdTarget = 0;
let youTarget = 0;
let crowdShown = 0;
let youShown = 0;
let peakYou = 0;
let activeSec = Number(localStorage.getItem('pp.live.active') || 0);
const slotSec: Record<string, number> = JSON.parse(localStorage.getItem('pp.live.slots') || '{}');
let hasMotion = false;
let hasSound = false;

const ringCrowd = $('ring-crowd') as unknown as SVGCircleElement;
const ringYou = $('ring-you') as unknown as SVGCircleElement;
const cCrowd = 2 * Math.PI * 96;
const cYou = 2 * Math.PI * 72;
ringCrowd.style.strokeDasharray = `${cCrowd}`;
ringYou.style.strokeDasharray = `${cYou}`;

function setText(id: string, s: string) {
  const el = $(id);
  if (el.textContent !== s) el.textContent = s;
}

function currentSlot(): Slot | undefined {
  const t = Date.now();
  return lineup.find((s) => Date.parse(s.start) <= t && t < Date.parse(s.end));
}

let last = performance.now();
function frame(now: number) {
  const k = 1 - Math.exp(-Math.min(0.1, (now - last) / 1000) * 4);
  last = now;
  crowdShown += (crowdTarget - crowdShown) * k;
  youShown += (youTarget - youShown) * k;
  // un rest mic de inel, ca la Activity: se vede că inelul există și la zero
  ringCrowd.style.strokeDashoffset = `${cCrowd * (1 - Math.max(0.004, crowdShown))}`;
  ringYou.style.strokeDashoffset = `${cYou * (1 - Math.max(0.004, youShown))}`;
  setText('you-pct', String(Math.round(youShown * 100)));
  setText('you-pct-2', `${Math.round(youShown * 100)}%`);
  setText('crowd-pct', `${Math.round(crowdShown * 100)}%`);
  requestAnimationFrame(frame);
}

function renderStats() {
  setText('active', String(Math.floor(activeSec / 60)));
  setText('peak', peakYou ? `${Math.round(peakYou * 100)}%` : '–');
  setText('mic-state', hasSound ? 'Pornit' : 'Oprit');
  const slot = currentSlot();
  setText('slot-kicker', slot ? `Acum · ${slot.stage}` : 'Live');
  setText('slot-name', slot ? slot.slot : 'În sală');
  const best = Object.entries(slotSec).sort((a, b) => b[1] - a[1])[0];
  const recap = $('recap');
  const html = best && best[1] >= 60 ? `Ai stat <b>${Math.floor(best[1] / 60)} min</b> la <b>${best[0]}</b>.` : '';
  if (recap.innerHTML !== html) recap.innerHTML = html;
}

function setState(on: boolean, text: string) {
  $('state').classList.toggle('on', on);
  setText('state-text', text);
}

// ---------- trimiterea la 2 s
let running = false;
let sendTimer = 0;

async function sendWindow() {
  const motion = motionN ? Math.sqrt(motionSq / motionN) : null;
  const level = levelN ? levelSum / levelN : null;
  motionSq = motionN = levelSum = levelN = 0;
  if (motion == null && level == null) return;

  // aceeași formulă ca serverul (main.py, /api/live), ca „energia ta” să fie comparabilă cu sala
  youTarget = clamp(0.7 * (level ?? 0) + 0.3 * Math.min(1, (motion ?? 0) / 3));
  peakYou = Math.max(peakYou, youTarget);
  if ((motion ?? 0) > ACTIVE_MOTION) activeSec += SEND_MS / 1000;
  const slot = currentSlot();
  if (slot) slotSec[slot.slot] = (slotSec[slot.slot] || 0) + SEND_MS / 1000;
  try {
    localStorage.setItem('pp.live.active', String(activeSec));
    localStorage.setItem('pp.live.slots', JSON.stringify(slotSec));
  } catch {
    /* nimic */
  }
  renderStats();

  const sample: Sample = {
    t: new Date().toISOString(),
    level: level == null ? null : +level.toFixed(3),
    motion: motion == null ? null : +motion.toFixed(3),
  };
  try {
    let r = await post(sample);
    if (r.status === 401) {
      // tokenul a fost șters (Șterge tot): intrăm din nou, fără selfie
      localStorage.removeItem(LIVE_KEY);
      token = await joinAnonymous();
      r = await post(sample);
    }
    if (!r.ok) throw new Error(String(r.status));
    setState(true, 'Live');
  } catch {
    setState(false, 'Reconectare');
  }
}

function post(sample: Sample) {
  return fetch('/api/sensors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ samples: [sample] }),
  });
}

// ---------- sala și mesajul de la tablou
let lastPush = sessionStorage.getItem('pp.live.push') || '';
let noticeTimer = 0;

async function pollLive() {
  try {
    const r = await fetch('/api/live', { cache: 'no-store' });
    if (r.ok) {
      const l = (await r.json()) as Live;
      crowdTarget = clamp(Number(l.energy) || 0);
      setText('phones', String(l.phones ?? 0));
      const p = l.push;
      if (p?.t && p.text && p.t !== lastPush) {
        lastPush = p.t;
        sessionStorage.setItem('pp.live.push', p.t);
        if (Date.now() - Date.parse(p.t) < 5 * 60 * 1000) showNotice(p.text);
      }
    }
  } catch {
    /* public și opțional */
  }
  setTimeout(pollLive, LIVE_MS);
}

function showNotice(text: string) {
  setText('notice-text', text);
  const n = $('notice');
  n.classList.add('show');
  navigator.vibrate?.([120, 60, 120]);
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => n.classList.remove('show'), 9000);
}
$('notice').addEventListener('click', () => $('notice').classList.remove('show'));

// ---------- ecranul aprins
let wakeLock: { release: () => Promise<void> } | null = null;
async function keepAwake() {
  try {
    wakeLock = await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<typeof wakeLock> } }).wakeLock?.request('screen') ?? null;
  } catch {
    /* nu e suportat */
  }
}
document.addEventListener('visibilitychange', () => {
  if (!running) return;
  if (document.visibilityState === 'visible') {
    keepAwake();
    setState(true, 'Live');
  } else {
    setState(false, 'În pauză');
  }
});

// ---------- pornire și oprire
async function start() {
  const btn = $('start') as HTMLButtonElement;
  const err = $('intro-error');
  btn.disabled = true;
  err.className = 'fine';
  err.textContent = '';
  // permisiunile se cer direct din apăsare (iOS o cere)
  const [m, s] = await Promise.all([startMotion(), startSound()]);
  hasMotion = m;
  hasSound = s;
  if (!m && !s) {
    btn.disabled = false;
    err.className = 'fine err';
    err.textContent = 'Fără mișcare și fără sunet nu avem ce măsura. Permite-le din Setări și reîncearcă.';
    return;
  }
  try {
    token = storedToken() || (await joinAnonymous());
  } catch (e) {
    stopSensors();
    btn.disabled = false;
    err.className = 'fine err';
    err.textContent = e instanceof Error ? e.message : 'Serverul nu răspunde.';
    return;
  }
  running = true;
  $('intro').hidden = true;
  $('live').hidden = false;
  setState(true, 'Live');
  renderStats();
  keepAwake();
  sendTimer = window.setInterval(sendWindow, SEND_MS);
}

function stop() {
  running = false;
  clearInterval(sendTimer);
  stopSensors();
  wakeLock?.release().catch(() => undefined);
  youTarget = 0;
  $('live').hidden = true;
  $('intro').hidden = false;
  ($('start') as HTMLButtonElement).disabled = false;
}

$('start').addEventListener('click', start);
$('stop').addEventListener('click', stop);

fetch('/api/lineup')
  .then((r) => (r.ok ? r.json() : []))
  .then((l: Slot[]) => {
    lineup = l;
    renderStats();
  })
  .catch(() => undefined);
setInterval(renderStats, 15_000);
requestAnimationFrame(frame);
pollLive();
