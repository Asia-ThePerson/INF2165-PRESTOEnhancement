# 02 · The physical system and its digital twin

The station redesign has three pillars. **Preview** (before arriving), **Plan** (finding your way), **Pause** (recovering). Each physical element below has a digital counterpart inside PRESTO. The parity table at the end is enforced by `tests/parity.test.ts`.

---

## PL1 · Journey Spine floor lines (owner: Asia)

**Physical:** three matte anti-slip vinyl bands (~150 mm, cream edge, solid colour, no stripes) on the lower-concourse floor, removable, never on heritage surfaces. They run as one bundle from the TTC Line 1 entrance, along the Front St Promenade, to the York stairs and the SkyWalk. Plus one **dotted grey calm line** to Pause Points.

Rules (copy into code comments where relevant):
1. **Three lines at most.** VIA keeps its own signs; exits keep their overhead signs.
2. **Order never changes: GO, UP, TTC.** Blue always sits between green and red (the pair colour-blind riders confuse).
3. **Never colour alone:** each line carries a word and a symbol at each junction and about every 10 m.
4. Lines stop before tactile strips and stair edges; nothing on stair treads. Each line ends at an **end tile** naming what's ahead ("GO ends here · Tracks 8–15", "UP ends here", "TTC ends here").
5. The **overhead sign at the junction (J)** repeats the same badges for when crowds hide the floor.
6. Operator colours go on lines only; zone colours avoid them.

- **J = junction tile** above the York stairs: the one true decision point on both observed trips. Lines stop at it, it shows all three badges with arrows, and they restart on the far side.
- Repeated "this way" signs come down; identification, decision-point, emergency and regulatory signs stay.
- Precedents: Seoul floor transfer strips and "Safe Road" strips; MTA Jay St–MetroTech trial; TTC 2025 Wayfinding Strategy.
- Limitations: crowds hide floor lines at peak (so overhead signs stay), strong floor contrast can read as a step/hole (so moderate contrast), not tested with neurodivergent riders.

