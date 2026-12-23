# Aniket Saha — Personal Portfolio

A single-page developer portfolio built with React, TypeScript, Vite, and Tailwind CSS, backed by Firebase Firestore and deployed to Firebase Hosting.

## Live Site

<https://aniket-s-portfolio-409ab.web.app/>

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS 3
- **Motion & 3D:** Framer Motion, GSAP, AOS, Three.js / React Three Fiber, Cobe
- **UI & Icons:** Radix UI (Hover Card, Label), Tabler Icons
- **Routing:** React Router (hash-based section navigation)
- **Backend & Hosting:** Firebase (Firestore, Auth, Analytics, Hosting)

## Features & Sections

- **Opening Screen & Hero** (`#home`) — animated intro reveal and hero showcase
- **About Grid** (`#about`) — interactive bento grid with a 3D Cobe globe and scrolling highlights
- **Career Circuit** (`#education`) — education and career timeline
- **Projects** (`#project`) — dynamically loaded from Firestore (`MyProjects`) with tech-stack icons mapped in `src/data/techIcons.ts`
- **Client Reviews** (`#reviews`) — infinite marquee of testimonials
- **Experience** (`#experience`) — experience cards with animated moving borders
- **Approach** (`#approach`) — WebGL shader reveal cards
- **Contact & Footer** (`#contact`) — contact form writing submissions to Firestore (`MyRequestData`)
- **Admin Panel** (`/admin`) — lazy-loaded, Firebase Auth-protected interface for creating, editing, and deleting projects

## Project Structure

```text
public/               Static assets, favicons, manifest, tech stack SVGs
src/
  main.tsx            App entry (HashRouter + lazy /admin route)
  App.tsx             Section layout and hash-scroll handler
  index.css           Design tokens, typography, and global utilities
  components/         Page sections (Hero, AboutGrid, Projects, Admin, etc.)
  components/ui/      Presentational & animation primitives grouped by section
  data/               Static data and tech-icon mappings
  utils/              Firebase setup, cn() helper, and motion presets
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (exposed on LAN via `--host`) |
| `npm run build` | Type-check (`tsc -b`) and build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint with `--max-warnings 0` |
| `npm run deploy` | Build (`predeploy`) and deploy to Firebase Hosting |

## Local Development

```bash
npm install
npm run dev
```

Before deploying or committing changes, run:

```bash
npm run lint
npm run build
```

## Notes

- Static tech icons live in `public/*.svg` and are registered in `src/data/techIcons.ts`.
- Firestore security rules are managed in the Firebase console (not stored in this repository); `database.rules.json` locks down Realtime Database.
