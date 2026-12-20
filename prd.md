# PRD: Jejak Berdua

| | |
|---|---|
| Version | 1.0 (draft for review) |
| Date | 17 December 2026 |
| Owner | Niher (Tio Prayudha) |
| Product name | Jejak Berdua ("Our Trail Together"), working name |
| Related documents | `design.en.md` (design system, motion, tokens), HTML mockup `jejak-berdua-mockup` (13 screens) |

English version of the Indonesian `prd.md`. Interface text is quoted in Indonesian exactly as it appears in the mockup, with an English gloss in parentheses where it helps. Screen names used in the mockup: Masuk (Sign in), Peta (Map), Daftar (List), Keadaan lain (Other states).

## 1. Summary

Jejak Berdua is a private website where a couple keeps the trips they have taken together. Each place they have visited is marked with a pin on a map. Opening a pin shows the couple's story and photos from that place. Either partner can drop a new pin anywhere, with photos and a description. A dotted line connects all pins in date order, so the whole journey reads as one trail. The look is cute and romantic, with a mascot and polaroid photos.

## 2. Background and problem

Photos and stories from trips together usually end up scattered across phone galleries, chat history, and social media. Simple questions like "where have we been" or "what did we do at Bromo" are hard to answer in one place. A map ties each memory to its location, so remembering takes only a look and a tap on a pin.

This is a product hypothesis and has not been tested with users. With only two users, the most useful test is for the couple to use it themselves (see section 13).

## 3. Goals and non-goals

### Goals

| ID | Goal |
|---|---|
| G1 | The couple can drop a pin, write a story, and upload photos in one short flow. |
| G2 | Opening a pin shows the story and photos for that place. |
| G3 | The whole journey is visible as a trail line in date order. |
| G4 | Private: only two accounts can view and change data, and photos are never public. |
| G5 | Zero starting cost on the free tiers of the chosen services, with their limits known up front (section 12). |
| G6 | Feels cute and romantic while staying readable and usable (measured contrast, 44 px touch targets). |

### Non-goals (not in v1)

- Public accounts, multiple couples, or open sign-up.
- Social sharing, public links, comments, or like buttons.
- Native apps and offline use.
- Photo editing, video, PDF export, or photo book export.
- Search-as-you-type place search (autocomplete). The Nominatim policy forbids it (section 11).

## 4. Users

Two equal accounts: partner A and partner B. Both can add, edit, and delete memories. There is no admin role inside the app.

A decision already reflected in the mockup: sign-up is closed (the sign-in page says "Hanya untuk kita berdua. Pendaftaran ditutup.", meaning "Only for the two of us. Sign-up is closed."). Both accounts are created manually in the Supabase dashboard.

## 5. Scope by release

| Release | Contents |
|---|---|
| **v1 (MVP)** | Sign in, map with pins and trail line, memory detail, add, edit, and delete memory (with confirmation), photo upload, place search, other states (empty, loading, error, upload), phone layout, basic accessibility, animations 1A, 2B, 3A, 4A, 5A, and 8C. |
| **v1.1** | List view (a timeline in date order), Map and List toggle, animations 6C and 7B. The mockup already exists ("Daftar kenangan", the memory list). |
| **Later (ideas, no commitment)** | Data export (proposed to move up to v1.1, see section 12), tags or categories, a "one year ago" reminder, a read-only link for family. |

## 6. User flows

1. **Sign in.** The user enters email and password and lands on the map. Sign-up is not available.
2. **View memories.** The map shows all pins and the trail line. Tapping a pin opens the detail panel: date, photo count, polaroid photos with thumbnails, and the story.
3. **Add a memory.** The user taps "Tambah Kenangan" (Add Memory), then sets the location (tap the map, drag the pin, or search a place name). Next they fill in the place name, date, and story, choose photos, and save. On a phone this is two steps: choose the location, then write the story.
4. **Edit or delete.** From the detail panel the user chooses Edit or Delete. Delete always asks for confirmation.
5. **Search a place.** The user types a place name and presses Enter or the Cari (Search) button.
6. **(v1.1) Browse the list.** The user switches to the List view to read memories in date order, and uses "Lihat di peta" (See on map) to jump back to the pin.

## 7. Functional requirements

Priority: **M** must be in that release, **S** should be in it.

### Sign in and access

