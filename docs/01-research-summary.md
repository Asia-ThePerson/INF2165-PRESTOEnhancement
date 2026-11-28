# 01 · Research summary (what the prototype is built on)

Source: Group 9 Research Report, Oct 28, 2026 (`reference/Group9_Research_Report.pdf`), plus Figma annotations. Group: Asia Apostol, Teina Cheng, Amy Cui, Kim Do, Leslie Lee. Instructor: Prof. Priyank Chandra.

## Community and stance

- **Neurodivergent travellers**, focused on **autistic** and **ADHD** riders, who face overlapping barriers across the whole journey (Bolic Baric et al., 2024). About 1 in 50 Canadian children and youth (1–17) are diagnosed autistic; 68.7% of them have another long-term condition, most often ADHD or anxiety (PHAC, 2022).
- **Social model of disability** (Shakespeare, 2017; Doyle, 2020): the barriers are Union's noise, crowding and signage, not the rider. The design changes the station and what it tells riders; it does not train or fix riders.
- **Intersectionality** (Ben-Moshe & Magaña, 2014): conditions stack; riders with neuropsychiatric disabilities rely more on transit and often cannot avoid peak hours (Berg & Ihlström, 2022, cited in Bolic Baric et al., 2024); agencies tend to blame individual staff "bad apples" rather than fix systems (Solomon & Buliung, 2025). A visible police presence was observed at Point 1 at PM peak, so help features must not route riders to security.

## Needs by condition (Exhibit 5) → what the app must do

| Condition | Main challenge | Need | Design tension | App implication |
|---|---|---|---|---|
| Autism | Sudden loud noise, crowds hard to leave | Predictable routes, clear exit path, quiet place | Announcements that help ADHD riders can be the noise that overwhelms autistic riders | Announcements are **visual-first**; audio only if the rider opts in, through their own headphones |
| ADHD | Missing reroutes and platform changes under time pressure | Updates that **stay visible**, not one-time audio | More screens add visual clutter | Updates persist until the train leaves; filter to "My train"; one update in focus at a time |
| Sensory processing (all) | Noise, bright LED ads, unwanted touch | Quieter routes, less glare, personal space | Headphones block noise but also block audio-only updates | Headphone feed of the PA; quiet route; Pause Points |
| Anxiety (often co-occurring) | Uncertainty when information is missing | Real-time updates, help without full disclosure | Sunflower pin only works if staff notice | Track countdown ("Standby" until known); "I need a quiet route" staff card |

## Method

- **Structured field observation**, Monday Oct 26, 2026. Trip 1: TTC Line 1 → GO trains through 4 decision points (Points 1–4), midday off-peak and PM peak. Trip 2: GO → UP Express (Point 5), AM peak and off-peak. 10 fifteen-minute sessions × 2 observers = 20 logs.
- Barrier **thresholds set before the first visit** (Exhibit 2):

| Factor | Tool | Barrier threshold |
|---|---|---|
| Noise | NIOSH SLM app, two phones | Avg > 70 dBA, or any peak > 85 dBA |
| Crowding | People in a 4 × 4 m zone each minute, and every 15 s for 2 min after a track posts | > 1 person/m², or no clear path (Fruin Level E) |
| Sign styles | 360° photos, two coders by system (GO, TTC, VIA, UP, PATH, temporary) | > 3 sign systems in view, or contradictions |
| Audio only | Every PA logged; second observer checks nearest screen | Track/delay/platform update not on a screen within 60 s |
| Quiet space | Seated spots < 60 dBA, timed walk | None within a 5-min walk (tracks post ~10 min before departure) |

- **Secondary research** 2023–2026; **reflexive thematic analysis** (Braun & Clarke, 2006) of notes, rider reviews and social posts; themes confirmed only when both literature and observation supported them.

## Findings (use these numbers verbatim in the UI and demo)

- Every session crossed ≥ 2 thresholds: **32 of 50** possible flags.
- **Sign styles: 10/10 sessions.** 7 to **45** sign systems in view; most at York Concourse, PM peak. More signs did not make the station easier to understand. An older rider couldn't tell which train was hers because her stop kept rotating on the screen; a tourist didn't know which screens to watch.
- **Crowding: 9/10 sessions.** Peak **242 people in the 16 m² zone (15.1/m²)** on the Promenade at PM peak; **124** at York Concourse right after GO departures were announced; two PM sessions had no clear path. Surges come in bursts with bus arrivals, train arrivals and **track postings**.
- **Noise: peak > 85 dBA in 6/10** sessions, up to **100.5 dBA** (Promenade, even off-peak); average > 70 dBA in only 3. The strain is **spikes**, not steady volume. The stairs (Point 4) were consistently the loudest.
- **Audio only: 4/10 sessions, 36 updates** with no matching screen in 60 s. Concentrated at the stairs (8 off-peak, 15 PM peak) and the SkyWalk, which has **no screens** (5 at AM peak). York boards: 8 off-peak.
- **Quiet space: never crossed the 5-min threshold** (every point had one within 3 min) **but** riders had to push through crowds to reach them, some had no seating, and none were marked. The problem is **finding and trusting** quiet space, not its absence.
- Most-affected location: **Point 4, stairs to platform.**

## Constraints

- **Heritage:** National Historic Site since 1975: no paint or fixings on protected stone; physical items must be removable.
- **Ten wayfinding standards** already in use by GO, TTC, VIA, UP (WB62, 2025). Adding an eleventh is the failure mode.
- **Policy gaps:** DOPS applies only to new or redeveloped spaces; Rec. 68 frames acoustics only for blind/low-vision riders; Metrolinx reviewed PAS 6463 with no plans to adopt; O. Reg. 191/11 requires audible + visual announcements only for information access; no crowding threshold or crowd-level info policy; AODA has no "place legibility" (Leger, 2025).
- **Volume:** design must still work at 242 people in 16 m².

## Course concepts to cite in the app's "About this design" screen and the pitch

- Treviranus (2018), inclusive design: one system for everyone, no segregated "accessible" version.
- Wobbrock et al. (2011) ability-based design; Mack et al. (2021): change the environment, not the person.
- Morris (2020): design for error and overtrust; don't infer disability.
- Bennett & Keyes (2019) / Bennett & Rosner (2019): empathy is not a substitute for disabled people's input; ask "should this exist?"
- PAS 6463 (BSI, 2022): lower sensory and cognitive demand; preview unfamiliar environments.
- DOPS Rec. 10: pre-visit photo descriptions (not adopted).
- Game Accessibility Guidelines: remind of the current objective; no information by colour alone.

## Limitations we must state (rubric: "limitations of your redesign")

- No interviews: **no first-hand input from neurodivergent travellers yet.** Most of the team is neurodivergent; that informs but does not replace participants.
- One Monday, York side only. Bay, Bremner, VIA not observed.
- Evidence base mostly outside Toronto (Sweden, UK, Japan).
- A barrier's presence ≠ how a person experiences it.
- Reviews and posts skew toward frustrated writers.
- Construction closures on observation day; some sessions started up to 40 min late.
- Prototype data is schematic and static; real integration needs Metrolinx/TTC feeds and agreements.
