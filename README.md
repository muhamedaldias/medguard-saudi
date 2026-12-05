<p align="center">
  <a href="https://wadha-uiux.github.io/medguard-saudi/" target="_blank" rel="noopener noreferrer">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/logo-dark.svg">
      <img alt="MedGuard Saudi" src=".github/logo-light.svg" width="400" style="max-width: 100%;">
    </picture>
  </a>
</p>

<h3 align="center">Medication adherence, designed for Saudi patients and their families</h3>

<p align="center">
  <a href="https://github.com/wadha-uiux/medguard-saudi/actions/workflows/ci.yml"><img src="https://github.com/wadha-uiux/medguard-saudi/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://wadha-uiux.github.io/medguard-saudi/"><img src="https://img.shields.io/badge/Live_Demo-wadha--uiux.github.io-0E6B63?logo=github&logoColor=white" alt="Live demo"></a>
  <a href="https://img.shields.io/badge/prototype-educational_only-F2B84B" target="_blank"><img src="https://img.shields.io/badge/prototype-educational_only-F2B84B" alt="Prototype"></a>
</p>

<p align="center">
  <a href="README.ar.md"><b>🇸🇦 النسخة العربية — اقرأ الدليل بالعربية</b></a>
</p>

---

**MedGuard Saudi** is a working prototype of a medication-adherence web app built around one idea: the pharmacy sticker on a medicine box — **a colour, a number, and a symbol** — can carry everything a patient needs. It gives every member of the care circle their own screen: the patient tracks today's doses, the caregiver watches over missed doses, the pharmacist approves and sets limits, and the doctor follows up through consent-gated, read-only access.

- 🚪 **Role-based sign-in** — a Nafath-style login gate routes every visitor to their role's screens only
- ⏱️ **Device-clock dose lifecycle** — a live countdown locks each dose until its time, then locks it out for good one hour late
- 🔔 **Care-side awareness** — missed-dose banners, pre-dose and due-time reminders, cross-tab in real time
- 💊 **PRN limits** — daily caps and minimum intervals for "as-needed" medicines, enforced with an audited override path
- 🩺 **Consent-gated doctor access** — FHIR-style consent with scope, duration and a full audit trail
- 🗣️ **Arabic-first voice assistant** — a persistent ElevenLabs session that survives re-renders, language switches and tab sync
- 🌗 **Bilingual & accessible** — Arabic/English with RTL/LTR, light/dark themes, large touch targets

## Live demo

The site is published via **GitHub Pages**, straight from the `main` branch:

**https://wadha-uiux.github.io/medguard-saudi/**

Pick any role on the login screen — in this prototype **sign-in performs no verification**: any name and any ID are accepted (Saudi national IDs start with `1` for citizens and `2` for residents), and empty fields fall back to the demo persona.

| Role | Demo persona | What they see |
|---|---|---|
| 🧑‍🦱 Patient | Abdullah (PT1) | Today's doses in three periods, live countdowns, reminders, voice assistant |
| 🤝 Caregiver | Noura | Missed-dose banners with "log now" / "remind now", adherence counters |
| 💊 Pharmacist | Reem | Approval queue, side-effect review, PRN limit configuration |
| 🩺 Doctor | Khalid | Consent-gated, read-only patient charts with adherence history |

> **⚠️ Educational prototype.** All data lives in your browser's `localStorage` — nothing is sent to any server, sign-in is simulated, and this is **not** a medical device. Always follow the advice of your own physician or pharmacist.

## Features

| # | Feature | Status |
|---|---|---|
| 1 | Role-based login gate with open Nafath-style sign-in | ✅ Shipped |
| 2 | Medication usage notes under every medicine name | ✅ Shipped |
| 3 | Side-effect review for the pharmacist and caregiver | ✅ Shipped (voice narration pending) |
| 4 | Appointment reminders with map link and attendance follow-up | ✅ Shipped (in-app) |
| 5 | Voice agent can book appointments / request pharmacist prep | ✅ Shipped (in-app actions) |
| 6 | Taken doses fade out of the patient's view | ✅ Shipped |
| 7 | Daily limits for as-needed (PRN) medicines | ✅ Shipped |
| 8 | Caregiver alert when a dose is missed | ✅ Shipped |
| 9 | Arabic-first voice assistant with a persistent session | ✅ Shipped |
| 10 | Doctor access gated by patient consent (FHIR-style) | ✅ Shipped (simulated) |
| 11 | Dose-time engine: period grouping, countdown, lockout | ✅ Shipped |

