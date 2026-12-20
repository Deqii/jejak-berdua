# Issue Tracker: Jejak Berdua

Implementation issue list based on [prd.md](prd.md), [design.md](design.md), and the project implementation plan. Organized by **Milestone** with standardized **Labels** so work can be executed in phases and new issues can be added cleanly over time.

---

## Guide for Adding New Issues

1. **Sequential ID:** Use the format `JB-XXX` continuing from the last number (current last: `JB-021`, next: `JB-022`).
2. **Milestone:** Pick from the milestone table below (`M0` to `M7`, or add `M8+` for future releases).
3. **Standard Labels:**
   - **Type:** `type:setup`, `type:feat`, `type:ui`, `type:security`, `type:a11y`, `type:test`, `type:docs`, `type:bug`
   - **Area:** `area:auth`, `area:map`, `area:media`, `area:ui`, `area:a11y`
   - **Priority:** `priority:must`, `priority:should`, `priority:could`
   - **Release:** `release:v1`, `release:v1.1`, `release:later`

<details>
<summary>Copy-paste template for a new issue</summary>

```markdown
### JB-XXX: Short and clear title
- **Milestone:** M_ - Milestone Name
- **Labels:** `type:...` `area:...` `priority:...` `release:...`
- **Status:** `todo`
- **Description:** Concise 1 to 2 sentence summary of the goal and scope.
- **Done when:** Clear, verifiable completion criteria.
```

</details>

---

## Milestone Index

| Code | Milestone | Target Release | Main Focus |
|---|---|---|---|
| **M0** | Repo Setup and Initial Decisions | v1 | Move prototype into `legacy/` and lock open decisions |
| **M1** | Next.js Foundation, Tokens, Auth, and RLS | v1 | App setup, design tokens, closed login, and allowlist RLS |
| **M2** | Base Map and Place Search | v1 | Leaflet (`ssr: false`), pins and trail line, and Nominatim search |
| **M3** | Core Memory CRUD | v1 | Create, read, update, and delete `Mark` records without photos |
| **M4** | Private Photos, Compression, and UI States | v1 | Client compression, private bucket, signed URLs, and supporting states |
| **M5** | UI Polish, Mascots, Motion, and Accessibility | v1 | SVG assets, responsive layout, 6 v1 animations, and WCAG 2.1 AA audit |
| **M6** | Testing and v1 Deployment | v1 | Cross-browser and mobile testing, RLS checks, and Vercel deploy |
| **M7** | List View and Data Export | v1.1 | Chronological List page, View Transitions, and data backup |

---

## M0 - Repo Setup and Initial Decisions

### JB-001: Move all existing prototype files and folders into `legacy/`
- **Milestone:** M0 - Repo Setup and Initial Decisions
- **Labels:** `type:setup` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Move all existing prototype files and folders (`index.html`, root `*.html` pages, `screens/`, and `assets/`) into a `legacy/` folder to serve strictly as read-only reference (keeping `prd.md`, `design.md`, and `issue.md` at the repo root) before scaffolding the new project.
- **Done when:** All prototype files and folders live inside `legacy/` as reference, the repo root is clean, and no project scaffolding has been mixed with legacy files.

### JB-002: Lock open product and design decisions for v1
- **Milestone:** M0 - Repo Setup and Initial Decisions
- **Labels:** `type:docs` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Confirm the open decisions in `prd.md` Section 16 and `design.md` Section 12: v1 map tile provider, maximum photos per memory, handling repeat visits to the same place, and the desktop-to-mobile breakpoint (`768px`).
- **Done when:** All v1 blocking decisions are documented before feature implementation begins.

---

## M1 - Next.js Foundation, Tokens, Auth, and RLS

### JB-003: Initialize Next.js, Tailwind CSS 4, `jb-*` tokens, and fonts
- **Milestone:** M1 - Next.js Foundation, Tokens, Auth, and RLS
- **Labels:** `type:setup` `area:ui` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** After `JB-001` is complete, scaffold the Next.js project (App Router, TypeScript) at the repo root, configure Tailwind CSS 4 with the `jb-*` `@theme` tokens and fonts (`Fredoka`, `Nunito`, `Caveat`) from `design.md` Section 11, and apply `noindex` metadata across all pages.
- **Done when:** The app runs locally, `jb-*` utility classes compile properly, and all three fonts render as specified.

### JB-004: Database schema (`Mark`, `Photo`, allowlist), private bucket, and RLS
- **Milestone:** M1 - Next.js Foundation, Tokens, Auth, and RLS
- **Labels:** `type:security` `area:auth` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Create the `Mark` and `Photo` tables per `prd.md` Section 9, an allowlist table (such as `allowed_users`) for flexible account management, and a private Storage bucket. Enforce RLS so only authenticated accounts on the allowlist can read, write, or delete.
- **Done when:** Allowlisted accounts can access database records and storage, while non-allowlisted accounts and unauthenticated requests are rejected by RLS.

