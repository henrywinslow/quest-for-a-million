# Quest for a Million

Henry's SNES-style status screen for the 2027 goal: $1,000,000 in revenue.

- `/` is the dashboard (public, unlisted).
- `/journal.html` is the private journal. Paste an entry, Claude proposes Gold/XP/party updates, you confirm.

## How it's built

- `public/` static pages: `index.html` + `app.js` (dashboard), `journal.html`, `art.js` (all pixel art as text maps), `audio.js` (chiptune), `style.css`.
- `functions/api/` Cloudflare Pages Functions: `state` (GET), `login`, `parse` (Claude), `commit`, `undo`.
- `lib/engine.js` game rules: XP table, level curve, secret badge list. `lib/store.js` storage and password check.
- Storage is one Cloudflare KV namespace bound as `QUEST`. Key `state` holds the game; `entry:<id>` holds the private full journal text; `undo` holds the state before the last entry.

## Cloudflare settings

Runs as a Cloudflare Worker with static assets, configured in `wrangler.jsonc`:
`worker.js` routes `/api/*` to the handlers in `functions/api/` and serves everything else from `public/`.
The KV binding `QUEST` lives in `wrangler.jsonc` (dashboard bindings would be overwritten on deploy).
Secrets set in the dashboard: `JOURNAL_PASSWORD`, `ANTHROPIC_API_KEY`.

## Changing things

- Art: edit maps or palettes in `public/art.js` (Henry's hero frames are the `HERO` block).
- XP values and level curve: `XP` and `xpForLevel` in `lib/engine.js` (mirror `XP` in `journal.html`).
- Badges: `BADGES` in `lib/engine.js`. They stay hidden until earned.

## Local dev

`.dev.vars` with `JOURNAL_PASSWORD=...` and `ANTHROPIC_API_KEY=...`, then `npx wrangler dev`.
