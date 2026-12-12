// Galeria „Exemple” și testul între modele citesc JSON-uri la rulare,
// ca să putem adăuga clipuri fără un build nou.

const $ = (sel) => document.querySelector(sel);

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids) if (k) n.append(k);
  return n;
}

async function loadJSON(url) {
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

// Un player care, dacă fișierul lipsește (404), arată un mesaj în loc de un dreptunghi negru.
function player(src, poster, label) {
  const wrap = el('div', { class: 'player' });
  const v = el('video', {
    src,
    poster: poster || null,
    playsinline: true,
    muted: true,
    loop: true,
    preload: 'metadata',
    controls: true,
    'aria-label': label || 'clip',
  });
  v.muted = true; // atributul singur nu ajunge în unele browsere
  const missing = el('div', { class: 'player__missing', text: 'Clipul nu e încă pe server.' });
  v.addEventListener('error', () => wrap.classList.add('is-missing'));
  wrap.append(v, missing);
  autoplayWhenVisible(v);
  return wrap;
}

const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      }
    }, { threshold: 0.5 })
  : null;

function autoplayWhenVisible(v) {
  if (io) io.observe(v);
}

// ---------- Exemple ----------

let examples = [];
let filter = 'all';

function renderExamples() {
  const box = $('#examples');
  box.replaceChildren();
  const list = examples.filter((x) => filter === 'all' || x.kind === filter);
  if (!list.length) {
    box.append(el('p', {
      class: 'empty',
      text: examples.length
        ? 'Niciun exemplu de acest fel încă.'
        : 'Încă nu avem exemple publicate. Revino după demo: aici apar aftermovie-urile făcute la HACKSTAGE.',
    }));
    return;
  }
  for (const x of list) {
    const isAI = x.kind === 'ai';
    const meta = el('div', { class: 'card__meta' },
      el('span', { class: isAI ? 'ai-badge' : 'kind-badge', text: isAI ? 'AI' : 'SIMPLU' }),
      x.provider ? el('span', { class: 'muted tiny', text: x.provider }) : null,
    );
    box.append(el('article', { class: 'card' },
      player(x.video_url, x.poster_url, x.title),
      meta,
      el('h3', { text: x.title || 'Fără titlu' }),
      x.note ? el('p', { class: 'muted small', text: x.note }) : null,
    ));
  }
}

document.querySelectorAll('.filters .chip').forEach((b) => {
  b.addEventListener('click', () => {
    filter = b.dataset.kind;
    document.querySelectorAll('.filters .chip').forEach((c) => c.classList.toggle('on', c === b));
    renderExamples();
  });
});

// ---------- Test între modele ----------

function fmt(n, digits) {
  return typeof n === 'number' && isFinite(n) ? n.toFixed(digits) : '–';
}

function renderBakeoff(data) {
  const box = $('#pairs');
  box.replaceChildren();
  const pairs = data && Array.isArray(data.pairs) ? data.pairs : [];
  if (!pairs.length) {
    box.append(el('p', {
      class: 'empty',
      text: 'Testul rulează. Rezultatele apar aici imediat ce modelele termină.',
    }));
    return;
  }
  for (const p of pairs) {
    const row = el('div', { class: 'pair__row' });
    for (const r of p.results || []) {
      const ok = r.ok !== false && r.video_url;
      const stats = el('p', { class: 'tiny muted' },
        `${fmt(r.seconds, 0)} s · $${fmt(r.cost_usd, 2)}`);
      row.append(el('figure', { class: 'pair__cell' + (ok ? '' : ' is-failed') },
        ok ? player(r.video_url, null, r.provider) : el('div', { class: 'player player--failed', text: 'A eșuat' }),
        el('figcaption', {},
          el('strong', { text: r.provider || '?' }),
          stats,
        ),
      ));
    }
    box.append(el('div', { class: 'pair' },
      el('h3', { text: p.label || 'Pereche' }),
      row,
    ));
  }
}

(async () => {
  const [ex, bo] = await Promise.all([loadJSON('./examples.json'), loadJSON('./bakeoff.json')]);
  examples = Array.isArray(ex) ? ex : [];
  renderExamples();
  renderBakeoff(bo);
})();
