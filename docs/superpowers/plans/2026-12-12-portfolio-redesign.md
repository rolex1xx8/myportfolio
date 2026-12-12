# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the portfolio to the layout/interactions in `md-references/design` using the brief's teal/pearl/lime palette, keeping all current copy, Firestore project fetch and the contact form submission.

**Architecture:** Port reference components into `src/` one section at a time, replacing every colour with CSS-variable tokens. Existing data/logic code (`Projects` fetch + `techIcons`, `EmailForm` submit, `firebase.ts`) is kept verbatim; only markup/classes change. Reference files are read-only inputs.

**Tech Stack:** React 18, TypeScript strict, Vite 5, Tailwind 3, Framer Motion (existing). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-12-portfolio-redesign-design.md` (brief: `md-references/design/Aniket_Saha_Portfolio_Redesign_Antigravity_Brief.md`)

## Global Constraints

- Palette only: `--color-midnight-teal: #0B3048`, `--color-soft-pearl: #F2F0E9`, `--color-neon-lime: #B9F12F`. No `#F4F4F4`, `#101010`, blue, orange, pink, or raw hex in components (use tokens/Tailwind aliases `teal`, `pearl`, `lime`).
- Text on lime = teal; lime never used for body paragraphs. Dark ~60%, pearl ~30%, lime ~10%.
- Copy, links, section ids (`home about project reviews experience approach contact`), section order, Navbar labels: unchanged.
- Keep: `getDocs(collection(db,"MyProjects"))` in `Projects.tsx`, `techIcons()`, `addDoc(collection(db,"MyRequestData"))` + `VITE_SHEETS_WEBHOOK_URL` webhook in `EmailForm.tsx`, `src/utils/firebase.ts`. Do not read `.env.local`.
- `npm run lint` (zero warnings) and `npm run build` must pass; unused vars fail the build.
- Every animation honours `useReducedMotion`; no hover-only info on touch; no new always-running heavy animation.

## Calls made (not in the spec; flag to user)
- Skip the reference `OpeningScreen` (GSAP + 986-line `PushCharacter3D`), `AnimatedTextRotatorVF`, and `ExtrafazantCursor`: the brief forbids a blocking preloader and heavy 3D. Hero shows content immediately with `AnimatedTextRotator`. So no `gsap`/`aos` dependency.
- Skip the reference's static `fallbackProjects`; the current site has none and Firestore is the source.

## Review Focus

- Firestore fetch fails/returns empty → Projects renders without crash (empty state, no layout break).
- Contact form: empty/invalid email, double-click submit, webhook missing → same behaviour as today (status UI, no duplicate writes).
- Hash nav to every section id still scrolls after the new sticky/hidden Navbar (offset not covering headings).
- `prefers-reduced-motion` → rotator shows static text, tiles/button don't track pointer.
- 360px width: hero rotator wraps with no horizontal overflow; tiles become grid.

---

### Task 1: Design tokens and app shell

**Files:** Modify `src/index.css`, `tailwind.config.ts`, `src/App.tsx`

**Interfaces:** Produces CSS vars `--color-midnight-teal|soft-pearl|neon-lime` and Tailwind colours `teal`, `pearl`, `lime` (extend `theme.extend.colors`; keep existing `primary`/`secondary` unless unused after port); utility classes `.heading-xl`, `.section-pad` copied from reference `index.css` but retokenised.

- [ ] **Step 1:** Add the three variables to `:root` (plus the `--color-page-*`/`--color-text-*` aliases from the brief); copy the reference `index.css` typography/utility classes, dropping blue/orange/pink vars; keep current font imports and scrollbar-colour set to teal/pearl.
- [ ] **Step 2:** Map `teal`, `pearl`, `lime` in `tailwind.config.ts` to the CSS vars; keep existing animations/keyframes.
- [ ] **Step 3:** `App.tsx`: wrapper `bg-teal text-pearl selection:bg-lime selection:text-teal`; keep `ScrollToSection` and section order (no OpeningScreen/cursor/AOS).
- [ ] **Step 4:** Run `npm run build`. Expected: PASS. Run `grep -rn "F4F4F4\|101010\|FF5F04\|FF77CD\|0038FF" src` → no output.
- [ ] **Step 5:** Commit `style: add teal/pearl/lime design tokens`.

### Task 2: Interaction primitives

**Files:** Create `src/components/ui/AnimatedTextRotator.tsx`, `ui/EyeFollowButton.tsx`, `ui/FloatTiles.tsx` (port from `md-references/design/src/components/ui/`, same names/props).

**Interfaces:** Produces `AnimatedTextRotator({ phrases… })`, `EyeFollowButton({ label, href… })`, `FloatTiles({ skills: SkillTileItem[]; className? })` — keep the reference prop shapes (read the `*Props` interfaces first).

- [ ] **Step 1:** Copy the three files; replace all hex/Tailwind arbitrary colours with `teal/pearl/lime` tokens.
- [ ] **Step 2:** Confirm each uses `useReducedMotion` to disable tracking/rotation, and that `EyeFollowButton` renders an `<a>`/`<button>` with the label as accessible name and no pointer-events on the eye. Fix if not.
- [ ] **Step 3:** `npm run lint && npm run build`. Expected: PASS (unused exports are fine).
- [ ] **Step 4:** Commit `feat: add rotator, eye-follow button, float tiles`.

