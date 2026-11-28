# At Union · a PRESTO enhancement for Union Station

**INF2165 Group 9 · *Getting on the Right Track: Redesigning Union Station for neurodivergent travellers***

A clickable, accessible web prototype of **"At Union"**, a Union Station guide inside the PRESTO app.
It is the digital half of a station redesign: the app and the station are one system, so every line,
zone and Pause Point has the same name, colour, symbol and order in both.

> Student prototype. Not affiliated with Metrolinx or PRESTO. All departure times are demo samples.

---

## What it helps with

Our field observations at Union (Monday Oct 26, 2026, two routes, 10 sessions) found 32 of 50
possible barrier flags: up to 45 sign systems in view, 242 people in a 16 m² zone, noise peaks of
100.5 dBA, and 36 track or platform updates that were only spoken on the PA. The prototype focuses
on the three issues autistic riders named most: **noise, crowding and sudden changes**.

| Need | In the app | In the station |
|---|---|---|
| Know where you are and where your line goes | Map with zones and the floor lines (all lines by default, only your line while navigating, filter by line), List view | Journey Spine: GO · UP · TTC floor lines from the TTC entrance to junction J, the York stairs and the SkyWalk; colour-coded zones on column wraps (name + shape + colour); overhead signs repeat the badges |
| Never miss a track or platform change | Updates timeline (Standby → about 4 min → Track 9 → Track 7), red "Track 7 · changed" tab, lock-screen live update, optional spoken announcements | Every PA update on the nearest screen within 60 s, staying until the train leaves; track countdown on departure boards |
| Find a quiet place without explaining yourself | Need a pause?, What would help? → Help nearby | Pause Points A–E in one quiet blue, a quiet path on the floor that branches off the floor lines, staff in sight where possible |
| Preview the trip | Photo walkthrough, Steps 1–5, route-changed pop-up | QR sign at the TTC exit opens the guide at that step |

## Try it

The site opens on a start screen with two modes. In both, every screen in the phone works when you tap it.

- **Presentation** (for the showcase): the app plus a **Station events** panel. Play Sam's 17:28 → 17:37
  trip one event at a time (tap-on, track posts soon, Track 9, platform change, then construction at
  Step 4). Presenter options: whether the station screen caught the change, and the phone lock screen.
  Nothing plays by itself.
- **Try it yourself** (for classmates): the app plus shortcuts to Home, Map, Union guide, Route, Updates
  and Pause Points. Sam's trip is paused at 17:37, after the platform change, so every feature has content.
- **On a phone** the panels open from a small button in the corner (Events or Go to).
- **Links:** `#/start` start screen, `#/present` Presentation, `#/try` Try it yourself (use this for the
  showcase QR code). Station deep links such as `#/union?zone=york` open Try it yourself.

Sam is a composite persona built from our research, not a real participant.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
npm run typecheck
```

## Deploy on Render

This repo includes a Render Blueprint (`render.yaml`).

1. In Render, choose **New → Blueprint** and select this repository.
2. Render builds with `npm ci && npm run build` and publishes `dist/` as a free static site.
3. Share the `onrender.com` link, or make it a QR code for the showcase.

(Or **New → Static Site** with build command `npm ci && npm run build` and publish directory `dist`.)

## Project structure

```
src/
  data/                 station.json, announcements.json, tokens.json (single source of truth)
  data.ts               helpers: line order, zones, Pause Points, demo clock
  store.tsx             app state; rider settings persist in localStorage
  router.ts             hash routing (works on any static host)
  components/
    ui.tsx              ZoneBadge, LineBadge, PauseTile, StatusTag, Sheet, TabBar, …
    StationMap.tsx      inline SVG map drawn from station.json coordinates
    DemoPanel.tsx       start screen, mode bar, Station events (Presentation), feature shortcuts (Try it yourself)
  screens/              Home, Map + List, Route + Steps, Updates, Help, Settings
docs/                   research summary, physical system, spec, tokens, accessibility, evaluation, demo script
data/                   original data files (copied into src/data)
reference/              current PRESTO screens, floor plan render, research report
```

Edit the JSON in `src/data/`, not the components. The app never shows a measurement that is not in
`station.json`; areas we did not observe say "Not observed".

## Design rules the prototype follows

- An enhancement to PRESTO, not a new app: PRESTO's surfaces, black buttons and section labels.
- Never colour alone: every colour carries a word and a symbol or a name and a shape. Sensory layers use patterns, never a heat map.
- No location tracking: "you are here" comes from choosing a zone, a station QR code, or the PRESTO tap-on.
- No inference about the rider and no "accessibility mode". Calm features are ordinary settings.
- Calm by default: nothing moves or plays on its own; sound only if Listen is turned on; follows reduced-motion and dark-mode settings.
- Adds to the station's screens and speakers, never replaces them.

## Photos

Add the Oct 26 walkthrough photos to `public/photos/` as `step1_photo.jpg` … `step5_photo.jpg`.
Until then each step shows "Photo to be added".

## Status

- Manual axe-core check on 13 screens (Nov 28): 0 violations. No console errors; no horizontal scroll at 390 px.
- Not set up yet: automated tests (parity test, jest-axe, Playwright tasks, Lighthouse CI) and offline support.
- Open questions are tracked in [`docs/OPEN_QUESTIONS.md`](docs/OPEN_QUESTIONS.md).

## Team

INF2165 Group 9: Asia Apostol, Teina Cheng, Amy Cui, Kim Do, Leslie Lee.
SME feedback from Rhonda Solomon, Samantha Leger and Anna Pyrtchenkov (Nov 2026).

Figma: designs, clickable prototype and final physical designs live in the team's Figma file.
