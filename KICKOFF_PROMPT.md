# Kickoff prompt: paste this into Claude Code from the repo root

```
Read CLAUDE.md, then every file in docs/ and data/, and look at the images in reference/. Do not write code yet.

Goal: build a clickable, accessible web prototype of "At Union", an enhancement inside the existing PRESTO app that is the digital twin of Group 9's physical Union Station redesign for neurodivergent travellers. It will be demoed live at our INF2165 showcase on Dec 2 and must prove three things: riders always know where they are and where their line goes (same names, colours, symbols and order as the floor lines and zone wraps), they never miss a track or platform change without listening for the PA, and they can find a quiet Pause Point without disclosing anything.

Before building, reply with:
1. A one-paragraph summary of the system in your own words, so I can check you understood the physical/digital parity idea.
2. Every conflict or gap you found across the docs and data (start from docs/02-physical-system.md "Open issues") written into docs/OPEN_QUESTIONS.md. Don't resolve them silently.
3. The component list and folder structure you'll use, named after the physical things they mirror.
Then wait for my go-ahead.

Build in phases. At the end of each phase, run the tests, paste the real numbers (tests passed, axe violations, Lighthouse score), commit, append to docs/genai-log.md, and stop for review.

Phase 1 · Foundations. Vite + React + TS. Generate CSS variables from data/tokens.json. Typed loaders for station.json and announcements.json. Write tests/parity.test.ts, scripts/contrast.ts, scripts/cvd.ts and scripts/readability.ts FIRST, so they fail before the UI exists.
Phase 2 · PRESTO shell. Recreate the Card Details screen and the Notifications screen closely enough to read as PRESTO (see reference/presto-current), with the new "AT UNION STATION" section and the new notification group. Phone frame 390×844 on desktop.
Phase 3 · Union hub and Map. Header with zone chip, three tabs, first-open intro, SVG map from station.json: Journey Spine lines in fixed order with words, J tile, end tiles, zones with shapes, Pause Points by status, calm lines, sensory pattern layers, bottom sheets, and an equivalent List view.
Phase 4 · My route. Destination picker (Trains · Airport · Subway), route overview, one-decision-per-screen steps from data, nearest Pause Point card, route-changed banner, QR deep links.
Phase 5 · Updates. My train card with Standby → countdown (minutes) → track → platform change, persistent feed with announced/shown timestamps and the "Not shown on station screens" info-gap state, My train filter, language picker, opt-in "Listen to station announcements" via Web Speech API, correct live regions. "Need a pause?" sheet and full-screen staff card.
Phase 6 · Demo mode. /demo presenter panel that plays docs/07-demo-scenario.md step by step, with reset and the "station screen not updated" toggle. Offline support. Deploy as a static site.
Phase 7 · Evaluation. Playwright scenario tasks T1–T6 from docs/06-evaluation-plan.md, axe on every route and state, Lighthouse CI, and `npm run audit` writing docs/audit-results.md. Then do a self-critique only AFTER the tools have run: list what failed and fix it.

Hard targets (treat as reachable): 0 axe violations on every route and state; Lighthouse accessibility 100; every text pair ≥ 4.5:1; all copy at reading grade ≤ 8; every task T1–T6 passes with keyboard only; nothing on screen moves, rotates or disappears on a timer; works offline after first load; no measurement on screen that isn't in data/station.json.

What counts as done: the parity test, unit tests, axe, Lighthouse and the Playwright tasks all pass, and docs/audit-results.md shows the numbers. If a target is missed, report the real number and why. Don't round up.
```

## Short follow-up prompts you'll likely need

- "Use the Figma MCP: call get_design_context on node 1:7 (Journey Spine floor plan) and 12:3 (sensory map, all layers) in file ixQL4YzKqTufDQYKcnIj0n, and update data/tokens.json and the SVG patterns to match the exact fills. List every change."
- "Run the deployed site through Chrome's vision-deficiency emulation for each mode, screenshot the Map with all layers on, and save them to docs/cvd/. Tell me any place where two things become indistinguishable without their label."
- "Swap zone-york to a candidate amber and rerun scripts/cvd.ts; show the before/after ΔE table against line-ttc and line-go."
- "Write the alt text and a 100-word plain-language description of each demo screen for our slides."