### JB-005: Sign-in page, route protection, and password recovery
- **Milestone:** M1 - Next.js Foundation, Tokens, Auth, and RLS
- **Labels:** `type:feat` `area:auth` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Build the `/masuk` sign-in page matching `screens/Masuk.html` and `screens/MobileMasuk.html` (email, password, show password toggle, forgot password recovery email, closed sign-up notice) and redirect unauthenticated requests on all other routes to sign in.
- **Done when:** Sign in, sign out, and password recovery work, field errors appear as text below inputs, and private routes are inaccessible without a session.

---

## M2 - Base Map and Place Search

### JB-006: Integrate Leaflet map (`ssr: false`), attribution, custom pins, and trail line
- **Milestone:** M2 - Base Map and Place Search
- **Labels:** `type:feat` `area:map` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Load the Leaflet map via `next/dynamic` with `ssr: false` and keep map attribution clearly visible. Implement custom `L.divIcon` pins (normal, selected, yellow draft) and a dotted `L.polyline` trail ordered by `tanggal_kunjungan`.
- **Done when:** The map renders without `window is not defined` errors, attribution is never hidden behind controls, and the trail line follows visit-date order.

### JB-007: Server route handler for Nominatim search and manual pin fallback
- **Milestone:** M2 - Base Map and Place Search
- **Labels:** `type:feat` `area:map` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Create a server route handler for Nominatim place search with an identifying `User-Agent`, result caching, a 1 request per second limit, and triggers limited to `Enter` or the Search button (no autocomplete). Provide the empty-result state with a button to place a pin on the map manually.
- **Done when:** No requests are sent while typing, results are cached, and empty search results guide the user to manual pin placement.

---

## M3 - Core Memory CRUD

### JB-008: Main map view, dynamic journey summary card, and fit-bounds control
- **Milestone:** M3 - Core Memory CRUD
- **Labels:** `type:feat` `area:map` `priority:should` `release:v1`
- **Status:** `todo`
- **Description:** Connect `Mark` records from Supabase to the main map (`screens/Main.html` and `screens/MobilePeta.html`), compute the journey summary card (place count, photo count, first month, latest place) dynamically from the database, and wire the button to fit all pins in view.
- **Done when:** Summary stats always match live database records and the fit-bounds control frames every pin on the map.

### JB-009: Memory detail panel (desktop side panel and mobile bottom sheet)
- **Milestone:** M3 - Core Memory CRUD
- **Labels:** `type:feat` `area:ui` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Build the memory detail view matching `screens/Detail.html` and `screens/MobileDetail.html` (visit date, photo count, place name, story, author attribution) with a close button and `Esc` key support that returns focus to the opened pin.
- **Done when:** Selecting a pin opens the responsive detail view, displays the creator name accurately, and closes cleanly via button or `Esc`.

### JB-010: Add and Edit memory form (including two-step mobile flow)
- **Milestone:** M3 - Core Memory CRUD
- **Labels:** `type:feat` `area:map` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Build the Add and Edit form (`screens/Tambah.html`) supporting location selection via map tap, dragging the draft pin, or search results. On mobile, split the flow into Step 1 (`screens/MobileTambah1.html`) and Step 2 (`screens/MobileTambah2.html`).
- **Done when:** Coordinates update when dragging the draft pin, required fields show text validation errors, and navigating back from Step 2 on mobile preserves Step 1 location data.

### JB-011: Delete confirmation dialog and memory removal
- **Milestone:** M3 - Core Memory CRUD
- **Labels:** `type:feat` `area:ui` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Implement the delete confirmation dialog (`screens/Keadaan.html` state 2) naming the place and photo count before deleting the `Mark` record from Supabase.
- **Done when:** Deleting always prompts for confirmation, canceling leaves data untouched, and confirming removes the pin from the map and database.

---

## M4 - Private Photos, Compression, and UI States

### JB-012: Client-side photo compression and per-photo upload progress with retry
- **Milestone:** M4 - Private Photos, Compression, and UI States
- **Labels:** `type:feat` `area:media` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Compress selected photos on the client with `browser-image-compression` before uploading to the private Storage bucket. Display per-photo progress (`screens/Keadaan.html` state 3) and a retry action for failed photos only.
- **Done when:** Photos are compressed prior to upload, progress updates per item, and retrying a failed photo does not re-upload already succeeded photos.

### JB-013: Polaroid gallery (signed URLs, lazy loading) and storage cleanup
- **Milestone:** M4 - Private Photos, Compression, and UI States
- **Labels:** `type:feat` `area:media` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Render `Photo` records as tilted polaroids with captions and thumbnail selectors using signed URLs, lazy loading, and clear photo navigation. Ensure deleting a photo or memory also removes its objects from Storage.
- **Done when:** Private photos load securely via signed URLs and no orphaned files remain in the Storage bucket after deletion.

