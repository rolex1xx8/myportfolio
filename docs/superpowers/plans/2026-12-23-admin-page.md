# Admin Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A key-locked `/admin` page to add, edit and delete `MyProjects` documents.

**Architecture:** `main.tsx` renders a lazy-loaded `Admin` instead of `App` when the path is `/admin`. Firebase Auth does the unlock; Firestore rules (console) enforce access.

**Tech Stack:** React 18, TypeScript, Firebase 10 (`firebase/auth`, `firebase/firestore`), Tailwind.

**Spec:** `docs/superpowers/specs/2026-12-23-admin-page-design.md`

## Global Constraints
- No new packages. Do not read or edit any `.env` file.
- Admin email constant: `admin@portfolio.local`. No key, password or UID in the code.
- No link to `/admin` anywhere.
- No test suite in this repo: verify with `npm run lint`, `npm run build` and the manual checks below.
- The working tree already has unrelated uncommitted changes. Stage only the files named in the task; commit only if the user asks.

## Review Focus
- Tech input like `react, , vite,` saves `["react","vite"]`.
- Failed save or delete (rules, offline): error shown, form input kept.
- Double-click on Save creates one document, not two.
- Refresh or trailing slash (`/admin/`) still opens the admin page.
- The mouse pointer is visible on `/admin` (the home page uses a custom cursor).

### Task 1: Admin page

**Files:**
- Create: `src/components/Admin.tsx`
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: `app`, `db` from `src/utils/firebase.ts`; `ProjectItem` from `src/data/projectsData.ts`.
- Produces: default export `Admin: React.FC`.

- [ ] **Step 1:** In `main.tsx`, render `Admin` (via `React.lazy` + `Suspense`) when `window.location.pathname.replace(/\/$/, "") === "/admin"`, otherwise `App`.
- [ ] **Step 2:** In `Admin.tsx`, key form: `getAuth(app)`, `setPersistence(auth, browserSessionPersistence)`, `signInWithEmailAndPassword(auth, ADMIN_EMAIL, key)`, `onAuthStateChanged`. Password input with a label. Sign out button.
- [ ] **Step 3:** List with `getDocs(collection(db, "MyProjects"))`. One form for add (`addDoc`) and edit (`updateDoc`). Delete uses `window.confirm` naming the project, then `deleteDoc`. Reload the list after each write.
- [ ] **Step 4:** All fields `required` and trimmed; `uri` is `type="url"`. Tech: `split(",").map(s => s.trim()).filter(Boolean)`, at least one; show the known keys from `Projects.tsx` `TECH_ICON_MAP` as a hint. Disable buttons while a write is pending. Show errors in a `role="alert"` element.
- [ ] **Step 5:** Run `npm run lint` and `npm run build`. Expected: both pass.

### Task 2: Contact form limits and docs

**Files:**
- Modify: `src/components/EmailForm.tsx`, `AGENTS.md`

- [ ] **Step 1:** Add `maxLength` 200 / 320 / 10000 to the name, email and description fields, matching the rules. Confirm `Input` and `TextArea` pass it through.
- [ ] **Step 2:** In `AGENTS.md`, add the `/admin` page and that writes to `MyProjects` need the admin sign-in.
- [ ] **Step 3:** Run `npm run lint` and `npm run build`. Expected: both pass.

## Manual checks (after console setup)
- [ ] Wrong key shows an error; right key opens the list.
- [ ] Add, edit and delete a test project; the home page reflects each.
- [ ] Contact form still submits.
- [ ] Rules Playground: signed-out write to `MyProjects` and read of `MyRequestData` are both denied.
