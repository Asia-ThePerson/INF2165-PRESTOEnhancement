# 05 · Accessibility acceptance criteria

The rubric gives 2 points for accessibility and our whole project is about it, so the bar is high and **checked by tools and people, not by the builder's opinion.**

## Target

**WCAG 2.2 AA, zero automated violations**, plus the cognitive and sensory criteria below, which come from our research (and from W3C's *Making Content Usable for People with Cognitive and Learning Disabilities* and PAS 6463).

## A. Automated (must pass in CI)

- [ ] `jest-axe`: 0 violations on every screen component and every state (empty/offline/error/changed).
- [ ] `@axe-core/playwright`: 0 violations on every route in the e2e run, including with the sensory layer and bottom sheets open.
- [ ] Lighthouse accessibility = 100 on `/union`, `/union/route/ttc-to-go?step=3`, `/union/updates`.
- [ ] `scripts/contrast.ts`: every text/background pair in tokens ≥ 4.5:1 (≥ 3:1 for large text and non-text UI like line bands and outlines). Fails the build otherwise.
- [ ] `scripts/cvd.ts`: simulates protanopia/deuteranopia/tritanopia on token pairs that appear **adjacent** (line vs line, line vs zone) and reports ΔE; any pair < 10 must also differ by label/shape on screen (assert in parity test).

## B. Manual checks (record results in `docs/audit-results.md` with date and who)

- [ ] **Keyboard only**: every action reachable, logical order, visible focus, no trap; bottom sheets trap focus and return it on close; Esc closes.
- [ ] **Screen reader** (VoiceOver iOS + one desktop reader): map has `role="img"` with a summary + the List view is announced as the equivalent; every line, zone and Pause Point has an accessible name that includes its word/name, not its colour ("York zone, circle", not "orange area").
- [ ] **Zoom 200% and 400% reflow** at 320 CSS px wide: no horizontal scroll except the map canvas itself.
- [ ] **OS text size** largest setting: no clipped text on buttons or cards.
- [ ] **Greyscale** (OS filter): every piece of map information still readable.
- [ ] **Reduced motion** on: no animation.
- [ ] **No sound** unless "Listen" was turned on.

## C. Cognitive and sensory criteria (from our findings)

| # | Criterion | Why (our evidence) | Check |
|---|---|---|---|
| C1 | One decision per screen in Route mode | Sign overload in 10/10 sessions | Count primary actions per step = 1 (+Back) |
| C2 | Information never rotates or disappears on a timer | Older rider lost her stop on a rotating screen | grep for setInterval/auto-advance in UI; e2e waits 2 min and asserts content unchanged |
| C3 | Updates persist until departure | ADHD riders miss one-time audio | e2e: posted track still visible after 3 later announcements |
| C4 | Every audio item has text; text never requires audio | 36 audio-only updates | parity test on announcement fields |
| C5 | No colour-only meaning | Colour-blind GO/TTC confusion | parity test: every line/zone render includes text label |
| C6 | No urgency styling on countdown (no red, no flashing, minutes by default) | SME question: could countdown add pressure? | visual review + token lint |
| C7 | Uncertainty stated, never hidden | Missing info causes distress (Metrolinx 2023) | "Standby", "approximate", "Not observed" strings present where data null |
| C8 | Help without disclosure | Sunflower only works if staff notice | Staff card copy review; no form fields asking why |
| C9 | No inference about the rider; no "accessibility mode" | Morris 2020; Treviranus 2018 | code review: no profiling, all features in default UI |
| C10 | Plain language, grade ≤ 8 | Cognitive load under time pressure | `scripts/readability.ts` on all copy strings (Flesch-Kincaid) |
| C11 | Predictable layout: hub tabs and header never move | Autistic riders need predictability | snapshot tests of layout skeleton |
| C12 | Calm visual density: ≤ 1 accent colour per screen besides line/zone colours; no images that flash | Bright LED ads were a sensory barrier | visual review |

## D. Showcase presentation accessibility (not code, but the rubric scores it)

- Slides: ≥ 24pt body, 4.5:1 contrast, no colour-only charts (reuse the pattern legend), alt text on every image, reading order checked, captions on any video (the prototype demo recording too), describe the demo out loud as it happens ("I'm tapping Trains").
- Share the deployed prototype URL and an accessible PDF of slides before the talk.
- Avoid strobing/fast transitions; warn before any audio playback in the demo.