### JB-014: Implement remaining supporting UI states (`screens/Keadaan.html`)
- **Milestone:** M4 - Private Photos, Compression, and UI States
- **Labels:** `type:ui` `area:ui` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Build the remaining states defined in `screens/Keadaan.html`: empty map with mascot and CTA, detail loading skeleton, persistent connection error banner with retry button, and success toast with a link to view the saved memory.
- **Done when:** All 6 states from `screens/Keadaan.html` trigger under the right conditions with Indonesian interface copy matching the prototype.

---

## M5 - UI Polish, Mascots, Motion, and Accessibility

### JB-015: Extract SVG mascot and pin assets and finalize responsive layout
- **Milestone:** M5 - UI Polish, Mascots, Motion, and Accessibility
- **Labels:** `type:ui` `area:ui` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Extract mascot SVGs (`m-pink`, `m-butter`, `m-sad`), pins, and decorative elements from `screens/*.html` into reusable React components. Refine desktop and mobile layouts (including the 72 px bottom navigation bar and 68 px center FAB) using `jb-*` tokens without hard-coded hex values.
- **Done when:** Desktop and mobile views align with `screens/SistemDesain.html` and all styling uses `jb-*` design tokens.

### JB-016: Implement 6 v1 animations and `prefers-reduced-motion` support
- **Milestone:** M5 - UI Polish, Mascots, Motion, and Accessibility
- **Labels:** `type:ui` `area:ui` `priority:should` `release:v1`
- **Status:** `todo`
- **Description:** Implement v1 motion moments (`1A` pin drop, `2B` fly-to, `3A` trail draw, `4A` polaroid fan, `5A` heart rain via lazy-loaded `canvas-confetti`, `8C` waving mascot) following the parameters in `design.md` Section 9.
- **Done when:** All 6 animations run smoothly, the confetti chunk is not downloaded when reduced motion is enabled, and animations stop or switch to calm states under `prefers-reduced-motion`.

### JB-017: WCAG 2.1 AA accessibility audit
- **Milestone:** M5 - UI Polish, Mascots, Motion, and Accessibility
- **Labels:** `type:a11y` `area:a11y` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Verify color contrast (prohibit text on `jb-rose-500`), minimum 44 by 44 px touch targets, keyboard navigation (`Tab` and `Enter` on pins), visible focus outlines (3 px outline, 2 px offset), focus trapping in the delete dialog, accessible labels on standalone icons, and photo alt text.
- **Done when:** Every item in the `design.md` Section 10 accessibility checklist passes without contrast failures or keyboard traps.

---

## M6 - Testing and v1 Deployment

### JB-018: End-to-end testing, cross-device checks, and service policy verification
- **Milestone:** M6 - Testing and v1 Deployment
- **Labels:** `type:test` `area:auth` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Verify all v1 acceptance criteria in `prd.md` Section 7, multi-photo upload on mobile networks, RLS rejection of non-allowlisted accounts, and manual testing on Safari, Firefox, and real phones. Recheck OSM, Nominatim, and Supabase Free plan limits and pause-restore procedures.
- **Done when:** Type-check, lint, production build, RLS verification, and cross-browser mobile checks all pass.

### JB-019: Configure environment variables and deploy v1 to Vercel
- **Milestone:** M6 - Testing and v1 Deployment
- **Labels:** `type:setup` `priority:must` `release:v1`
- **Status:** `todo`
- **Description:** Set up Supabase environment variables in Vercel (ensuring the `service_role` key is never exposed to the client) and deploy the v1 production build.
- **Done when:** The production site is live on Vercel, the initial accounts can sign in and manage memories, and search engines are blocked via `noindex`.

---

## M7 - List View and Data Export (v1.1)

### JB-020: Chronological List view, Map/List toggle, and animations `6C` and `7B`
- **Milestone:** M7 - List View and Data Export
- **Labels:** `type:feat` `area:ui` `priority:must` `release:v1.1`
- **Status:** `todo`
- **Description:** Build the chronological List view grouped by year matching `screens/Daftar.html` (including a mobile adaptation), a Map/List toggle (`aria-pressed`) that preserves map position and zoom, and v1.1 animations `6C` (GSAP ScrollTrigger) and `7B` (View Transitions with instant fallback).
- **Done when:** Users can switch between Map and List without resetting the map viewport and jump to any pin via the "See on map" action.

### JB-021: Memory data and photo backup export
- **Milestone:** M7 - List View and Data Export
- **Labels:** `type:feat` `area:media` `priority:should` `release:v1.1`
- **Status:** `todo`
- **Description:** Provide a data export feature allowing authenticated users to download `Mark` and `Photo` metadata (JSON) along with their stored photos to mitigate the lack of automatic backups on the Supabase Free plan.
- **Done when:** An authenticated user can export a complete backup of all memories and photos reliably.