**Digital twin:** `JourneySpineLayer` on the Union map draws the same three lines, same order, same end tiles and J tile, from `station.json > lines`. Route mode asks "Where are you going?" with exactly three answers: **Trains (GO) · Airport (UP) · Subway (TTC)**. Picking one highlights that line and dims the other two (never hides them; other riders' lines are still landmarks).

## PL2 · Colour-zoned concourses (owner: Amy)

**Physical:** each concourse gets one colour, one symbol, one name on floor strips, column wraps and existing pylons. York = orange circle; Bay = purple square; Bremner = magenta hexagon; Front St Promenade = teal triangle. VIA Concourse and SkyWalk keep operator signs and are not zoned. Elevator buttons get labels for what's on each floor (replacing bare G/B1/B2; today one floor is "Level 00", "G" and "C2" at once).

**Digital twin:** `ZoneBadge` (shape + name + colour), zone outlines on the map, and the **"I'm in…" picker**: the rider tells the app where they are by choosing the zone they can see on the column wrap. This replaces GPS. Every announcement card and screen header shows "You are in York ● Orange" exactly like the concourse screens in PL3.

## PL3 · Visual-first announcements (owner: Amy)

**Physical:** every track, delay or platform update spoken over the PA appears on the **nearest screen within 60 s** and stays until the train leaves or a new announcement replaces it. Screen shows a zone header, a pictogram, the update in large text (e.g. "Platform change. Lakeshore West 17:42. Now Track 7."), **timestamps for announced and shown**, a QR code to the last 60 min of announcements, and a bottom bar with the last three.

**Digital twin:** the **Updates** tab in the Union hub = the QR page, built into PRESTO: last 60 min, newest first, type + line + time, filter **"My train"**, language picker (English, French, Spanish, Chinese). In the app the "Earlier" list is **static and scrollable, never auto-rotating** (rotation is the barrier the older rider hit).

## PL4 · Track countdown (owner: Amy)

**Physical:** departure boards add "Track in 4:00" in the Platform column once dispatch commits to a time (until then "Standby"), a note "Stairs get busy after posting", and a footer that tracks post about 10 min before departure.

**Digital twin:** `TrackCountdown` on the "My train" card + optional notification "Track posts in about 4 min. The stairs get crowded once it posts." paired with the nearest Pause Point ("Wait at C · by GO Tickets · under 1 min from the stairs"). Neutral styling, no red, no ticking seconds by default (minutes only; seconds optional). SME question carried into the app: *could a countdown add pressure?* → the setting can be turned off and the default is minutes-only.

## PL5 · Announcements to your headphones (owner: Amy)

**Physical:** station PA routed to the rider's phone.

**Digital twin:** setting **"Listen to station announcements"**, with Language, **Only my trip**, Play through (headphones / hearing aid), and "Playing now" text that matches the concourse screen. In the prototype, play via Web Speech API or pre-recorded clips, only after the rider turns it on. Every audio item has its text on screen.

## PA1 · Pause Points (owner: TBD per team)

**Physical:** open, low-stimulation seating with one seat design and one pause symbol, in the quieter spots found on both trips. Open to anyone; within sight of station/customer-service staff where possible (preference, not condition), **not** relying on security. Design target: each stays **< 60 dBA** peak and off-peak. Chosen over enclosed booths as lower-risk and heritage-friendly (TfL Ealing Broadway calm-space trial got mixed reactions; evidence on sensory rooms is thin).

| ID | Where | Status | Walk | Notes |
|---|---|---|---|---|
| A | Front & Bay entrance, near the Golden Bull | Proposed | ~0.5 min from TTC exit | Informal seating, little foot traffic. Security guard at peak; no staff off-peak |
| B | Bay St side entrance, off the Promenade | **Under assessment** | 0.5–1 min | Ledges riders already sit on; **strong smell** is a sensory barrier |
| C | York Concourse, near GO Tickets and customer service | Proposed | < 1 min from boards, ~1 min from stairs | Staff in sight; last stop before Point 4 |
| D | West Wing, near the SkyWalk | Proposed | ~3 min (longest) | Seating was removed; restore it. Serves GO→UP |
| E | Great Hall | **Existing quiet zone** | — | No new seating needed |

Riders find them **without new signs**: calm floor line, pause symbol on existing column wraps/pylons, walkthrough steps, sensory map, and the staff card phrase **"I need a quiet route"**.

**Digital twin:** `PausePointCard` on every route step and the map; markers styled by status (filled = proposed, dashed = under assessment, outlined = existing). B always shows its smell caveat. Card shows walk time, seating yes/no, staff in sight yes/no, measured dBA.

## PV1 · Photo walkthrough (owner: TBD)

**Physical/web:** a step-by-step photo guide, one decision point per screen, Back/Next at the rider's pace. Three doors in: Union website "Plan your transfer", GO Union Station page Accessibility section, and a **QR sign at Point 1** that opens the guide at that step. Overview shows 5 steps, photo date, peak warnings, Pause Points on the route. A **"Route changed · [date]"** banner appears when construction changes a step; Metrolinx's 7-day construction notice triggers a photo retake. Ownership proposal: City of Toronto holds the single copy.

Steps (TTC Line 1 → GO): 1 TTC Line 1 exit ("Follow the GO signs on the exit doors and cross the Front Street Promenade"; look for ↑ UP · GO · VIA · PATH above the exit doors) → 2 Front St Promenade ("Look for the GO / York Concourse signs on the other side"; chip "Busy at the PM peak") → 3 York Concourse boards ("Find your GO platform on the departure boards"; chip "Lots of signs and screens here") → 4 Stairs to platform ("Follow the signs to your platform and head down the stairs"; chip "Loud at the stairs") → 5 GO train platform ("You've reached your platform").

**Digital twin:** the same guide renders inside PRESTO's Union hub as **Route mode**, from the same `station.json > routes`. A station QR deep-links to `/union/route/ttc-to-go?step=1`. Photos: use the team's Oct 26 photos if added to `public/photos/`; otherwise a neutral placeholder that says "Photo to be added" (never a stock photo of another station).

## PV2 · Sensory map (owner: Asia)

**Physical/print:** printable + online map of what the station *feels like* on the two observed trips. Five layers: **Noise** (peaks > 85 dBA, diagonal hatch), **Crowds** (> 1 person/m², dots), **Signs** (> 3 systems in view, dashed outline), **Info gaps** (audio-only, dark label), **Quiet spots** (Q tile). Marked zones at measured points, **not a heat map** (five readings can't support one). Every label states the measurement and when it was taken. Unobserved areas say "not observed".

**Digital twin:** `SensoryLayer` toggles on the Union map ("Show: All · Noise · Crowds · Signs · Info gaps · Quiet spots"), each with a time-of-day filter (AM peak / Off-peak / PM peak) where data exists, plus a **"What it feels like" list view** with the same content as text.

---

## Parity table (enforced by test)

| Physical element | Digital counterpart | Data key |
|---|---|---|
| GO / UP / TTC floor lines, fixed order | `JourneySpineLayer`, destination picker | `lines[]` |
| End tiles | End-tile labels on map + last route step | `lines[].endTile` |
| Junction tile J + overhead sign | J marker; route step "At J, follow ___" | `junction` |
| Calm line | Dotted grey path to each Pause Point | `calmLines[]` |
| Zone floor strips / column wraps | `ZoneBadge`, zone outlines, "I'm in…" picker | `zones[]` |
| Elevator floor labels | Level names in map legend | `levels[]` |
| Concourse screen (visual-first) | Updates feed + announcement card | `announcements` |
| QR to earlier announcements | Updates tab (same content) | `announcements` |
| Board track countdown | `TrackCountdown` + notification | `announcements[].trackPostsAt` |
| PA to headphones | "Listen to station announcements" setting | `settings.audio` |
| Pause Point seating + symbol | `PausePointCard`, map markers | `pausePoints[]` |
| Staff card "I need a quiet route" | Full-screen show-to-staff card | `staffCard` |
| QR sign at Point 1 | Deep link `/union/route/ttc-to-go?step=1` | `routes[].steps[].qr` |
| Photo walkthrough | Route mode | `routes[]` |
| Sensory map print | `SensoryLayer` + list view | `decisionPoints[].measurements` |

## Open issues found while preparing this pack (put in `docs/OPEN_QUESTIONS.md`)

1. **York zone orange (#A6553A) vs TTC line red (#A32D2D) are nearly the same colour** (ΔE ≈ 19 normal vision, ≈ 7 with deuteranopia). This breaks PL1 rule 6 / PL2 rule "stay clear of operator colours". Recommend a different York hue (e.g. an amber/ochre) before final; the prototype reads colours from tokens so it's a one-line change.
2. **GO green (#3B6D11) and Promenade teal (#0F6E56) have identical luminance** (contrast ratio 1.00 between them). They're distinguishable in hue (ΔE ≈ 36) but greyscale/low-vision readers lose the difference. The team already flagged "check teal does not read as GO green".
3. **GO vs TTC collapse under deuteranopia** (ΔE ≈ 5). Expected and handled by fixed order + words + symbols; the app must keep labels on every line segment.
4. Pause Point positions differ between PL1 (placeholder P's at West Wing and York) and PA1 (A–E). The pack uses PA1's A–E; C and D are placed where PL1's two P's sit. Confirm on site.
5. PL1 says Pause Point positions are placeholders; PA1 says "confirm exact seat locations on site". Prototype labels them "approximate".
6. **Symbols clash between lines and zones.** PL1's floor illustration gives UP a diamond and TTC a square, but the square is also Bay's zone symbol, and the GO symbol isn't chosen yet (circle = York, triangle = Promenade, hexagon = Bremner are taken). Until the team decides, the prototype uses **text-only GO / UP / TTC badges** for lines (the word is the symbol) and shapes only for zones. Log the decision.
7. Observation sheet (SharePoint xlsx) is not in this pack. Export it to `data/observations.csv` to unlock per-session AM/off-peak/PM sensory views.
