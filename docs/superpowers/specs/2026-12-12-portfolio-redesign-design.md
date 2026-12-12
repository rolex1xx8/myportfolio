# Portfolio redesign — design (approved 2026-12-12)

## Intent
Restyle the whole portfolio to match `md-references/design` (opening screen, text rotator, eye-follow CTA, floating tiles, new section layouts) so it feels premium and distinctive, while content and working features stay as they are today.

## Goals
- Port the reference components into `src/` (not copy the folder over it).
- Palette = brief: `--color-midnight-teal #0B3048`, `--color-soft-pearl #F2F0E9`, `--color-neon-lime #B9F12F` as CSS variables; replace the reference's `#F4F4F4` / `#101010`. Roughly 60/30/10.
- Keep: all current copy, links, section ids/hash nav (`#home #about #project #reviews #experience #approach #contact`), Firestore `MyProjects` fetch (`Projects.tsx`), and the contact form submission (Firestore `MyRequestData` + Google Sheet / thank-you email from commit 4cbb8c8), current `public/` assets.
- Reference features to add: OpeningScreen, AnimatedTextRotator, EyeFollowButton, FloatTiles, redesigned Navbar/Hero/About/Projects/Reviews/Experience/Approach/Footer.

## Non-goals / anti-goals
- No new copy, metrics, testimonials or skills; no rewording.
- No removal of Firestore fetching (static `projectsData` only as an offline fallback if the fetch fails, with current data as source).
- No weakening of the form; do not copy the reference `EmailForm.tsx` over ours — restyle ours.
- No long blocking preloader; no framework migration.

## Constraints
- Stack stays React 18 + Vite + Tailwind + Framer Motion. Add `gsap`/`aos` only if a ported component needs them.
- `tsc` strict, ESLint zero warnings, mobile/touch + reduced-motion fallbacks, keep heavy effects light.

## Approaches
1. **Port component-by-component, re-tokenising colours (chosen).** Safest for content and functionality.
2. Copy the design folder wholesale — fastest, but overwrites form/Firestore logic and uses the wrong palette.
3. Restyle existing components in place without the new interactions — misses the reference.

## Verification
`npm run lint`, `npm run build`, run dev and check each section at 1440/768/390; diff visible text against current site.
