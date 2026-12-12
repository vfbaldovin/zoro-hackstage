// Tabloul casei de discuri: întreabă GET /api/stats la 5 s și trimite POST /api/push.
// Contractul: docs/contract.md §8.

type Stats = {
  event: string;
  users: number;
  media: number;
  clips_created: number;
  clips_shared: number;
  by_song: { song: string; clips: number; shared: number }[];
  by_slot: { slot: string; clips: number; media: number }[];
  sponsors: { logo: string; media: number; seconds: number }[];
  energy_peak: { t: string; slot: string | null; energy?: number } | null;
};

type Slot = { slot: string; stage: string; start: string; end: string; song: string };

const BIS = 'Bisul începe în 2 minute. Filmează acum!';
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const fmt = new Intl.NumberFormat('ro-RO');
const timeFmt = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' });

let lineup: Slot[] = [];

function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function setNumber(id: string, n: number) {
  const el = $(id);
  const txt = fmt.format(n ?? 0);
  if (el.textContent !== txt) el.textContent = txt;
}

function setStatus(ok: boolean, text: string) {
  const s = $('status');
  s.classList.toggle('ok', ok);
  s.classList.toggle('err', !ok);
  $('status-text').textContent = text;
}

// Rândurile de bare se refolosesc după cheie, ca lățimile să se miște lin, fără clipire.
function renderBars(
  container: HTMLElement,
  rows: { key: string; label: string; sub?: string; value: number; overlay?: number; side?: string; now?: boolean }[],
  emptyHtml: string,
) {
  if (!rows.length) {
    if (!container.querySelector('.empty')) container.innerHTML = `<div class="empty">${emptyHtml}</div>`;
    return;
  }
  container.querySelector('.empty')?.remove();
  const max = Math.max(1, ...rows.map((r) => r.value));
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    seen.add(r.key);
    let row = container.querySelector<HTMLElement>(`[data-key="${CSS.escape(r.key)}"]`);
    if (!row) {
      row = document.createElement('div');
      row.className = 'bar-row';
      row.dataset.key = r.key;
      row.innerHTML = `<div class="bar-label"></div>
        <div class="bar-track"><div class="bar-fill" style="width:0%"></div><div class="bar-fill shared" style="width:0%"></div></div>
        <div class="bar-value"></div>`;
    }
    if (container.children[i] !== row) container.insertBefore(row, container.children[i] ?? null);
    row.classList.toggle('now', !!r.now);
    const label = `${esc(r.label)}${r.sub ? `<small>${esc(r.sub)}</small>` : ''}`;
    const lab = row.querySelector('.bar-label')!;
    if (lab.innerHTML !== label) lab.innerHTML = label;
    const [fill, over] = row.querySelectorAll<HTMLElement>('.bar-fill');
    requestAnimationFrame(() => {
      fill.style.width = `${(r.value / max) * 100}%`;
      over.style.width = `${((r.overlay ?? 0) / max) * 100}%`;
    });
    const val = `${fmt.format(r.value)}${r.side ? `<small>${esc(r.side)}</small>` : ''}`;
    const v = row.querySelector('.bar-value')!;
    if (v.innerHTML !== val) v.innerHTML = val;
  });
  container.querySelectorAll<HTMLElement>('.bar-row').forEach((row) => {
    if (!seen.has(row.dataset.key!)) row.remove();
  });
}

function currentSlot(): Slot | undefined {
  const t = Date.now();
  return lineup.find((s) => Date.parse(s.start) <= t && t < Date.parse(s.end));
}