| ID | Requirement | Release | Acceptance criteria |
|---|---|---|---|
| A1 | Sign in with email and password. | v1 M | Correct credentials lead to the map. Wrong credentials show an error message below the field, and color change alone is not enough. |
| A2 | Show or hide password toggle. | v1 S | Button labeled "Tampilkan kata sandi" (Show password), 44 x 44 px touch target. |
| A3 | Forgot password. | v1 S | The "Lupa kata sandi?" (Forgot password?) link starts recovery by email. |
| A4 | Public sign-up is disabled. | v1 M | No sign-up page or endpoint can be used by anyone else. |
| A5 | Pages other than Sign in open only after signing in. | v1 M | Access without a session redirects to Sign in. |

### Map

| ID | Requirement | Release | Acceptance criteria |
|---|---|---|---|
| P1 | Show all memories as pins with a place name label. | v1 M | Pin count equals memory count. Pins can be reached with Tab and opened with Enter or Space, and focus is always visible. |
| P2 | A dotted trail line connects pins in visit-date order. | v1 M | Line order follows `tanggal_kunjungan` (visit date), and input order has no effect. |
| P3 | "Perjalanan kita" (Our journey) card: number of places, number of photos, month of the first memory ("sejak Mar 2024", since Mar 2024), and the latest memory ("terakhir: Labuan Bajo, Maret 2026", latest: Labuan Bajo, March 2026). | v1 S | Numbers and text are computed from the database and never hard-coded. |
| P4 | "Lihat semua kenangan" (See all memories) button. | v1 S | The map fits its bounds so all pins are visible. |
| P5 | Map attribution is always visible. | v1 M | Attribution text for the tile provider and OpenStreetMap is clearly shown on the map and is not hidden behind a control. |
| P6 | A selected pin looks different (larger, with a ring and sparkle). | v1 M | Matches the pin specification in `design.en.md`. |

### Memory detail

| ID | Requirement | Release | Acceptance criteria |
|---|---|---|---|
| D1 | Detail panel: date, photo count, place name, a "Cerita kita" (Our story) section, and a line "Ditambahkan oleh kamu pada <date>" (Added by you on <date>). | v1 M | A side panel on the right on desktop, a bottom sheet on phones. The name shown follows the account that created the memory. |
| D2 | Photos appear as polaroids with captions, plus a row of thumbnails. | v1 M | Choosing a thumbnail shows that photo. Photos load lazily. Previous and next arrow buttons (44 x 44 px, labeled "Foto sebelumnya" / "Foto berikutnya") also move between photos, and swiping works on phones (decided in JB-002). |
| D3 | Edit and Delete buttons. | v1 M | Edit opens the form with the existing data. Delete opens the confirmation (H1). |
| D4 | Close the panel and return to the map. | v1 M | Proposal: a close button and the Esc key close the panel, and focus returns to the pin that was opened. The mockup does not draw an explicit close button. |

### Add and edit memory

| ID | Requirement | Release | Acceptance criteria |
|---|---|---|---|
| T1 | Set the location by tapping the map, dragging the draft pin, or searching a place name. | v1 M | Coordinates show in the form and update when the pin is dragged. |
| T2 | Form: place name, visit date, story. | v1 M | Empty required fields show an error message below the field. |
| T3 | Choose one or many photos with the "Tambah" (Add) button, up to a maximum of 20 photos per memory (locked in JB-002). | v1 M | Photos are compressed automatically on the client before upload (the mockup says "Foto dikompres otomatis sebelum diunggah", photos are compressed automatically before upload). The number of selected photos is shown ("3 foto dipilih", 3 photos selected). Photo 21 is rejected with a text message. Removing a single photo from the selection is a proposal and is not in the mockup. |
| T4 | Per-photo upload progress, and failed photos can be retried. | v1 M | A failed photo shows "Coba lagi" (Try again) without re-uploading the photos that already succeeded. |
| T5 | Save and cancel. | v1 M | Save makes the pin appear on the map. Cancel changes no data. |
| T6 | On phones the flow is split in two steps (Langkah 1/2 choose location, Langkah 2/2 write the story). | v1 M | Step 1 data is not lost when returning from step 2. |

### Delete

| ID | Requirement | Release | Acceptance criteria |
|---|---|---|---|
| H1 | Confirm before deleting. | v1 M | The dialog names the place and the photo count, says the action cannot be undone, and has the buttons "Batal" (Cancel) and "Ya, hapus" (Yes, delete). |
| H2 | Deleting a memory also deletes its photos from storage. | v1 M | No orphaned files remain in the bucket after a delete. |

