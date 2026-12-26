# Studio Prep — DFE / Drumstr Broadcast

> Status: pre-location prep (2026-12-25). Public state: **Coming Soon** until the studio/HQ lands.
> Runtime: VPS (`av-drumstr`) is the internet home. WP/FluentCRM frozen; nothing new built there.

## 1. What is already ready (software)

- **Coming Soon landing** (source `landing-page/`, deployed `/var/www/drumstr`, nginx `infra/nginx/drumstr.conf`): no room link exposed yet; email-only waitlist with double opt-in via DFE SMTP (`drumcall@drumfreeexperience.org`), unsubscribe, honeypot, optional Turnstile; MC API `/api/drumstr/{subscribe,verify,unsubscribe}` → Directus `drumstr_subscribers`; announcement log in `drumstr_announcements`; telemetry events under actor `drumstr` (no PII).
- **Live switch:** `<meta name="drumstr-live" content="false">` in `index.html`. Flip to `true` (and redeploy landing) when the studio is ready: shows Join Today's/Next Block → `https://av.drumfreeexperience.org/join/drumstr-block-YYYY-MM-DD?drumMode=1`, pill becomes "Live · Weekdays 5 PM MT".
- **Announcement API:** `POST /api/drumstr/announce` (internal token `M4M_INTERNAL_TOKEN`; `test_email`, `dry_run`, or broadcast to confirmed subscribers, cap 200/call, per-subscriber unsubscribe link). Logs `drumstr_announcements` + ops telemetry. MCP `privaflow_session_announce` uses it when `DRUMSTR_ANNOUNCE_URL` + `M4M_INTERNAL_TOKEN` are set (FluentCRM only fallback).
- **Directus schema** (idempotent `scripts/db/setup-drumstr-directus.mjs` in mission-control): `drumstr_subscribers`, `dfe_sessions`, `drumstr_attendance`, `drumstr_announcements`, `drumstr_tips`.
- **MiroTalk SFU** (`av.drumfreeexperience.org`): pinned `mirotalk/sfu@sha256:95f0…` (v3.1.28), drum-mode patches mounted (`infra/patches/`), host protection ON (`HOST_PROTECTED=true`, username `moses`, creds in `~/repos/mission-control/.secrets/drumstr-av-host.txt`), only host is presenter (`PRESENTER_JOIN_FIRST=false`, `PRESENTERS=moses`), lobby/lock-room/raise-hand/screen buttons ON, recording/RTMP/file-sharing OFF, stats ON, CORS restricted, `TRUST_PROXY=true`, port `3010` bound to localhost (only SFU UDP/TCP 40000–40200 public).
- **Cloudflare cutover done (2026-12-26):** `drumstr.drumfreeexperience.org` → A `204.168.251.185` proxied (Coming Soon + waitlist live); `av.` proxied; stale `flow`/`lake` + malformed tunnel CNAME removed; `git.` kept DNS-only for registry pushes; email links now canonical at `https://drumstr.drumfreeexperience.org` (`DRUMSTR_LINK_BASE` unset). Asset URLs versioned (`?v=20261226`) to bypass Cloudflare cache; `/drumstr` on apex still old WP until a Cloudflare Redirect Rule is added (token lacks Rulesets/Settings perms).
- **Warden**: container + HTTP probes + landing check + cert/disk/backup heartbeat every 60s.

## 2. Still blocked on owner (not blocking prep)

- Cloudflare extra permissions (or dashboard actions): Redirect Rule for apex `/drumstr` → `https://drumstr.drumfreeexperience.org/`, WAF/Access/Turnstile; optional Cache Purge permission.
- New Telegram bot token (revoke exposed one) + Telegram user ID / ops chat ID → alerts + approval buttons; optional public announcements channel.
- Wallet of Satoshi Lightning address (or LNURL) for tip links/zaps.
- HQ location + gear purchase budget/timeline.