## Getting started

No build step, no framework, no dependencies — plain HTML/CSS/JS:

```sh
git clone https://github.com/wadha-uiux/medguard-saudi.git
cd medguard-saudi
npx serve .        # or any static file server
```

Then open the printed URL in a browser. Opening `index.html` directly from disk also works for everything except the voice assistant, which needs an internet connection to load the ElevenLabs widget.

## Project structure

```
.
├── index.html            # Single-page shell: one container + the assistant host
├── app.js                # All UI logic: routes, i18n (ar/en), state, sync
├── data.js               # Seed data (patients, meds, logs) + agent ID + data version
├── style.css             # Theming: light/dark, RTL/LTR, sticker colour palette
├── audio/                # Recorded voice clips (m1–m5) explaining the meds
├── docs/                 # Project board and planning notes
├── tests/                # CI checks: translation parity + seed integrity
└── .github/              # Branding assets + CI workflow
```

## How it works

| Concern | Approach |
|---|---|
| Persistence | `localStorage` keyed by `MEDGUARD_DATA_VERSION` — bump the version to migrate seed data |
| Cross-tab sync | `BroadcastChannel("medguard")` — dose actions, consent changes and alerts propagate live |
| Dose timing | Computed from the device clock (`Date.now()`), one shared grace constant across all views |
| Voice assistant | ElevenLabs ConvAI widget hosted in a container outside the re-render zone; teardown = element removal |
| Consent | FHIR R4-style Consent records with scope, period, status transitions and a full audit trail |
| Identity | Prototype sign-in via `sessionStorage` per tab — no real Nafath/IAM integration yet |

## Making changes

- **UI text:** edit the `T` dictionary in `app.js` — the `ar:` and `en:` blocks must stay in sync (CI enforces it).
- **Colours:** the `:root` block at the top of `style.css` — `--brand`, `--bg`, and the sticker palette.
- **Seed data:** edit `data.js`, then **bump `MEDGUARD_DATA_VERSION`** or browsers keep showing the old data.
- **Voice assistant behaviour:** configured in the ElevenLabs dashboard (system prompt), not in code.

## Deployment

The site is published automatically via **GitHub Pages** from the `main` branch (repository root). Every merge into `main` redeploys the site within a couple of minutes — no manual steps required.

> Browser caching can delay the update by up to 10 minutes; a hard refresh (`Ctrl+Shift+R`) shows the latest version immediately.

## Quality checks

CI runs on every push and pull request (`static-checks`, under 20 seconds):

1. **Syntax** — `node --check` over `app.js` and `data.js`
2. **Translation parity** — Arabic/English key sets must match exactly, with no empty values
3. **Seed integrity** — every cross-reference between patients, users, medications, logs and alerts must resolve

## Roadmap

- Real push delivery (Web Push / FCM) for reminders and missed-dose alerts — requires a backend
- Real identity verification (Nafath/IAM) to replace the simulated sign-in
- Server-side enforcement of PRN limits and idempotent dose logging
- A timestamped occurrence model to catch late-night doses near midnight

## Contributing

Issues and pull requests are welcome. Before opening a PR:

1. Keep the Arabic and English translation key sets identical
2. Add seed-consistent data only (unique IDs, resolvable references)
3. Verify your change in a real browser in both languages and both themes

## Team

| [<img src="https://avatars.githubusercontent.com/u/349929104?v=4&s=96" width="88" alt="Wadha" style="border-radius: 50%;">](https://github.com/wadha-uiux) | [<img src="https://avatars.githubusercontent.com/u/296670347?v=4&s=96" width="88" alt="muhamedaldias" style="border-radius: 50%;">](https://github.com/muhamedaldias) | [<img src="https://avatars.githubusercontent.com/u/356302636?v=4&s=96" width="88" alt="Rawan" style="border-radius: 50%;">](https://github.com/Ron-67hu) |
|:---:|:---:|:---:|
| **Wadha** | **Mohamed** | **Rawan** |
| Project owner · [@wadha-uiux](https://github.com/wadha-uiux) | Core contributor · [@muhamedaldias](https://github.com/muhamedaldias) | Contributor · [@Ron-67hu](https://github.com/Ron-67hu) |

<p align="center">
  <a href="README.ar.md"><b>🇸🇦 النسخة العربية — اقرأ الدليل بالعربية</b></a>
</p>

<p align="center">
  Built with care by the MedGuard Saudi team · <a href="https://wadha-uiux.github.io/medguard-saudi/">Live demo</a>
</p>
