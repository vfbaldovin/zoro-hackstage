// Ecranul mare: energia publicului, live. Întreabă GET /api/live la 1 s, iar /api/lineup din minut în minut.
// Contractul: docs/contract.md §4, §5, §8.
import QRCode from 'qrcode';

type Live = {
  energy: number;
  phones: number;
  peak: { t: string; slot: string | null; energy?: number } | null;
  push: { text: string; t: string } | null;
};
type Slot = { slot: string; stage: string; start: string; end: string; song: string };

// QR-ul duce la pagina de telefon care trimite senzorii; de acolo omul ajunge și la aftermovie.
const LIVE_URL = new URL('live/', location.href).href;
const PUSH_VISIBLE_MS = 10 * 60 * 1000; // mesajul de la tablou stă pe ecran 10 minute
const $ = (id: string) => document.getElementById(id)!;
const timeFmt = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' });

// ---------- QR, desenat în pagină
$('qr-url').textContent = LIVE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
QRCode.toCanvas($('qr') as HTMLCanvasElement, LIVE_URL, {
  width: 640,
  margin: 0,
  errorCorrectionLevel: 'M',
  color: { dark: '#000000', light: '#ffffff' },
}).catch(() => {
  /* fără QR rămâne adresa scrisă dedesubt */
});

// ---------- lineup și slotul curent
let lineup: Slot[] = [];
async function loadLineup() {
  try {
    const r = await fetch('/api/lineup', { cache: 'no-store' });
    if (r.ok) lineup = await r.json();
  } catch {
    /* reîncercăm la următorul minut */
  }
  renderSlot();
}

function setText(id: string, text: string) {
  const el = $(id);
  if (el.textContent !== text) el.textContent = text;
}

function renderSlot() {
  const t = Date.now();
  const now = lineup.find((s) => Date.parse(s.start) <= t && t < Date.parse(s.end));
  const next = lineup
    .filter((s) => Date.parse(s.start) > t)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0];
  if (now) {
    setText('slot-kicker', `Acum · ${now.stage}`);
    setText('slot-name', now.slot);
    setText(
      'slot-meta',
      `${timeFmt.format(new Date(now.start))}–${timeFmt.format(new Date(now.end))}${next ? `   ·   urmează ${next.slot}, ${timeFmt.format(new Date(next.start))}` : ''}`,
    );
  } else if (next) {
    setText('slot-kicker', `Urmează · ${next.stage}`);
    setText('slot-name', next.slot);
    setText('slot-meta', `de la ${timeFmt.format(new Date(next.start))}`);
  } else {
    setText('slot-kicker', 'Live');
    setText('slot-name', 'Peach, Please!');
    setText('slot-meta', '');
  }
}

// ---------- animația: valoarea afișată urmărește lin ținta venită de la server
let target = 0;
let shown = 0;
let phonesTarget = 0;
let phonesShown = 0;

const gauge = $('gauge-fg') as unknown as SVGPathElement;
const arcLen = gauge.getTotalLength();
gauge.style.strokeDasharray = `${arcLen}`;
gauge.style.strokeDashoffset = `${arcLen}`;

const eq = $('eq');
const BARS = 24;
const bars: HTMLSpanElement[] = [];
for (let i = 0; i < BARS; i++) {
  const s = document.createElement('span');
  eq.appendChild(s);
  bars.push(s);
}

function label(e: number) {
  if (e < 0.15) return 'Energia publicului';
  if (e < 0.4) return 'Se încălzește';
  if (e < 0.7) return 'Ringul fierbe';
  return 'Foc în sală!';
}

let lastFrame = performance.now();
function frame(now: number) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  // apropiere exponențială, independentă de rata de cadre
  const k = 1 - Math.exp(-dt * 3);
  shown += (target - shown) * k;
  phonesShown += (phonesTarget - phonesShown) * (1 - Math.exp(-dt * 4));

  document.documentElement.style.setProperty('--e', shown.toFixed(3));
  gauge.style.strokeDashoffset = `${arcLen * (1 - shown)}`;

  const pct = String(Math.round(shown * 100));
  setText('energy', pct);
  setText('phones', String(Math.round(phonesShown)));
  setText('energy-label', label(shown));
  $('energy-label').classList.toggle('hot', shown >= 0.7);

  // egalizator decorativ: înălțimea urmează energia reală, mișcarea doar îl ține viu
  const s = now / 1000;
  for (let i = 0; i < BARS; i++) {
    const wobble = 0.5 + 0.5 * Math.sin(s * (2.1 + (i % 5) * 0.7) + i * 1.3) * Math.sin(s * 1.3 + i * 0.4);
    const h = 0.06 + shown * (0.35 + 0.65 * Math.abs(wobble)) + 0.03 * Math.sin(s * 1.5 + i);
    bars[i].style.transform = `scaleY(${Math.max(0.04, Math.min(1, h)) / 0.08})`;
    bars[i].style.background = shown >= 0.7 && i % 3 === 0 ? 'var(--magenta)' : 'var(--neon)';
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- push de la tablou
let lastPushT = '';
function renderPush(p: Live['push']) {
  const box = $('push');
  const fresh = p && p.text && Date.now() - Date.parse(p.t) < PUSH_VISIBLE_MS;
  if (!fresh) {
    box.classList.remove('show');
    return;
  }
  box.hidden = false;
  setText('push-text', p!.text);
  if (p!.t !== lastPushT) {
    const isNew = lastPushT !== '';
    lastPushT = p!.t;
    requestAnimationFrame(() => box.classList.add('show'));
    if (isNew || Date.now() - Date.parse(p!.t) < 5000) {
      box.classList.remove('flash');
      void box.offsetWidth;
      box.classList.add('flash');
    }
  }
}

// ---------- întrebarea la server
let failures = 0;
async function poll() {
  try {
    const r = await fetch('/api/live', { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    const live = (await r.json()) as Live;
    target = Math.max(0, Math.min(1, Number(live.energy) || 0));
    phonesTarget = Math.max(0, Number(live.phones) || 0);
    renderPush(live.push);
    failures = 0;
    $('offline').hidden = true;
  } catch {
    // la o cădere scurtă păstrăm ultimele valori; după 5 s arătăm discret că ne reconectăm
    if (++failures >= 5) $('offline').hidden = false;
  } finally {
    setTimeout(poll, 1000);
  }
}

loadLineup();
setInterval(loadLineup, 60_000);
setInterval(renderSlot, 15_000);
poll();
