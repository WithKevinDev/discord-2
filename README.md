# Discord²

A clean, self-contained Discord-style chat app concept — rebuilt as a static website.

> **Note:** This is a fan-made demo inspired by Discord's layout. It is **not** affiliated with Discord Inc., and it does not contain Discord's code or assets. The original saved page (`page-….html`) depended on Discord's own `/assets/*.js` bundles, so the UI was rebuilt from scratch in a single `index.html` with no build step.

## Run it

Just open `index.html` in a browser — or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## What's interactive

- **Server rail** — switch servers, unread badges clear on open, hover tooltips, add a server with `+`
- **Friends page** — Online / All / Pending / Add Friend tabs (adding a friend works)
- **Direct Messages** — open a DM, send messages, get a reply with a typing indicator
- **Servers & channels** — text channels per server, create channels with `+`, channel topics, search filters messages
- **Messages** — send with Enter, reactions that toggle, reply, pin (📌 button in the header lists pins), emoji picker, fake file attach
- **Polls & clips** — vote in polls (percentages animate), play/pause clip embeds
- **Voice** — join a voice channel, open the stage view with speaking indicators, working mute/deafen/share toggles, leave button
- **Profiles** — click any avatar/member to open their profile card, message or mute them
- **Settings** (gear icon) — change display name, status, and accent theme (Blurple / Sunset / Mint / Crimson)
- **Responsive** — sidebar collapses behind a menu button on small screens

## Deploy (GitHub Pages)

This repo is a plain static site: push `main`, then enable **Settings → Pages → Deploy from branch → main / (root)**.
