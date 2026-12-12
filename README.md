# Discord²

A clean, self-contained Discord-style chat app concept — rebuilt as a static website.

> **Note:** This is a fan-made demo inspired by Discord's layout. It is **not** affiliated with Discord Inc., and it does not contain Discord's code or assets. The original saved page (`page-….html`) depended on Discord's own `/assets/*.js` bundles, so the UI was rebuilt from scratch in a single `index.html` with no build step.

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

- **Profiles** — the profile editor from Discord: nameplate picker, avatar upload + decorations (Aurora/Ember/Frost/Gold/Crown), display name styles (Default, Gradient, Rainbow, GTA Bold, Neon Glow, Mono), profile effect/frame glow, theme & banner (9 gradient themes or upload your own banner image), bio with auto-links, pronouns, and connections (GitHub/Roblox/etc.) — with a **live preview** that updates as you click. Clicking your own name/avatar in the bottom panel opens your profile card.
- **Account** — display name, status picker, account standing, disable/delete account (both really work locally)
- **Appearance** — Dark / Light / Midnight app themes, accent colors, message text size, compact mode, reduce motion
- **Password & Security** — change password, 2FA demo toggle, sessions
- **Privacy & Safety / Notifications / Voice & Video / Language** — working preference toggles & selects (including a mic-test meter animation)
- **Nitro² & Billing** — demo plan upgrade, boosts, gift inventory

Profile styles (name style, decoration, banner, bio, connections) apply everywhere: messages, member list, friends, and profile popovers.

## What's interactive

- **Create server** (`+` in the rail) — name, description, uploaded icon **image**, emoji icon, or theme color; edit/delete your servers from Server Settings
- **Create channel** (`+` next to a category) — text or voice, name, category (existing or new)
- **Images everywhere** — upload your avatar (Settings), server icons, and attach/drag-&-drop images into chat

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