### Place search

| ID | Requirement | Release | Acceptance criteria |
|---|---|---|---|
| S1 | Search a place name after Enter or the Cari button, and never while typing. | v1 M | No request is sent while the user types. |
| S2 | An empty result still offers a way forward. | v1 M | The message "Tempat tidak ditemukan" (Place not found) with a suggestion to try a more general name, and a "Taruh pin di peta" (Put a pin on the map) button. |
| S3 | Comply with the Nominatim policy (section 11). | v1 M | At most 1 request per second, results are cached, and the app identity is sent. |

### List (v1.1)

| ID | Requirement | Release | Acceptance criteria |
|---|---|---|---|
| L1 | A List view in date order with year markers (2026, 2025, 2024) and "terbaru" (newest) first. | v1.1 M | Each card shows photo, date, photo count, place name, story, and a "Lihat di peta" link. At the end of the list there is a prompt "masih ada tempat yang belum kita tandai" (there are still places we have not marked) with a Tambah Kenangan button. |
| L2 | Switch between Map and List from one control. | v1.1 M | The map keeps its position and zoom after switching back and forth. |

### Other states

The "Keadaan lain" mockup defines six states that become requirements:

| ID | State | Behavior |
|---|---|---|
| K1 | Empty map | Mascot and the text "belum ada kenangan di sini" (no memories here yet) with a "Tambah Kenangan Pertama" (Add First Memory) button. |
| K2 | Delete confirmation | See H1. |
| K3 | Photo upload | Per-photo progress, a count "Mengunggah 2 dari 3" (Uploading 2 of 3), and failed photos can be retried. |
| K4 | Loading detail | A skeleton shows while the story and photos are fetched. |
| K5 | Error and success | A banner for problems ("Tidak ada koneksi", No connection), a toast for good news ("Kenangan tersimpan", Memory saved, with a "Lihat" link). |
| K6 | Search finds nothing | See S2. |

## 8. Non-functional requirements

**Privacy and security**
- Row Level Security is on: only the two partner accounts may read and write.
- The Storage bucket is private. Photos are served through signed URLs and are never public.
- The service-role key is never sent to the browser.
- Coordinates can reveal where someone lives or their habits, so the whole site gets `noindex` and has no public pages.

**Accessibility** (target WCAG 2.1 AA)
- Text contrast of at least 4.5:1, and at least 3:1 for lines and icons. Measured values are in `design.en.md`.
- Touch targets of at least 44 x 44 px.
- Every function works with a keyboard, and focus is always visible.
- Error messages use text, and color alone is not enough.
- All animations stop or switch to a motion-free version when `prefers-reduced-motion` is on.

**Performance** (initial proposals, re-measure during testing)
- Photos are compressed on the client and loaded lazily.
- The map loads through dynamic import with no server rendering.
- The confetti library loads only when needed (a separate chunk, 4.2 kB gzip in the kit build).

**Compatibility**
- Modern browsers. Switching between Map and List uses View Transitions when available and swaps instantly otherwise. Same-document View Transitions have been Baseline "newly available" since 14 October 2025.

## 9. Data model

Two tables as in the original design, plus supporting columns (marked *proposal*). The column names `nama_lokasi`, `tanggal_kunjungan`, `cerita`, and `urutan` are the Indonesian names used in the design.

Repeat visits to the same place are stored as two separate Marks, each with its own `tanggal_kunjungan` (locked in JB-002). Multiple Marks at the same coordinates are allowed, so the schema below needs no change for repeat visits.

**Mark** (one memory at one place)

| Column | Notes |
|---|---|
| `id` | Primary key (proposal) |
| `lat`, `lng` | Coordinates |
| `nama_lokasi` | Place name |
| `tanggal_kunjungan` | Visit date, the basis for trail line order |
| `cerita` | Story text |
| `created_by`, `created_at`, `updated_at` | Audit trail (proposal) |

**Photo** (a photo belonging to one Mark)

| Column | Notes |
|---|---|
| `id` | Primary key (proposal) |
| `mark_id` | Relation to Mark, cascade delete |
| `storage_path` | File location in the private bucket |
| `caption` | Polaroid caption |
| `urutan` | Display order |

**Access:** RLS on both tables and on the bucket, limited to the two partner accounts. The policy details are decided in step 1 and tested with a third account, which must be rejected.

