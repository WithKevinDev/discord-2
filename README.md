# Discord²

A clean, self-contained Discord-style chat app concept — rebuilt as a static website.

> **Note:** This is a fan-made demo inspired by Discord's layout. It is **not** affiliated with Discord Inc., and it does not contain Discord's code or assets. The original saved page (`page-….html`) depended on Discord's own `/assets/*.js` bundles, so the UI was rebuilt from scratch as a static multi-file project (no build step — see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)).

## Run it

Just open `index.html` in a browser — or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Accounts

- **Register / Log in** with display name, username, email + password (validated, unique usernames)
- **Continue with Google** — simulated Google sign-in flow (name + Gmail)
- **Demo user** — one click, instant account
- Accounts persist in `localStorage`; sessions survive refresh. Log out from Settings (gear icon).
- Created accounts appear as real members: they show in Friends, the member list, and DMs. Sign in as different accounts in the same browser to talk between them.

> ⚠️ **Backend limit:** GitHub Pages is static hosting — there is no server, so accounts/messages live in each browser's local storage and can't sync between devices/people yet. For real cross-device accounts (including true Google OAuth), plug in a free backend like [Supabase](https://supabase.com) (Postgres + Auth + Storage): replace the `ACCOUNTS`/storage layer with Supabase calls and the UI stays the same.

## Profiles & Settings

The gear icon now opens a full Discord-style settings page (left nav + content sections, searchable):

- **Profiles** — the profile editor from Discord: nameplate picker (with shine sweep), avatar upload + animated **SVG decorations** (spinning Orbit/Aurora rings, Sparkles, Flames, Snowflakes, Hearts, Lightning, Frost/Ember/Gold glows, Crown, Rainbow Ring, Heartbeat), display name styles (Default, Gradient, Rainbow, GTA Bold, Neon Glow, Mono, Fire, Ice, Gold Shine), animated profile effects — full-card **particle layers** (Sparkles, Hearts, Snowfall, Leaves, Bubbles, Fire, Starfield, Rock Slide, Mastery diamonds) plus Vortex swirl, Aurora Pulse, Rainbow Frame, Rain and glows, and animated-gradient banner themes (Aurora Flow, Sunset Drift) — with a spring pop-in animation and hover fade, like the real thing. Effects are original CSS/SVG/JS inspired by the effect *types* in [DTACat's Discord-Profiles-Plus](https://github.com/DTACat/Discord-Profiles-Plus); no code or artwork was copied (that repo has no license, and its effects hotlink Discord's collectible assets), bio with auto-links, pronouns, and connections (GitHub/Roblox/etc.) — with a **live preview** that updates as you click. Clicking your own name/avatar in the bottom panel opens your profile card. The login screen got an animated makeover too: drifting glow orbs, grid backdrop, floating emoji bubbles, glass card with entrance animations and a shine-sweep submit button.
- **Account** — display name, status picker, account standing, delete account (really works locally)
- **Appearance** — Dark / Light / Midnight app themes, accent colors, message text size, compact mode, reduce motion
- **Password & Security** — change password, 2FA demo toggle, sessions
- **Privacy & Safety / Notifications / Voice & Video / Language** — working preference toggles & selects (including a mic-test meter animation)
- **Nitro² & Billing** — demo plan upgrade, boosts, gift inventory

Profile styles (name style, decoration, banner, bio, connections) apply everywhere: messages, member list, friends, and profile popovers.

## Server management & AutoMod

Server Settings (server name dropdown → Server Settings) is now tabbed:

- **Overview** — rename, icon image/emoji/color, description, delete server (any server; can't delete your last one)
- **Channels** — hover a channel → ⚙️ to rename, set topic, **slowmode** (enforced), NSFW flag, or delete it; ⚙️ on a category renames/deletes it (channels move up)
- **Messages** — hover any message to edit (yours, marked *(edited)*), delete any message, pin, reply, react
- **Roles** — create roles with a color picker, assign/unassign per member; the first role colors their name everywhere
- **Members** — kick / ban / re-add / unban anyone (also Kick/Ban buttons on their profile in-server). Kicked or banned bots stop replying and vanish from the member list
- **🛡️ AutoMod** — per-server rules: blocked words, block links, block invites, max @mentions, spam limit (messages per window). Actions: **Delete** message + notice, **Warn** (3 strikes = 60s timeout), or immediate **60s timeout**. Notices post as the AutoMod bot and everyone gets the reason
- **Audit Log** — timestamped record of renames, deletions, kicks/bans, role changes, AutoMod triggers

Try AutoMod: open a server → Server Settings → AutoMod → block the word `badword`, save, then send a message containing it.

## Right-click menus, token login & more features

- **Right-click everything** — channels (Mark as Read, Favourites, Invite, Open in New Tab, Pin to Top, Copy Link/ID, Mute, Notification Settings, Move to…, Edit, Duplicate, Slowmode, Delete), messages (Reply, React submenu, Edit, Pin, Copy Text, Forward…, Create Thread, View Image, Report, Delete), members (Profile, Message, Call, Add/Remove Friend, Mute, Block, Copy Username/ID, Kick/Ban…), servers, DMs (incl. Close DM), and categories — all with working submenus
- **Token login (F12)** — every account gets a `D2.…` session token. In DevTools console run `Discord2.login("D2.…")`, or use “Use a token instead” on the login screen, or set `localStorage.setItem('d2v2_token','D2.…')` and refresh to stay signed in. Console API: `Discord2.whoami()`, `Discord2.logout()`, `Discord2.help()`. View/copy/regenerate your token in Settings → Password & Security. *(Discord² demo tokens only — real Discord tokens are rejected, never paste one anywhere.)*
- **Global search** (`Ctrl+K`) across messages, channels, people and servers — click a result to jump there with the message highlighted. Plus keyboard shortcuts (`?` for the list, `Alt+1–9` servers, `Ctrl+B` sidebar, `Ctrl+Shift+M` mute)
- **Chat extras** — reply quoting, poll creator (📊), stickers, bot commands (`!help`, `!8ball`, `!roll`, `!coinflip`, `!remind`, `!clear`), paste images from clipboard, image lightbox + download, forward messages, threads, announce channels (📣), per-channel notification modes & muting, unread badges with a live title counter (`(3) Discord² | …`), favourites section, pinned channels float to top
- **Invites with real links** — generate `#invite/CODE` links (use limits supported); opening one joins the server. URLs are also routable: `#server/channel` deep-links
- **Quests, Shop & Orbs** — claim the daily quest for 500 Orbs, spend them in the Shop on locked cosmetics (Galaxy/Fire avatar rings, Prism frame, Comet banner) that equip onto your profile; Nitro² modal in the sidebar; server Discover catalog to join new communities
- **More profile/settings** — custom status text, shop-locked cosmetic tiles in the profile editor, server banner image + boosts with levels, block users (their messages hide behind “Reveal”), remove/re-add friends, sound effects toggle, desktop-notification permission, and one-click JSON data export

## What's interactive

- **Create server** (`+` in the rail) — name, description, uploaded icon **image**, emoji icon, or theme color; edit/delete your servers from Server Settings
- **Create channel** (`+` next to a category) — text or voice, name, category (existing or new)
- **Images & GIFs everywhere** — upload your avatar (Settings), server icons and banners, and send images/GIFs into chat via the 🖼️ button (multi-file), drag & drop anywhere (with a drop overlay), or paste from clipboard. **GIFs stay animated** (never flattened to JPEG), PNG/WebP keep transparency when small, and only oversized photos are downscaled; click any image for a lightbox with download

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

## Project structure

```
index.html                  markup only (auth screen + app shell)
css/                        base · auth · effects · extras · polish
js/                         data/ (users, servers, messages) + state, rail,
                            sidebar, chat, friends, profile + profile-fx,
                            voice, settings, accounts, persistence, uploads,
                            servers-create, channels-create, management,
                            features, search, render
assets/                     favicon.svg, avatars/*.svg (bots), banners/*.svg
manifest.webmanifest        PWA manifest
sw.js                       service worker (offline cache)
docs/ARCHITECTURE.md        file map + how the scripts fit together
```

## Deploy (GitHub Pages)

This repo is a plain static site: push `main`, then enable **Settings → Pages → Deploy from branch → main / (root)**.
