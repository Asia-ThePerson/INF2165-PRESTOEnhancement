# 04 · Design tokens

Machine-readable copy: `data/tokens.json`. Generate CSS custom properties from it; never hard-code a hex in a component.

PRESTO values sampled from the screenshots. Line/zone colours below were **sampled from the Figma PL1 floor plan** (frame `1:7`). Confirm against the Figma fills if you have Figma MCP access (`get_design_context` on node `1:7`), and update tokens.json if any differ.

## PRESTO base (from `reference/presto-current/`)

| Token | Value | Use |
|---|---|---|
| `--presto-ink` | #191919 | Card, primary buttons, headings |
| `--presto-surface` | #EFEFEF | Screen background |
| `--presto-card` | #FFFFFF | Section cards |
| `--presto-text-muted` | #5F5E5A | Secondary text (6.49:1 on white) |
| `--presto-toggle-on` | #218721 | Existing toggle green; settings toggles only |
| `--presto-transfer-bar` | #D63D3D | Existing transfer-window bar. Do not reuse for countdowns |
| radius | 12px card, 0 buttons (PRESTO buttons are square-cornered) | |
| section label | 13–14px, uppercase, letter-spacing 0.04em, semibold | "AT UNION STATION" |

Typeface: the PRESTO screens use a geometric sans similar to Avenir/Avenir Next. Use `"Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif`. Body 16px min, line-height 1.5. Announcement headline 24–28px.

## Service lines (operator colours: lines and line badges ONLY)

| Line | Word | Hex | On white | Badge |
|---|---|---|---|---|
| GO | Trains | #3B6D11 | 6.21:1 | text "GO" (symbol TBD) |
| UP | Airport | #185FA5 | 6.52:1 | text "UP" |
| TTC | Subway | #A32D2D | 7.07:1 | text "TTC" |
| Calm line | — | #5F5E5A, dotted (dash 2 6, round caps) | 6.49:1 | pause symbol |

Order everywhere (map bundle, pickers, legends, lists): **GO, UP, TTC**.

## Concourse zones (shapes + names always)

| Zone | Symbol | Hex (sampled) | On white | Note |
|---|---|---|---|---|
| York | ● circle | #A6553A | 5.27:1 | **Too close to TTC red. Flag.** Candidate swap: amber `#8A5A00` (check) |
| Bay | ■ square | #534AB7 | 6.93:1 | |
| Bremner | ⬢ hexagon | #A64F6B | 5.31:1 | |
| Promenade | ▲ triangle | #0F6E56 | 6.20:1 | Same luminance as GO green |
| VIA, SkyWalk | none | neutral grey outline | | "Keeps its own signs" |

Zone fills on the map: 8–12% tint of the zone colour; outlines 3px solid. Lines sit above zones.

## Sensory patterns (no colour dependence)

| Layer | Pattern | SVG |
|---|---|---|
| Noise (peak > 85 dBA) | Diagonal hatch 45°, 2px stroke, 8px gap, ink at 35% | `<pattern id="hatch">` |
| Crowds (> 1 p/m²) | Dots r=2, 10px grid | `<pattern id="dots">` |
| Signs (> 3 systems) | Dashed outline 6 4 | stroke-dasharray |
| Info gap (audio only) | Dark label: #1A1A1A fill, white text | label component |
| Quiet spot | Q tile: white square, 2px ink border, "Q" | |
| Not observed | Light grey fill + "Not observed" text | |

## Pause Point marker

Rounded square 40×40, pause symbol (two 3×11 bars), letter badge A–E. Status: **filled** ink = proposed; **dashed** border = under assessment (B); **outlined** = existing quiet zone (E).

## Motion

Durations 120 ms (state), 200 ms (sheet), ease-out. Only opacity/transform. Under `prefers-reduced-motion: reduce`, all motion → instant, map zoom snaps. No looping animation anywhere. The existing PRESTO transfer window uses a **red progress bar**; the track countdown deliberately does **not** (neutral ink bar or none).

## Focus and targets

Focus ring 3px #185FA5 + 2px white offset (visible on every surface). Touch targets ≥ 44×44 (WCAG 2.5.8 needs 24; we use 44).
