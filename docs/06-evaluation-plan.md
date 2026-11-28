# 06 · Evaluation plan (rubric: "how you evaluated the redesign, and limitations")

Rule: **the builder never grades its own work.** Each claim below has an outside judge: a test, a tool, a measurement, or a person who didn't build it.

## Layer 1 · Does it match the physical system? (Parity test)

`tests/parity.test.ts` loads `station.json`, renders the map, route and updates, and asserts:

- Lines render in order GO, UP, TTC in the map bundle, picker, legend and list. (Shuffle the data order in a fixture; the UI order must not change.)
- Every line segment and end tile has its word visible ("Trains", "Airport", "Subway").
- Every zone render includes name + shape; no zone uses an operator colour token.
- Every Pause Point in data appears on the map, in the list view, and as the nearest card on at least one route step or zone; B shows its smell caveat; status styles match (filled/dashed/outlined).
- Every announcement has text; every audio-capable announcement has the same text on screen.
- Every row of the parity table in `docs/02-physical-system.md` maps to a component that exists (simple registry check).

**Pass:** 100% green.

## Layer 2 · Accessibility (automated + manual)

Everything in `docs/05-accessibility-acceptance.md` §A and §B. **Pass:** 0 axe violations, Lighthouse a11y 100, all contrast checks pass, manual checklist complete with dates.

## Layer 3 · Does it remove the barriers we measured? (Scenario tasks)

Each task is written against one observed barrier, run as a Playwright e2e test (functional pass/fail) **and** with 3+ peers at the showcase or in a pilot (timed, think-aloud, no help).

| Task | Barrier it tests | E2E pass | Human measure |
|---|---|---|---|
| T1 "You just got off Line 1. Find which way to the GO trains." | Sign overload | Reaches route step 1 with GO highlighted in ≤ 3 taps | Time, taps, errors, confidence 1–5 |
| T2 "Your train's platform just changed. What track now?" (headphones on, sound off) | Audio-only updates | Changed track visible on My train card and in feed, with timestamp | Correct answer without audio, time-to-answer |
| T3 "Track isn't posted yet. Where could you wait away from the stairs?" | Crowd surge at track posting | Countdown visible; Pause Point C suggested with walk time | Can name C and walk time |
| T4 "It's too loud. Find a quiet place to sit near you." | Quiet space hard to find | Need a pause → nearest PP for current zone in ≤ 2 taps | Time, chooses a PP with seating |
| T5 "Which part of the route is loudest on average?" | Preview / predictability | Sensory → Noise shows Stairs: 77.2–77.6 dBA avg, 97.6 peak (consistently loudest) | Correct answer; can explain pattern without colour |
| T6 Same as T1 using only a screen reader / keyboard | Non-visual access | Completes via List view | Completion yes/no |

**Benchmark against today:** for T1/T2 also note what a rider would have to do today (from our observations: 7–45 sign systems in view; 36 updates not on screen within 60 s). Present this as "before / with redesign" in the pitch, labelled as **prototype tasks, not field results**.

## Layer 4 · Expert review (cheap, credible)

- **Heuristic evaluation** by 2 classmates from other groups using Nielsen's 10 + Cognitive Accessibility guidance (COGA) "objectives" checklist. Log severity 0–4.
- **Colour-vision check**: run the deployed site through a CVD simulator (Chrome DevTools Rendering → Emulate vision deficiencies) and screenshot each mode for the appendix.
- **SME questions** (from Exhibit 8; Jutta Treviranus / Metrolinx Accessibility Advisory Committee): five sensory layers too many? Countdown pressure? Headphone feed default all or my trip? Vinyl on heritage floors?

## What we will say about limitations (honest list for the pitch)

- Not yet tested with neurodivergent travellers; peers and team are not substitutes (Bennett & Rosner 2019). Next: ethics-approved sessions, or via an advocacy group.
- Data from one Monday, York side; Bay/Bremner/VIA "not observed".
- Static, sample announcements; real use needs Metrolinx/TTC real-time feeds, PA-to-text pipeline, and an owner for updates (the 60-s rule depends on operations, not the app).
- Schematic map, not to scale, levels overlaid.
- Depends on having a working phone and the PRESTO app; that's why every feature mirrors something physical and the app "adds, never replaces".
- Colour issues found in our own palette (York vs TTC; GO vs Promenade luminance) remain open for the final design.
- Countdown could add pressure for some riders; it's optional and minutes-only by default.

## Report format

`npm run audit` writes `docs/audit-results.md` with: test counts, axe violations (should be 0), Lighthouse score, contrast table, CVD ΔE table, readability grade per screen, and the manual checklist status. Paste the table into the final report appendix.
