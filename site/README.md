# site · pagina publică peach-please.ro

Vite + JS simplu, fără framework. Build static în `dist/` cu căi relative.

```
npm install && npm run build      # → dist/
npx vite preview                  # sau orice server static peste dist/
```

- `public/examples.json` — galeria „Exemple”: `[{title, video_url, poster_url, kind: "simplu"|"ai", provider?, note?}]`.
- `public/bakeoff.json` — „Care model AI leagă cel mai bine momentele?”: `{pairs:[{label, results:[{provider, video_url, seconds, cost_usd, ok}]}]}`.

Ambele se citesc la rulare (`./examples.json`, `./bakeoff.json`), deci pe server se pot înlocui direct în `dist/` (sau serverul le poate servi din altă parte pe aceeași cale) fără build nou. Lipsa lor sau clipurile care dau 404 arată un mesaj, nu o eroare.
