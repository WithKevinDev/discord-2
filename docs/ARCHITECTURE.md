# Architecture

Discord² is a static site with **no build step**. `index.html` is markup only;
all CSS and JS live in separate files loaded in order.

## File map

```
index.html                  markup (auth screen + app shell) + <link>/<script> tags
css/
  base.css                  variables, rail, sidebar, chat layout, friends, modals
  auth.css                  login/register screen
  effects.css               display-name styles, avatar decorations, nameplates,
                            profile card, settings page, app themes
  extras.css                context menus, reply bar, shop/quest/search UI, tokens
  polish.css                login makeover + animated profile effects
  profile-fx.css            effects v2/v3: particle keyframes, SVG decoration
                            animations, banner fade/sheens, spring pop-in,
                            confetti/trail/GIF/drop-overlay styles
js/
  data/users.js             USERS, bot profiles, YOU, profile/theme/style catalogs
  data/servers.js           SERVERS seed data + MEMBERS groups
  data/messages.js          seed channel messages, DMs, bot replies, emojis
  state.js                  global state + user/avatar helpers (userOf, dnsClass…)
  rail.js                   server rail rendering + tooltips
  sidebar.js                channel sidebar, DMs list, categories
  chat.js                   message rendering, sending, reactions, pins, polls
  friends.js                Friends page + DM views
  profile.js                member list + profile popover/card
  profile-fx.js             particle effects, SVG decorations, confetti,
                            achievements, GIF picker, group DMs, stage FX
  search.js                 global search v2 (filter chips; overrides features.js)
  voice.js                  voice channels + stage modal
  settings.js               full Settings page (Account/Profiles/Appearance…)
  accounts.js               local accounts, login/register/token auth, console API helpers
  persistence.js            localStorage save/load of servers/messages/DMs
  uploads.js                image upload/resize, avatar/banner/server icons, paste/drop
  servers-create.js         create/edit/delete server
  channels-create.js        create channel modal
  management.js             server settings tabs: roles, members, AutoMod, audit log;
                            channel/category settings; message edit/delete
  features.js               context menus, token login, global search, invites,
                            quests/shop, discover, commands, stickers, lightbox
  render.js                 renderAll() + boot sequence (load order matters — last)
assets/
  favicon.svg               app icon (also the PWA icon)
  avatars/*.svg             bot avatar artwork (file-based, no external images)
  banners/*.svg             sample profile banner artwork for bots
manifest.webmanifest        PWA manifest
sw.js                       service worker (cache-first app shell)
docs/ARCHITECTURE.md        this file
```

## How the JS fits together (important)

The JS files are **classic scripts sharing one global scope**, loaded in the
order listed in `index.html`. Functions declared in any file can be called
from inline `onclick=` handlers and from later files. `const`/`let` share the
global lexical scope across scripts, so:

- **Load order matters.** `js/render.js` must stay last — it boots the app.
  Files must not execute (at load time) code that reads a `let`/`const` from a
  later file (TDZ errors). Top-level code should only define things or attach
  listeners; real work happens in functions called after `renderAll()`.
- To split a file further, cut at function boundaries into a new file and add
  its `<script>` tag in the right position (data files first, `render.js` last).
- Renaming a function means updating every inline `onclick` string that calls it.

## State

- Accounts/session: `localStorage` keys `d2v2_accounts`, `d2v2_session`, `d2v2_token`
- Servers/messages/DMs: persisted whole-object snapshots (`d2v2_servers`,
  `d2v2_messages`, `d2v2_dms`) via `js/persistence.js`
- Bot members (Mika, Kai, …) are local demo users seeded in `js/data/users.js`;
  accounts you register appear alongside them as real local members.

## Deploy

GitHub Pages serves the repo root as-is (branch `main`, path `/`). The service
worker caches the app shell on HTTPS origins; bump `CACHE` in `sw.js` when
changing file contents if you need clients to refresh immediately.
