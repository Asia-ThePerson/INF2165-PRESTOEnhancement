# 03 · Product spec: "At Union" inside PRESTO

## Goal

A rider moving between TTC Line 1, GO trains and UP Express at Union can, **inside the PRESTO app they already use**, (1) see where they are and where their line goes, using the same names, colours and symbols as the floor and columns; (2) never miss a track or platform change, without listening for the PA; and (3) find a quiet place to pause, without disclosing anything.

Non-goals: trip planning across the network, live crowd prediction, payments changes, a separate accessibility app, indoor positioning.

## Where it lives in PRESTO (entry points)

Match the existing PRESTO patterns in `reference/presto-current/`.

1. **Card Details → new section "AT UNION STATION"** between *Customize Quick Actions* and *PRESTO FUNDS*. Same card style as "PRESTO IN GOOGLE WALLET": icon, two lines of text, one black full-width button **"OPEN UNION GUIDE"**. Text: "Station map, your train's updates and quiet places to pause, in the same colours as the floor lines."
2. **Tap-on prompt.** The existing *Travel Updates* notification ("Notify you when you tap on, or tap off") gains, when the tap-on is at Union: "You tapped on at Union. Open the Union guide?" No location permission needed; it reuses an event PRESTO already has.
3. **Station QR codes** (PV1 Entry C, zone pylons) deep-link into the guide at the right zone/step: `/union?zone=york`, `/union/route/ttc-to-go?step=1`.
4. **Quick Actions** (existing "Customize Quick Actions") can add "Union guide".
5. **Notifications screen** (existing) gains a "AT UNION STATION" group: *Track posting* (toggle + "how early": 2/4/6 min slider styled like the existing Low Balance slider), *Platform and track changes*, *Listen to station announcements*.

## Union hub structure

Header: "← Union Station" + zone chip "You are in **York ● Orange**" (tap to change). Three tabs, bottom segmented control, labels with icons:

1. **Map** (default)
2. **My route**
3. **Updates** (badge with count of unread updates for "My train")

Plus a persistent small action **"Need a pause?"** in the header that opens the nearest Pause Point and the staff card.

### First open (once, skippable, 3 screens max)

1. "Union has floor lines. Follow your colour." Shows the three bands GO · UP · TTC with words.
2. "Columns tell you where you are." Shows the four zone badges.
3. "Pause Points are open seats in quieter spots. Anyone can use them." + "Where are you now?" zone picker (or "Not in the station yet").

Store completion in localStorage (wrapped in try/catch). Never re-show unless asked from Settings.

---

## Screen 1 · Map

