"""Linkurile din stânga telefonului, pe prima pagină de la peach-please.ro: prezentarea și tabloul de brand.

Pagina de la rădăcină e build-ul DropKit din /workspace/dropkit/web, care nu stă în repo. Ca linkurile să rămână
și după un build nou DropKit, le punem aici, la servire, înainte de </body>.
Se văd doar pe ecrane late: pe telefon pagina ocupă tot ecranul și cardurile ar acoperi aplicația.
"""
from __future__ import annotations

from pathlib import Path

DECK_URL = "https://claude.ai/artifact/NSiPG1629E9x7ujtEAhEkv"
BRAND_URL = "/brand/"  # brand/index.html din repo, cu date demo (main.py)

SNIPPET = f"""
<nav class="pp-side" aria-label="Despre proiect">
  <a class="pp-card" href="{DECK_URL}" target="_blank" rel="noopener">
    <span class="pp-card__k"><i></i>Prezentare PPT</span>
    <span class="pp-card__t">Face recognition și brand recognition</span>
    <span class="pp-card__u">Deschide slide-urile &rarr;</span>
  </a>
  <a class="pp-card" href="{BRAND_URL}">
    <span class="pp-card__k"><i class="o"></i>Brand dashboard</span>
    <span class="pp-card__t">Cât apare fiecare sponsor în clipurile fanilor. Date demo.</span>
    <span class="pp-card__u">Deschide tabloul &rarr;</span>
  </a>
</nav>
<style>
.pp-side{{position:fixed;left:max(24px,calc(50vw - 195px - 340px));top:50%;transform:translateY(-50%);z-index:2147483000;
  width:260px;display:flex;flex-direction:column;gap:16px}}
.pp-card{{box-sizing:border-box;padding:22px 24px;border-radius:22px;background:#fff;color:#14141a;text-decoration:none;
  box-shadow:0 1px 0 rgba(0,0,0,.04),0 12px 32px rgba(20,20,40,.12);border:1px solid rgba(20,20,40,.08);
  font:15px/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif;
  display:flex;flex-direction:column;gap:6px;transition:transform .2s ease,box-shadow .2s ease}}
.pp-card:hover{{transform:translateY(-2px);box-shadow:0 1px 0 rgba(0,0,0,.04),0 16px 40px rgba(20,20,40,.18)}}
.pp-card:focus-visible{{outline:3px solid #d32f3a;outline-offset:3px}}
.pp-card__k{{display:flex;align-items:center;gap:10px;font-size:22px;font-weight:800;letter-spacing:-.3px}}
.pp-card__k i{{width:10px;height:10px;border-radius:50%;background:#d32f3a;flex:none}}
.pp-card__k i.o{{background:#e8620a}}
.pp-card__t{{color:#5c5c66}}
.pp-card__u{{margin-top:6px;font-weight:700;color:#d32f3a}}
@media (max-width:1000px){{.pp-side{{display:none}}}}
@media (max-height:520px){{.pp-card__t{{display:none}}}}
@media (prefers-reduced-motion:reduce){{.pp-card{{transition:none}}}}
</style>
"""


def page(index: Path) -> str:
    html = index.read_text(encoding="utf-8")
    i = html.lower().rfind("</body>")
    return html + SNIPPET if i < 0 else html[:i] + SNIPPET + html[i:]