## 10. Architecture and stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router), TypeScript |
| Styling | Tailwind CSS 4 with the tokens from `design.en.md`. shadcn/ui is optional for accessible dialogs and sheets. |
| Map | Leaflet and react-leaflet, loaded through `next/dynamic` with `ssr: false` |
| Data and access | Supabase: Postgres, Auth, Storage |
| Hosting | Vercel |
| Photos | `browser-image-compression` on the client |
| Place search | Nominatim through a server route handler (to send the app User-Agent and keep a cache). Proposal: disable the Search button for 1 second after each use. On Vercel serverless, an in-memory counter is not shared between instances, so the 1 request per second limit cannot be guaranteed from the server alone. For two users searching with Enter, the risk is small. |
| Motion | Motion, GSAP with ScrollTrigger, canvas-confetti, View Transitions |

**Status:** the animation kit for the 8 moments has been built as Next.js code and tested automatically in Chromium (type-check, lint, production build, 108 browser checks). Tested versions: Next 16.5.1, React 19.3.1, Tailwind 4.3.3, Motion 15.0.2, GSAP 3.15.1, @gsap/react 2.1.2, canvas-confetti 1.9.4, Leaflet 1.9.4, react-leaflet 5.0.0. Testing was done in Chromium only, and Google Fonts could not be loaded in the test sandbox. Safari, Firefox, and real phones have not been tested.

## 11. Place search and map tiles: rules that apply

Checked against the official policy pages on 16 December 2026. Policies can change without notice, so recheck before release.

**Nominatim** (place search)

- Absolute maximum of 1 request per second.
- Autocomplete and search-as-you-type are forbidden. This is why search runs after Enter or the Cari button.
- Every request must include an HTTP Referer or a User-Agent that identifies the application. The default User-Agent of a library is not accepted.
- Results should be cached. Attribution must be displayed.
- There is no availability guarantee, and the service may withdraw access.

**Standard OpenStreetMap tiles** (`tile.openstreetmap.org`)

- The OpenStreetMap license attribution must be clearly visible on the map (typically bottom right) and not hidden behind a control.
- Bulk downloading, prefetching tiles that are not being viewed, and offline use are forbidden.
- Honor cache headers. If that is not possible, keep each tile for at least 7 days.
- Send a clear identity, and do not block the Referer header with an overly strict Referrer-Policy.
- Availability is best effort with no SLA. Heavy use can be blocked without notice.

**Locked decision (JB-002):** two users count as light use, so standard OSM tiles (`tile.openstreetmap.org`) are used in v1 with clear attribution. Attribution is always visible at the bottom right, above the bottom navigation on phones, and never hidden behind a control. If a look closer to the theme is needed later, other providers (for example Stadia, CARTO, MapTiler) require an API key and have their own limits and terms. Those provider limits come from the mockup notes dated December 2026 and have not been rechecked, so verify them before choosing; they are not part of v1.

## 12. Supabase Free plan limits

Checked against the Supabase pricing page, using the stored copy retrieved on 16 December 2026. Prices and limits can change, so recheck before choosing a plan.

| Resource | Free | Pro (from $25 per month) |
|---|---|---|
| Database | 500 MB | 8 GB per project, then $0.125 per GB |
| File storage | 1 GB | 100 GB, then $0.0213 per GB |
| Max upload size per file | 50 MB | "500 GB" (as written on the pricing page) |
| Egress | 5 GB | 250 GB, then $0.09 per GB |
| Monthly active users | 50,000 | 100,000 |
| Projects | Limit of 2 active projects | First project included, additional from $10 per month |
| Inactivity | Paused after 1 week | Not paused |
| Image transformations | Not included | 100 origin images included, then $5 per 1,000 |
| Automatic backups | Not included | Daily, kept for 7 days |
| Point-in-time recovery | Not included | Paid add-on |

Notes:
- Because Free has no image transformations, thumbnails and photo sizes must be produced on the client at upload time (compress, and save a small version if needed).
- A Free project that is unused for a week is paused. How to restore it was not checked, so confirm this in the Supabase documentation before relying on Free for memories that matter.
- Photo capacity estimate (an assumption, not an official figure): if each compressed photo is about 300 KB, 1 GB holds about 3,000 photos. The mockup uses 38 photos across 7 places (an average of about 5.4 photos per memory), which gives roughly 550 memories. Re-measure with real photos.
- The Free plan has no automatic backups. For that reason, data export, previously a "later" idea, should be considered for v1.1.