### Task 3: Navbar and Hero

**Files:** Modify `src/components/Navbar.tsx`, `src/components/Hero.tsx` (reference versions as layout guide).

**Interfaces:** Consumes Task 2 primitives. Navbar keeps current labels and `#hash` links; Hero keeps current name/headline/subcopy/CTA text and destination.

- [ ] **Step 1:** List current visible strings in both files (`grep -n '>[^<{]\+<\|"[A-Z]' …`) and save to the scratchpad as the inventory for Task 8.
- [ ] **Step 2:** Restyle Navbar (teal bar, pearl text, lime active/hover, mobile menu with open/close, Esc to close, focus visible); Hero: use `AnimatedTextRotator` only with phrases already present in current Hero copy (if one phrase, static); wrap the existing primary CTA in `EyeFollowButton` with unchanged label/href.
- [ ] **Step 3:** Run `npm run dev`, check `#home` at 1440/768/390, nav click scrolls to each section with heading visible.
- [ ] **Step 4:** Lint + build; commit `style: redesign navbar and hero`.

### Task 4: About (Tech Expertise) and Reviews

**Files:** Modify `src/components/AboutGrid.tsx`, `src/components/ClientReview.tsx` (+ `ui/aboutgrid/*`, `ui/clientreview/*` class colours only).

**Interfaces:** Consumes `FloatTiles`. Skills passed to `FloatTiles` are the exact existing skill strings from current `AboutGrid.tsx`; no additions/ratings.

- [ ] **Step 1:** Record current strings (bio, skills, review text) for the inventory.
- [ ] **Step 2:** Apply reference layout (pearl About section, `FloatTiles` for the existing tech list; keep `GlobeCard` if present today); retokenise Reviews, preserving text/order and the moving-cards component.
- [ ] **Step 3:** Check mobile (360/390): tiles become a grid, no overflow. Lint + build; commit `style: redesign about and reviews`.

### Task 5: Projects

**Files:** Modify `src/components/Projects.tsx`.

**Interfaces:** Keep `export default function Projects()`, the `getDocs` effect, `techIcons(techs: string[])` and the per-project fields (`title`, `description`, `uri`, `cover`, `tech`) unchanged.

- [ ] **Step 1:** Change only JSX/classes: reference card grid (cover image focus, title + link visible without hover, tech via existing `AnimatedTooltip`/`techIcons`), retokenised. Empty `projects` renders the section heading with no cards.
- [ ] **Step 2:** In dev, confirm projects load from Firestore with correct order, covers and links; verify a failed fetch (offline in devtools) doesn't crash.
- [ ] **Step 3:** Lint + build; commit `style: redesign projects`.

### Task 6: Experience and Approach

**Files:** Modify `src/components/ExperienceCard.tsx`, `src/components/ApprochCard.tsx` (+ `ui/approachcard/*`, `ui/experiencecard/*` class colours).

- [ ] **Step 1:** Record strings (roles, dates, descriptions, card titles) for the inventory.
- [ ] **Step 2:** Restyle to the reference layout with tokens; keep ids `experience`/`approach`, text and order; keep `CanvasRevealEffect` only if already used, and not always-running on mobile.
- [ ] **Step 3:** Lint + build; commit `style: redesign experience and approach`.

### Task 7: Contact form and Footer

**Files:** Modify `src/components/Footer.tsx`, `src/components/EmailForm.tsx`, `src/components/ui/emailform/{Input,TextArea,Label}.tsx`.

**Interfaces:** `EmailForm` logic (state, `Status`, `addDoc` to `MyRequestData`, webhook call, success/error messages) is untouched; Footer keeps id `contact`, social links and text.

- [ ] **Step 1:** Restyle inputs/labels/button/status colours to tokens (success shown with text, not colour alone). Do not copy the reference `EmailForm.tsx`.
- [ ] **Step 2:** Check label `htmlFor` matches input ids; submit once with valid data in dev → success message shown, and a doc appears in `MyRequestData` (ask the user before writing real data; otherwise verify only the sending/disabled state and error path).
- [ ] **Step 3:** Lint + build; commit `style: redesign contact form and footer`.

### Task 8: Verification

- [ ] **Step 1:** Compare each section's visible text to the Task 3/4/6 inventories and the pre-change `git show HEAD:src/components/<file>`; any difference is reverted unless purely markup.
- [ ] **Step 2:** `grep -rn "#[0-9A-Fa-f]\{6\}" src/components` → only token definitions remain (index.css), none in components.
- [ ] **Step 3:** `npm run lint && npm run build` → both PASS.
- [ ] **Step 4:** Dev server screenshots/inspection at 1440, 768, 430, 390, 360: no horizontal scroll; keyboard Tab through nav, CTA, form; reduced-motion on.
- [ ] **Step 5:** Report results; do not stage `.firebase/hosting.*.cache`.
