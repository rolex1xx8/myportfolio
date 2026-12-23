# Request Journey: short design

## Intent
Let visitors play with how a request moves through a system, so they see engineering judgement instead of reading a claim. Audience: recruiters and freelance clients (assumed).

## Approaches
| Approach | Trade-off |
|---|---|
| **A. Guided simulation (chosen)** | Clear and fast, no backend. Illustrative, not live. |
| B. Build the system | Most playful. Much more work, harder for non-technical visitors. |
| C. Real database read | Real timing. No cache or traffic to play with, uses Firebase quota. |

## Placement
New section `id="journey"`, light background, between the skills (`AboutGrid`) and `Projects`.

## What the visitor sees
- Heading: **What happens when you click "Buy"?**
- Small label: "A simulation, not live data"
- Path: Browser → API → Cache → Database (stacked top to bottom on phones)
- Controls: Cache (On / Off), Traffic (Low / Busy / Spike), **Send request**
- One line of result text under the path

## Rules
Requests are dots: Low 1, Busy 5, Spike 15. With the cache on, the product is already saved in it.

| Cache | Traffic | What happens | Result text |
|---|---|---|---|
| On | Any | Dots turn back at the cache | "The cache already had the answer. The database wasn't touched." |
| Off | Low | Dot reaches the database and returns | "The database answered. Fine for one visitor." |
| Off | Busy | All dots reach the database | "Every request hits the database. It's coping, for now." |
| Off | Spike | Dots queue at the database, which is highlighted | "The database is backed up and people are waiting. Try turning the cache on." |

- Starts with cache off and traffic low.
- Changing a control resets the run. Send is disabled while a run is playing.
- No timings or performance numbers.

## Accessibility
- Real buttons with `aria-pressed`, visible focus, keyboard usable.
- Result text is announced (`aria-live="polite"`).
- Reduced motion: no moving dots; the path used is highlighted and the result shows at once.

## Build
- One component, `src/components/RequestJourney.tsx`, added in `App.tsx`.
- Existing colours, Tailwind and Framer Motion. No new dependencies, no network calls.
- Nothing animates until the visitor clicks.

## Not included
Menu link, sound, extra components such as a load balancer (approach B), the skill-to-projects filter.

## Done when
Lint and build pass; all six cache/traffic combinations show the right text; no sideways scrolling at 390px wide; works by keyboard and with reduced motion.