## 13. Success metrics (proposed targets)

A private app for two people, so the metrics are simple and measured by using it.

| ID | Metric | Proposed target |
|---|---|---|
| M1 | Time to add one complete memory (pin, story, one photo) for a first-time user | Under 2 minutes |
| M2 | Both partners add a memory within the first 30 days | At least 1 each |
| M3 | Upload 20 photos at once on a mobile network | All succeed, or the failed ones can be retried without repeating the ones that succeeded |
| M4 | Text color pairs used in the UI that pass 4.5:1 contrast | 100% (planned pairs are measured in `design.en.md`, repeat for any new pair) |

## 14. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Access to Nominatim or OSM tiles is restricted | Search or the map fails | Cache and the 1 request per second limit, app identity, prepare a backup provider, show a friendly error message |
| Supabase Free project paused after 1 week of inactivity | The app cannot be opened | Use it regularly, check the restore procedure in the documentation, consider Pro (not paused) |
| Storage or egress quota runs out | Photo upload or display fails | Compress on the client, lazy load, monitor usage |
| Wrong RLS policy exposes photos | Private photos leak | Test with a third account and with requests that have no session, keep the bucket private |
| Data loss | Memories are lost | Free has no automatic backups. Build an export feature or download periodically, or use Pro (daily backups kept 7 days) |
| Heavy animation on older phones | Stuttering | Respect reduced motion, load confetti only when needed, test on real devices |
| The name "Jejak Berdua" is temporary | Renaming in many places | Keep the name in one constant and one token file |

## 15. Build plan

Order taken from the implementation notes in the mockup:

| Step | Work | Done when |
|---|---|---|
| 1 | Set up Next.js, Supabase, two accounts, RLS | Both accounts can sign in, a third account is rejected |
| 2 | Base map with dynamic import | The map shows without a "window is not defined" error, attribution is visible |
| 3 | CRUD for marks, without photos | Add, view, edit, delete a memory, trail line in date order |
| 4 | Photo upload and client-side compression | Photos are stored in the private bucket and shown through signed URLs |
| 5 | Polish UI, transitions, responsive layout | Animation kit installed, phone layout, accessibility test |
| 6 | Test, then deploy to Vercel | All acceptance criteria pass on the production build |

Already available: the 13-screen mockup (HTML version, one file per page), design system v1, and the animation kit for step 5.

## 16. Locked decisions and open questions

### 16.1 Decisions locked for v1 (JB-002)

| Topic | Decision |
|---|---|
| Tile provider | Standard OpenStreetMap tiles (`tile.openstreetmap.org`), attribution visible at the bottom right (above the bottom navigation on phones). Other providers are not part of v1. |
| Maximum photos per memory | 20 photos. Attempting to add a 21st shows a text error. |
| Repeat visits to the same place | Two separate Marks, each with its own visit date. Multiple Marks may share coordinates; no schema change is needed. |
| Desktop-to-mobile breakpoint | 768 px (Tailwind `md`). Below 768 px uses the phone layout. |
| Interface language | Indonesian only in v1. |
| Read-only link for others | Out of scope for v1. |
| Design findings from `design.md` Section 12 | All accepted: radius 20 and 24 added to the scale (14 folds into 12, 18 into 16), Tailwind default 4 px spacing scale with 8, 12, 16, 24, 32 recorded, light mode only (no dark mode in v1), animation kit hard-coded values moved to `jb-*` tokens during step 5, photo navigation by thumbnails plus previous/next arrow buttons (swipe on phones). |

### 16.2 Still open (not blocking v1 implementation)

1. Final product name and domain. The working name "Jejak Berdua" is used until decided and stays in one constant and one token file.

## 17. Document history and sources

The first PRD was written in an earlier conversation, and its original text was not available when this version was written. Version 1.0 was rebuilt on 17 December 2026 from the original idea, the mockup, the implementation notes, and the kit that has been built. If the earlier PRD contains different decisions, reconcile them with this document.

Sources:
- [Supabase Pricing](https://supabase.com/pricing)
- [Nominatim Usage Policy](https://operations.osmfoundation.org/policies/nominatim/)
- [OpenStreetMap Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)
- [Same-document view transitions have become Baseline Newly available (web.dev)](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)