## 3. Broadcast path

**Primary (interactive):** facilitator logs in at `https://av.drumfreeexperience.org/login` (host) → room `https://av.drumfreeexperience.org/join/<room>?drumMode=1` → guests join the link (no account; `whoAreYou` name prompt). Raw-mic drum mode disables echo cancellation / AGC / noise suppression.

**Optional later (one-way stream):** OBS → RTMP (`zap.stream` / YouTube) with the same audio mix; keep MiroTalk's RTMP/recording tabs off until storage/consent policy is set.

## 4. Physical kit (buy only after location lands)

| Tier | Gear |
|---|---|
| **Tier 0 — start now (~€250–500)** | Laptop/phone + USB mic or audio interface (e.g., Scarlett 2i2 + SM57/SM58 or Zoom H-series as interface), closed-back headphones, 2 LED panels (bi-color) + light stands, tripod/phone mount, wired ethernet, power strips + surge/UPS, drum(s)/hands/pots. |
| **Tier 1 — recommended studio (~€1.5–3k used)** | Audio: 4–6 dynamic drum mics (Shure DMK57-52 or mix of SM57/SM58 + overhead condenser), 8–12ch interface or mixer (Behringer Flow 8 / XR18, Scarlett 18i20), stands + XLR cables, headphones. Video: 2 cameras (Sony ZV-E10 / used DSLR + webcam or 2nd cam), capture card (Cam Link), tripods. Light: 2–3 LED panels + softboxes/umbrellas, bounce/backdrop, gaffer/stands. Room: rug/blankets for acoustics, drum kit + hand drums (djembe, frame drums, shakers), OBS laptop, UPS, small SSD for recordings. |
| **Tier 2 — scale later** | PTZ/second camera + switcher (ATEM Mini), DMX/studio lighting, acoustic treatment, multichannel recording rig, redundant internet (LTE failover), dedicated encoder/streaming box. |

## 5. Location checklist (when HQ lands)

- Upload ≥ 20 Mbps stable, wired ethernet preferred; test 15-min sustained stream.
- Power: enough circuits for lights/computers; UPS for laptop + network.
- Space: ≥ 12×12 ft clear for drums/cameras/lights; room for 2 camera angles.
- Noise: HVAC/street/neighbor noise; ability to drum at 5 PM Mountain; rugs/blankets to tame reflections.
- Light: controllable (no harsh windows behind subject); backdrop wall.
- Safety/storage: trip hazards/cable management; lockable storage for drums/gear.

## 6. Rehearsal runbook (before first public block)

1. Host login → open room (`?drumMode=1`); second device/guest joins link; mobile network join test.
2. Mic levels, raw drum audio check (no AGC/NS), headphones monitor, clipping check.
3. Camera framing (host + drums), lighting/contrast check; screen share once.
4. 10-minute timer; host close/wrap script; fallback plan (audio-only link, restart container, phone bridge).
5. Moderation: lock room, lobby, kick/mute; consent note if recording.
6. After: mark session complete, verify telemetry run/events, attendance, announcement log, tip link (WoS), thank-you email.
7. Repeat a second dry run with a second facilitator/guest before announcing daily blocks.

## 7. Daily block lifecycle (when live)

- **Schedule:** Mon–Fri 5:00 PM America/Denver (10 minutes); confirm when live.
- **T-24h:** announce (email to confirmed subscribers via `/api/drumstr/announce` / MCP `privaflow_session_announce` + Telegram channel + Nostr if key configured + site).
- **T-10m:** reminder.
- **T-5m:** open room; host logs in; guests join.
- **T-0 → T-10m:** live; Host monitors probes/telemetry.
- **Close:** mark session complete, attendance count, thank-you email + Lightning tip link (Wallet of Satoshi address), log tips in `drumstr_tips`.
- **After:** weekly metrics review (subs, attendance, returning, tips, deliverability) in Mission Control.
