"""Rutele DropKit pe peach-please.ro: le trimitem mai departe la serverul Node al lui Robert (server.mjs).

Serverul Node rulează pe același RunPod, doar pe 127.0.0.1:8787 (DROPKIT_URL). Numele rutelor nu se
suprapun cu ale Peach Please, deci aplicația DropKit vorbește cu un singur domeniu pentru ambele.
"""
import os

import requests
from fastapi import APIRouter, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse, Response

DROPKIT_URL = os.environ.get("DROPKIT_URL", "http://127.0.0.1:8787").rstrip("/")

# ce trece mai departe, în ambele sensuri
_REQ_HEADERS = ("content-type", "cookie", "accept", "range", "user-agent")
_RESP_HEADERS = ("content-type", "set-cookie", "cache-control", "content-range", "accept-ranges", "location")

router = APIRouter()


async def _forward(req: Request) -> Response:
    url = DROPKIT_URL + req.url.path + (f"?{req.url.query}" if req.url.query else "")
    headers = {k: v for k, v in req.headers.items() if k.lower() in _REQ_HEADERS}
    headers["x-forwarded-for"] = req.headers.get("x-forwarded-for") or (req.client.host if req.client else "")
    body = await req.body()
    try:
        r = await run_in_threadpool(
            requests.request, req.method, url, headers=headers, data=body or None,
            timeout=(5, 300), allow_redirects=False,
        )
    except requests.RequestException:
        return JSONResponse({"error": "dropkit_unavailable", "message": "Serverul DropKit nu răspunde."}, 502)
    out = Response(content=r.content, status_code=r.status_code)
    for k in _RESP_HEADERS:
        if k == "set-cookie":
            for c in r.raw.headers.getlist("set-cookie") if hasattr(r.raw.headers, "getlist") else []:
                out.headers.append("set-cookie", c)
        elif k in r.headers:
            out.headers[k] = r.headers[k]
    return out


_API = ("kit", "gen", "idea", "voice-song", "beat", "site", "beats", "engine", "hum-engine")
for _name in _API:
    router.add_api_route(f"/api/{_name}", _forward, methods=["GET", "POST"], include_in_schema=False)
router.add_api_route("/api/job/{jid}", _forward, methods=["GET"], include_in_schema=False)
router.add_api_route("/gen/{name}", _forward, methods=["GET"], include_in_schema=False)  # coperți, piese făcute
router.add_api_route("/s/{sid}", _forward, methods=["GET"], include_in_schema=False)  # site-urile publicate
router.add_api_route("/beats/{name}", _forward, methods=["GET"], include_in_schema=False)  # banca de beat-uri
