# Drumstr

**10 minutes. Every day. After work. A global community drumming on Bitcoin. Nostr-native. Open source.**

## 🪘 Join a Drum Block

**Live:** https://dfe.org/drumstr

Pick a time above, click "Join Room", and drum with us!

- **Free to join** — every Drum Block is free
- **Optional tip** — tip facilitators directly via Lightning (sliding scale: 0 sats → ∞), pass sats forward to the gift pool, or claim first sats if you're new
- **No signup** — join anonymously via Nostr or just click the link
- **10 minutes** — intentionally short for daily engagement
- **Every day** — at 5:00 PM Mountain Time (4 PM PST / 7 PM EST), Mon-Fri

---

## 📖 Documentation

- **[Vision](docs/VISION.md)** — What we're building and why
- **[Roadmap](docs/ROADMAP.md)** — 90-day plan and milestones
- **[Architecture](docs/ARCHITECTURE.md)** — How the platform works
- **[FAQ](docs/FAQ.md)** — Common questions answered
- **[Launch Readiness Plan](docs/LAUNCH-READINESS-PLAN.md)** — Building Drumstr (solo mode)

---

## 🤝 How to Contribute

### For Developers
- Review the codebase
- Contribute features
- Fix bugs
- See [good first issues](https://github.com/drumstr/drumstr/issues?label=good+first+issue)

### For Designers
- Logo feedback
- Brand guidelines
- UI/UX improvements
- Visual assets

### For Facilitators
- Facilitate a Drum Block
- Tips go directly to your own Lightning address (no hidden cut)
- Email us or open an issue

### For Community
- Join a Drum Block
- Engage in [Discussions](https://github.com/drumstr/drumstr/discussions)
- Share ideas
- Help shape the roadmap

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

---

## 🎯 What is Drumstr?

Drumstr is a **community-owned platform** for real-time, on-demand facilitated drumming sessions.

### Core Values
- **Community-driven** — not a VC-funded startup
- **Open source** — CC0 1.0 Universal (public domain) — fork and build your own, no permission needed
- **Bitcoin-native** — Lightning Network for payments, self-custodial
- **Nostr-native** — decentralized identity, no surveillance
- **Transparent** — direct facilitator tips, separate DFE sustain + gift pool, public roadmap

### How It Works
1. **Join a Block** — Click room link at 5:00 PM MT, Mon-Fri
2. **Drum Together** — 10 minutes of collective drumming
3. **Optional Tip** — Support the facilitator directly on Lightning (sliding scale), or pass sats forward to the gift pool
4. **Come Back** — Do it again tomorrow

---

## 🛠 Tech Stack (Future)

| Component | Tech | Purpose |
|-----------|------|---------|
| Backend | Node.js + Express + PostgreSQL | API, user auth, event management |
| Frontend | React / Next.js | Web app (desktop + mobile web) |
| Mobile | React Native + Expo | Native iOS + Android app |
| Payments | Lightning addresses / LNURL + ledger (MoneyDevKit deferred to Phase 2) | Sliding-scale tips, direct facilitator support, gift pool, sponsor-funded first sats |
| A/V | MiroTalk SFU + HiveTalk | Real-time video/audio, Nostr integration |
| Identity | Nostr (NIP-07, NIP-98) | Decentralized auth, no passwords |
| Relay | nostr-rs-relay | Self-hosted Nostr relay at relay.drumstr.app |

---

## 📊 Current Status

🚀 **Pre-Alpha (MVP Phase 0)**

- ✅ Landing page live (dfe.org/drumstr)
- ✅ Daily Drum Blocks launching
- ✅ GitHub repo open for contributions
- ✅ Waitlist + public landing live (drumstr.drumfreeexperience.org)
- 🔜 Payment rails: interim free Lightning address + direct facilitator tips + gift pool + first-sats grants (see `mission-control/docs/PAYMENT-STRATEGY.md`)
- 🔜 Automated splits / MoneyDevKit (Phase 2, explicit 80/20 covenant only if adopted)
- 🔜 Web app (React, full auth)
- 🔜 Mobile app (Expo)
- 🔜 Backend API (Node.js + PostgreSQL)

**[See full roadmap](docs/ROADMAP.md)**

---

## 📜 License

CC0 1.0 Universal — public domain. Copy, modify, distribute, even commercially, with zero restriction and zero requirement to credit.

---

**Come drum with us. ⚡🪘**

Follow us on [Nostr](https://nostr.com) | Star us on [GitHub](https://github.com/drumstr/drumstr) | Join us [live](https://dfe.org/drumstr)
