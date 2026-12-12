# Serverul cu placă video (RunPod) · acces pentru toată echipa

**Ce e:** un server RunPod cu o placă NVIDIA L40 (48 GB), 128 de nuclee, 1 TB RAM, 120 GB disc, în UE. Costă 0,84 $/oră din creditul prepay al lui Virgil (cam 35 $, fără reîncărcare automată), deci ajunge cam 40 de ore. **Nu-l opriți din RunPod:** la oprire discul se șterge.

## Cum intrați

Cheile voastre SSH de pe GitHub (`AlexandruNae`, `roblanc`) sunt deja pe server.

```bash
ssh -p 23475 root@81.27.69.177
```

Adresele publice (HTTPS, prin RunPod):

| Ce | Adresa |
|---|---|
| API + pagini (portul 8000) | https://p91v0q251aw77z-8000.proxy.runpod.net |
| Verificare rapidă | https://p91v0q251aw77z-8000.proxy.runpod.net/api/health |

Domeniul `peach-please.ro` (IONOS) va arăta spre server; până atunci folosiți adresa de mai sus.

## Unde stă codul pe server

- Repo-ul e clonat în `/workspace/repo`, pe `main`. Serverul are o cheie de citire (deploy key „runpod-server”), deci `git pull` merge fără parolă.
- Mediul Python: `/workspace/repo/server/.venv`.
- Datele (fișiere urcate, amprente, clipuri) stau în `/workspace/repo/server/data/`, care **nu** intră în git.

## Cum faceți deploy

```bash
ssh -p 23475 root@81.27.69.177 '/workspace/repo/deploy.sh'
```

Scriptul face `git pull`, construiește paginile din `app/`, `host/`, `dashboard/`, `screen/` (dacă au `package.json`), instalează pachetele Python noi și repornește serverul. Jurnalul serverului: `/workspace/server.log`.

## Reguli

- Deploy doar din `main`, după ce ați urcat codul.
- Nu urcați în repo poze, clipuri sau selfie-uri; pe server stau doar în `server/data/`.
- Filmarea de nuntă (Alina și Alex, cu acordul lor) stă doar pe server și pe laptopuri, nu în git.
- Înainte de deploy, scrieți o linie în jurnalul vostru, ca să nu repornim serverul unii peste alții în timpul unui test.
