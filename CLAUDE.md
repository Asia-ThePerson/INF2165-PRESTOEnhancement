# CLAUDE.md — PRESTO × Union Station prototype (INF2165, Group 9)

You are helping Group 9 build a **clickable, accessible prototype** of an enhancement to the existing **PRESTO app** that is the digital half of our Union Station redesign, *Getting on the Right Track: Redesigning Union Station for neurodivergent travellers*.

It is shown live at the **INF2165 showcase on Wed Dec 2, 2026** (7–12 min pitch/demo, every member presents) and goes into the **final report due Dec 9**.

Read these before writing code, in this order:

1. `docs/01-research-summary.md`: who we design for, what we measured, what we found
2. `docs/02-physical-system.md`: the physical station changes the app must mirror (the "digital twin" rules)
3. `docs/03-product-spec.md`: screens, flows, states, copy
4. `docs/04-design-tokens.md`: colours, type, symbols, patterns (also `data/tokens.json`)
5. `docs/05-accessibility-acceptance.md`: the bar every screen must pass
6. `docs/06-evaluation-plan.md`: how we prove it works (tests are the judge, not you)
7. `docs/07-demo-scenario.md`: the scripted scenario the demo panel plays
8. `data/station.json` and `data/announcements.json`: the single source of truth for every map, list and update

Reference images: `reference/presto-current/` (the real PRESTO app, the visual language to extend) and `reference/figma/` (our physical floor plan). The full research report is `reference/Group9_Research_Report.pdf`.

Figma file (read with the Figma MCP if connected): `ixQL4YzKqTufDQYKcnIj0n`. Pages: `0:1` Journey Spine (PL1), `2:2` Plan pillars (PL2–PL5), `32:412` Pause Points (PA1), `12:2` Sensory map (PV2), `30:2` Photo walkthrough (PV1).

---

## The one idea that governs everything

**The app and the station are one system.** Every thing a rider can see in the station has the same name, colour, symbol and order in the app, and every thing in the app points back to something physical. A rider who learns one learns both.

- Floor lines are named for where they end: **GO = "Trains"**, **UP = "Airport"**, **TTC = "Subway"**. Order never changes: **GO · UP · TTC**.
- Concourse zones: **York** orange circle, **Bay** purple square, **Bremner** magenta hexagon, **Promenade** teal triangle. Zones say *where you are*; lines say *where you are going*.
- Pause Points **A–E** use one pause symbol (two vertical bars). Open to anyone, no disclosure.
- Announcements: whatever the PA says appears on screen within 60 s **and stays** until the train leaves.

`tests/parity.test.ts` enforces this (see evaluation plan). If you add a feature with no physical counterpart, or vice versa, say so in the PR/summary and add it to the parity table in `docs/02-physical-system.md`.

## Hard rules (do not break, even if asked casually)

1. **This is an enhancement to PRESTO, not a new app.** Extend the existing look: white/light-grey surfaces, black card, black full-width buttons, uppercase section labels, back-arrow headers. See `reference/presto-current/`.
2. **Never colour alone.** Every colour carries a word and a symbol (lines) or a name and a shape (zones). Sensory layers use **patterns** (hatch, dots, dashed outline, dark label, Q tile), never a heat map.
3. **No invented data.** Only show measurements from `data/station.json`. Areas we did not observe (VIA, Bay, Bremner) say **"Not observed"**, never blank and never "fine". Sample departures are labelled as samples in demo mode.
4. **No inference about the rider.** No feature guesses that someone is neurodivergent, anxious or disabled. No "accessibility mode". Calm features are ordinary settings open to everyone (Treviranus 2018; Morris 2020).
5. **No location tracking.** "You are here" comes from the rider choosing their zone, scanning a station QR (deep link), or the existing PRESTO tap-on event. No GPS, no Bluetooth beacons.
6. **Calm by default.** No autoplaying motion, no rotating tickers that hide information, no red urgency for countdowns, no sounds unless the rider turned them on. Respect `prefers-reduced-motion` and `prefers-contrast`.
7. **Adds, never replaces.** Copy never implies riders need the app; screens and speakers in the station remain the primary channel.
8. **Plain language.** Short sentences, one instruction per screen, verbs first. Times as "17:42", durations as "about 1 min".

## Stack

- React 18 + TypeScript + Vite. React Router. CSS Modules or vanilla CSS with custom properties generated from `data/tokens.json`. No UI kit that ships its own colours.
- Map is **inline SVG** drawn from `station.json` coordinates (viewBox `0 0 1404 760`, schematic, levels overlaid). Every map element also exists in a text list (the map is never the only way to get the information).
- Rendered inside a 390×844 phone frame on desktop (for the showcase projector), full-screen on a real phone.
- Tests: Vitest + Testing Library + `jest-axe`; Playwright + `@axe-core/playwright` for end-to-end tasks; Lighthouse CI for accessibility score.
- Deploy: static build (Vercel or GitHub Pages) so peers can open it on their phones via QR during the showcase.
- Works offline after first load (service worker or Vite PWA plugin): Union's lower concourse and platforms have unreliable signal.

## Commands (create these)

```
npm run dev          # local
npm run test         # unit + parity + axe
npm run e2e          # Playwright scenario tasks
npm run audit        # Lighthouse a11y + contrast script
npm run build
```

## How to work

- Build in the phases in `KICKOFF_PROMPT.md`. Stop at the end of each phase, run the tests, and report results with real numbers.
- Never mark something done because it looks right. Done = the relevant tests in `docs/06-evaluation-plan.md` pass.
- When the docs disagree with each other, do not pick silently: list the conflict in `docs/OPEN_QUESTIONS.md` (some are already there in `docs/02-physical-system.md` §Open issues).
- Keep components small and named after the physical thing they mirror: `JourneySpineLayer`, `ZoneBadge`, `PausePointCard`, `AnnouncementCard`, `TrackCountdown`.

## Generative AI log (required for submission)

The course requires `[group#]_[tutorial#]_genAI.pdf` summarizing prompts and what we used. After each working session, append to `docs/genai-log.md`: date, the prompt (summarized), what Claude Code produced, and what the team kept, changed or discarded. Keep it factual and short.
