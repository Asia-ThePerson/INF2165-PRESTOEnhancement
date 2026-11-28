# 07 · Demo scenario (drives `/demo` and the showcase pitch)

A 7–12 minute pitch where every member has a role. The prototype part is ~4 minutes, driven from the `/demo` presenter panel so nobody has to wait for real time. All times are **samples** and labelled "Demo · sample times".

## Persona (composite, stated as such)

"Sam" is an ADHD and autistic commuter coming off TTC Line 1 at PM peak to catch the **Lakeshore West 17:42** GO train. Wears noise-cancelling headphones. Composite built from our literature and observations, **not a real participant**. Say this out loud.

## Event timeline (in `data/announcements.json > demoScenario`)

| Clock | Event | Physical twin shown on slide | App behaviour |
|---|---|---|---|
| 17:28 | Sam taps on at Union (TTC exit, Point 1) | Floor bundle at TTC Line 1 entrance | Notification "You tapped on at Union. Open the Union guide?" → hub opens, zone = Promenade ▲ |
| 17:29 | Sam picks **Trains · GO** | Floor lines GO · UP · TTC | Map highlights GO line; route overview: 5 steps, Pause Points A B C |
| 17:30 | Step 2 Promenade | Promenade teal wrap on pylon | Chip "Busy at the PM peak"; nearest PP B with smell caveat |
| 17:31 | PA: "Lakeshore West 17:42, track posting in about 4 minutes" | Board with "Track in 4:00" | My train card: "Track posts in about 4 min"; suggestion "Wait at C · by GO Tickets" |
| 17:32 | Sam opens "Need a pause?" | Pause Point C seat + symbol | Calm line to C on map; staff card shown briefly |
| 17:35 | Track posted: Track 9 | Board + overhead sign at J | Card: "Track 9 · stairs at York ●"; polite live region |
| 17:37 | PA only (station screen not updated): "Platform change, Lakeshore West now Track 7" | Concourse screen mock with timestamp | Presenter toggles "screen not updated": feed shows announcement with **"Not shown on station screens"** info-gap label, then the app shows it anyway. My train card: **Platform change. Now Track 7 (was 9)**; assertive announcement once; if Listen is on, spoken through headphones |
| 17:38 | Step 4 stairs | York stairs illustration (end tile "GO ends here") | Chip "Loud at the stairs"; Next → Done |
| — | Sensory map peek | Printed sensory map | Toggle Noise: stairs consistently loudest (avg 77.2–77.6 dBA); Promenade peak 100.5 dBA; "Not observed" on Bay |

## Suggested pitch structure and roles (adjust names)

1. **User group and barrier, why** (≈1.5 min): neurodivergent travellers; four stacked barriers with our numbers (32/50 flags; 45 sign systems; 242 people; 100.5 dBA; 36 audio-only updates).
2. **Background** (≈1.5 min): social model; Leger 2025 place legibility; PAS 6463; policy gaps (DOPS, Rec. 68, PAS 6463 not adopted); Treviranus.
3. **Redesign, physical** (≈2 min): Journey Spine, zones, Pause Points, visual-first announcements, countdown.
4. **Redesign, digital in PRESTO: live demo** (≈3–4 min): the timeline above.
5. **Evaluation and limitations** (≈2 min): parity test, axe/Lighthouse results, scenario tasks with peers, CVD check (including our own palette issues), honest limits, next steps.

Accessibility of the pitch itself: narrate every tap, captions if pre-recorded, slides shared in advance, warn before audio.