function render(s: Stats) {
  setNumber('k-users', s.users);
  setNumber('k-media', s.media);
  setNumber('k-clips', s.clips_created);
  setNumber('k-shared', s.clips_shared);
  $('k-shared-rate').textContent = s.clips_created
    ? `${Math.round((s.clips_shared / s.clips_created) * 100)}% din aftermovie-uri`
    : '';

  renderBars(
    $('by-song'),
    [...s.by_song]
      .sort((a, b) => b.clips - a.clips)
      .map((r) => ({
        key: r.song,
        label: r.song === 'demo' ? 'Piesa demo' : r.song,
        value: r.clips,
        overlay: r.shared,
        side: `${fmt.format(r.shared)} distrib.`,
      })),
    '<strong>Încă niciun aftermovie.</strong><br>Primul apare aici imediat ce un fan își face montajul.',
  );

  // Toate sloturile din program, în ordine, chiar și cele fără nimic încă.
  const bySlot = new Map(s.by_slot.map((r) => [r.slot, r]));
  const now = currentSlot();
  const slotRows = lineup.length
    ? lineup.map((l) => {
        const r = bySlot.get(l.slot);
        bySlot.delete(l.slot);
        return {
          key: l.slot,
          label: l.slot,
          sub: `${timeFmt.format(new Date(l.start))} · ${l.stage}`,
          value: r?.clips ?? 0,
          side: `${fmt.format(r?.media ?? 0)} momente`,
          now: now?.slot === l.slot,
        };
      })
    : [];
  for (const r of bySlot.values()) {
    slotRows.push({ key: r.slot, label: r.slot, sub: '', value: r.clips, side: `${fmt.format(r.media)} momente`, now: false });
  }
  renderBars($('by-slot'), slotRows, '<strong>Programul nu s-a încărcat încă.</strong>');

  const p = s.energy_peak;
  const peakHtml = p
    ? `<div class="peak-slot">${esc(p.slot || 'În afara programului')}</div>
       <div class="peak-meta">la ${esc(timeFmt.format(new Date(p.t)))}</div>
       ${typeof p.energy === 'number' ? `<div class="peak-energy">${Math.round(p.energy * 100)}%</div>` : ''}`
    : '<div class="empty"><strong>Încă nu am măsurat publicul.</strong><br>Vârful apare când telefoanele trimit senzorii.</div>';
  if ($('peak').innerHTML !== peakHtml) $('peak').innerHTML = peakHtml;

  const sponsorsHtml = s.sponsors.length
    ? `<table><thead><tr><th>Sponsor</th><th class="num">Momente</th><th class="num">Secunde pe ecran</th></tr></thead><tbody>${[...s.sponsors]
        .sort((a, b) => b.seconds - a.seconds)
        .map((r) => `<tr><td>${esc(r.logo)}</td><td class="num">${fmt.format(r.media)}</td><td class="num">${fmt.format(r.seconds)} s</td></tr>`)
        .join('')}</tbody></table>`
    : '<div class="empty"><strong>Niciun logo găsit încă.</strong><br>Aici apar sponsorii văzuți în clipurile fanilor.</div>';
  if ($('sponsors').innerHTML !== sponsorsHtml) $('sponsors').innerHTML = sponsorsHtml;
}

async function loadLineup() {
  try {
    const r = await fetch('/api/lineup');
    if (r.ok) lineup = await r.json();
  } catch {
    /* rămâne gol, încercăm iar la următorul ciclu */
  }
}

let last: Stats | null = null;
async function poll() {
  try {
    if (!lineup.length) await loadLineup();
    const r = await fetch('/api/stats', { cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    last = (await r.json()) as Stats;
    render(last);
    setStatus(true, `Live · actualizat la ${new Date().toLocaleTimeString('ro-RO')}`);
  } catch {
    setStatus(false, last ? 'Fără legătură, arăt ultimele cifre' : 'Serverul nu răspunde, reîncerc…');
  } finally {
    setTimeout(poll, 5000);
  }
}

async function sendPush(text: string) {
  const res = $('push-result');
  const buttons = document.querySelectorAll<HTMLButtonElement>('.push button');
  text = text.trim();
  if (!text) {
    res.className = 'push-result err';
    res.textContent = 'Scrie un mesaj înainte să trimiți.';
    return;
  }
  buttons.forEach((b) => (b.disabled = true));
  try {
    const r = await fetch('/api/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!r.ok) {
      const body = await r.json().catch(() => null);
      throw new Error(body?.message || `Serverul a răspuns ${r.status}.`);
    }
    res.className = 'push-result ok';
    res.textContent = `Trimis la ${new Date().toLocaleTimeString('ro-RO')}: „${text}”`;
  } catch (e) {
    res.className = 'push-result err';
    res.textContent = `Nu s-a trimis. ${e instanceof Error ? e.message : ''}`;
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
}

$('push-bis').addEventListener('click', () => sendPush(BIS));
$<HTMLFormElement>('push-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $<HTMLInputElement>('push-text');
  sendPush(input.value).then(() => {
    if ($('push-result').classList.contains('ok')) input.value = '';
  });
});

// Starea goală, până vine primul răspuns.
render({ event: '', users: 0, media: 0, clips_created: 0, clips_shared: 0, by_song: [], by_slot: [], sponsors: [], energy_peak: null });
poll();