- SVG schematic from `station.json` (viewBox 0 0 1404 760), pinch/zoom and pan, plus **+ / − / reset** buttons (gestures are never the only way).
- Layer control "Show:" as toggle chips, multi-select: **Floor lines** (on), **Zones** (on), **Pause Points** (on), **Sensory** (off; opens sub-chips *Noise · Crowds · Signs · Info gaps · Quiet* and a time filter *AM peak · Off-peak · PM peak*).
- "You are here" = the selected zone's outline thickens and its badge pins; no dot pretending to be GPS.
- Tapping any element opens a bottom sheet: zone (name, symbol, what's there), decision point (measurements with date/time, "Not observed" if none), Pause Point (card), line end tile.
- **"List view" toggle** top-right: the same content as an ordered, headed list (Zones → Decision points with measurements → Pause Points → Lines). This is the screen-reader-first path, and it's useful for everyone.
- Legend drawer: patterns explained in words ("Diagonal hatch = loud, peaks over 85 dBA"), and the note: "Measured Monday Oct 26, 2026 on two routes. Areas marked 'Not observed' have no data."

## Screen 2 · My route

1. "Where are you going?" three big buttons, fixed order, each with the colour band + word + operator:
   - **Trains** · GO
   - **Airport** · UP Express
   - **Subway** · TTC Line 1
2. "Where are you starting?" defaults to the current zone; otherwise list.
3. Route overview (from PV1): N steps, total walk, photo date, chips for known conditions ("Crowded at PM peak · Loud at the stairs"), "Pause Points on this route: A B C", **Start**.
4. Step screen (one decision point per screen): progress "Step 3 of 5" + bar, photo (or "Photo to be added"), title, **one** instruction sentence, "Look for:" sign close-up, "Your line: follow **GO · Trains** to the junction tile J", condition chip, **Nearest Pause Point** card, **Back / Next** (Next becomes **Done**). No timers. No auto-advance.
5. If `routes[].steps[].changed` is set: "Route changed · [date]" banner at the top of that step with the new instruction.

Routes in data: `ttc-to-go` (5 steps, from PV1), `go-to-up` (from Trip 2: GO platform → York Concourse → Promenade → West Wing → SkyWalk → UP; mark steps without photos). `to-ttc` can be the reverse of `ttc-to-go` with a note "Reverse of observed route".

## Screen 3 · Updates (the QR page + PL3/PL4/PL5)

- **My train card** (if the rider picked a train, or chose one from the list): "Lakeshore West · 17:42 · Sample" → status line:
  - Before commit: "Track: **Standby**. Tracks post about 10 min before departure."
  - After commit: "Track posts in **about 4 min**" (minutes only; optional seconds in settings). Below: "The stairs get busy after posting. You could wait at **C · by GO Tickets**, under 1 min from the stairs." with "Show on map".
  - Posted: "**Track 7** · Stairs at York ● Orange". Big, persistent.
  - Changed: card gets a heavy outline + "**Platform change.** Now Track 7 (was Track 9)." Stays until departure.
- **Feed**: last 60 min, newest first. Each `AnnouncementCard`: pictogram + type word (Track · Platform change · Delay · Service), line, text, "Announced 17:31 · On screens 17:31" (the 60-s rule, shown honestly; if `shownAt` is null in data, "Not shown on station screens" in the info-gap style, which demonstrates the barrier we measured).
- Filter chips: **All · My train**. Language picker at top: English, Français, Español, 中文 (prototype: English full, others for the demo strings in `announcements.json`; untranslated strings fall back to English with a note).
- **Listen** row: "Listen to station announcements" toggle → when on, new announcements are spoken (Web Speech API) and "Playing now: …" text shows. Options: Only my trip; Play through: Headphones / Hearing aid (prototype: label only).
- Screen-reader: new announcements go to a **polite** live region; a platform change for My train is **assertive**, once.

## "Need a pause?" sheet

- Nearest Pause Point to the current zone (precomputed `nearestPausePoint` per zone/decision point), walk time, seating, staff in sight, measured dBA, "Show calm line on map".
- **Staff card**: full-screen, large text, high contrast: "**I need a quiet route.** Please point me to the nearest Pause Point." Small line: "You don't need to explain anything else." Mentions the **Sunflower** pin as an option, never as a requirement.
- Never routes to security. Never asks why.

## Settings (inside hub, plus mirrored in PRESTO Notifications)

Track countdown on/off and lead time · Show seconds · Listen to announcements · Only my trip · Language · Reduce motion (follows OS by default) · Text size follows OS · Replay intro · About this design (research basis, team, limitations, "This is a student prototype. Not affiliated with Metrolinx or PRESTO.").

## Copy rules

- Name lines by destination word first: "Trains (GO)", not "GO Transit Lakeshore Corridor".
- One instruction per sentence. Avoid "please be advised", "kindly". No exclamation marks.
- Times "17:42". Durations "about 1 min", "under 1 min".
- Uncertainty is stated: "Standby", "approximate", "Not observed", "Sample".

## States to build for every data-driven component

Loading (skeleton only if > 1 s, see loaders rule) · Empty ("No updates for your train in the last 60 min.") · Offline ("Showing updates from 17:31. You're offline.") · Error (never blames the rider; offers retry) · Not observed.

## Demo mode

`/demo` opens a presenter panel (desktop only, separate window/tab) that drives the phone view through `docs/07-demo-scenario.md`: next event, reset, jump to time, toggle "station screen not updated" to show the audio-only gap. Everything in demo mode shows a small "Demo · sample times" tag.
