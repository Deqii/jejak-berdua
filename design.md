# Design: Jejak Berdua

| | |
|---|---|
| Version | 1.0 (draft for review) |
| Date | 17 December 2026 |
| Owner | Niher (Tio Prayudha) |
| Related documents | `prd.md`, HTML mockup `jejak-berdua-mockup`, animation kit (Next.js code) |
| Source of values | The "Sistem desain v1" (Design system v1) board in the mockup, plus re-measurements (contrast, radius) and parameters from the animation kit tested in Chromium |

English version of the Indonesian `design.md`. Interface text is quoted in Indonesian exactly as it appears in the mockup, with an English gloss in parentheses where it helps.

This document records the design decisions already present in the mockup, then provides ready-to-use tokens. Anything the mockup has not decided is listed in section 12, with all v1 decisions locked in JB-002.

## 1. Design direction

**Cute and romantic, and still readable.** The sweetness comes from the illustrations (mascot, pins, polaroids, small hearts) and rounded shapes. Text, buttons, and input fields keep high contrast and generous size so they are comfortable to use on a phone.

Principles:
1. **Illustration carries the cuteness, the UI carries readability.** The colors of the map illustration and the mascot are separate from the UI palette.
2. **Motion supports the key moments** (pin drop, fly to a place, trail drawing, polaroids dealt out, heart rain on save). Every motion has a calm version for users who turn animation off.
3. **A "we" voice.** Interface text is warm and casual and uses the word "kita" (we, us). Examples from the mockup: "Selamat datang kembali" (Welcome back), "peta kenangan kita berdua" (the map of our memories together), "Cerita kita" (Our story), "masih ada tempat yang belum kita tandai" (there are still places we have not marked), "Hanya untuk kita berdua. Pendaftaran ditutup." (Only for the two of us. Sign-up is closed.)
4. **Error messages offer a way forward.** Example: "Coba nama yang lebih umum, atau ketuk peta untuk menaruh pin sendiri." (Try a more general name, or tap the map to place a pin yourself.)

## 2. Color

Token names use the `jb-` prefix so they do not collide with Tailwind's built-in `rose` scale.

### Palette

| Token | Hex | Usage |
|---|---|---|
| `jb-rose-400` | `#F27A9E` | Small hearts on the trail line, accents |
| `jb-rose-500` | `#E0457A` | Pins, hearts, trail line (kit). **Do not use as a background for white text** (section 2.2) |
| `jb-rose-600` | `#C92A63` | Primary button background |
| `jb-rose-700` | `#A61E4D` | Links, button press shadow |
| `jb-blush-50` | `#FFF0F4` | Soft background |
| `jb-blush-100` | `#FFE0E9` | Place chip |
| `jb-blush-200` | `#FFC8D8` | Input focus ring, pin label border |
| `jb-cream` | `#FFF7F0` | Page background |
| `jb-paper` | `#FFFDFA` | Cards and panels |
| `jb-cocoa-900` | `#3D2230` | Primary text |
| `jb-cocoa-700` | `#5E3B4C` | Secondary text |
| `jb-cocoa-500` | `#7D5A6B` | Hints and helper text |
| `jb-line` | `#B8708C` | Input field border |
| `jb-butter` | `#FFE08A` | Date chip |
| `jb-butter-deep` | `#F5C94D` | Draft pin |
| `jb-lavender` | `#E6DDFF` | Photo and step chip |
| `jb-lavender-deep` | `#B9A6F5` | Decorative sparkle |
| `jb-mint` | `#CBF1E1` | Success background |
| `jb-mint-deep` | `#1F6B4F` | Success text |
| `jb-sea` | `#CFE6F8` | Sea in the map illustration |
| `jb-land` | `#FFF1E0` | Land in the map illustration |
| `jb-danger` | `#B3213F` | Delete and errors |
| `jb-danger-dark` | `#7F1630` | Delete button shadow |

### 2.1 Measured contrast

Recomputed with the WCAG 2.1 formula (relative luminance) on 17 December 2026. The results match the board for the 10 pairs listed there. The thresholds follow the board: a minimum of 4.5 for text and 3 for lines or icons.

| Pair | Ratio | Result |
|---|---|---|
| White on `jb-rose-600` (primary button text) | 5.26 | Pass |
| White on `jb-danger` | 6.55 | Pass |
| `jb-cocoa-900` on `jb-cream` | 13.48 | Pass |
| `jb-cocoa-900` on `jb-paper` | 14.07 | Pass |
| `jb-cocoa-900` on `jb-lavender` | 10.99 | Pass |
| `jb-cocoa-900` on `jb-butter` | 11.08 | Pass |
| `jb-cocoa-900` on `jb-blush-200` | 9.87 | Pass |
| `jb-cocoa-700` on `jb-paper` | 9.38 | Pass |
| `jb-cocoa-500` on `jb-paper` | 5.83 | Pass |
| `jb-cocoa-500` on `jb-blush-100` | 4.82 | Pass |
| `jb-rose-700` on white (links) | 7.21 | Pass |
| `jb-rose-600` on `jb-paper` | 5.18 | Pass |
| `jb-mint-deep` on `jb-mint` | 5.26 | Pass |
| `jb-line` on white (input border, needs 3:1) | 3.66 | Pass |
| `jb-line` on `jb-paper` | 3.61 | Pass |

### 2.2 Pairs that fail

| Pair | Ratio | Note |
|---|---|---|
| White on `jb-rose-500` | 3.96 | Fails for normal text. Use `jb-rose-600` for buttons. |
| White on `jb-rose-400` | 2.61 | Fails. Ornaments only. |
| `jb-cocoa-900` on `jb-rose-500` | 3.61 | Fails for normal text. |
| `jb-cocoa-900` on `jb-rose-400` | 5.48 | Passes, should text on this color ever be needed. |

Rule of thumb: white goes only on `jb-rose-600` or `jb-danger`. Never place normal text on `jb-rose-500` in any color (white 3.96, `jb-cocoa-900` 3.61). On `jb-rose-400`, only `jb-cocoa-900` passes.

## 3. Typography

| Role | Typeface | Weight | Size / line height | Usage |
|---|---|---|---|---|
| Page title | Fredoka | 700 | 48 / 56 | Large headings |
| Card title | Fredoka | 600 | 24 / 30 | Panel and card titles |
| Primary button | Fredoka | 600 | 18 | Button labels |
| Body | Nunito | 600 | 15 / 22 | Stories, labels, helper text |
| Handwriting | Caveat | 700 | 20 to 30 | Pin labels, polaroid captions, "handwritten" touches |

Font weights loaded by the mockup (Google Fonts): Fredoka 500, 600, 700. Nunito 400, 600, 700, 800. Caveat 500, 700. Loading only the weights in use keeps the page size down.

Note: handwriting is for short text only. Long stories stay in Nunito so they are easy to read.

## 4. Shape and shadow

### Corner radius

The design system board lists five values: 6, 12, 16, 28, and 999 px (pill). The board sets only two usages explicitly: radius 6 for polaroids and radius 16 for input fields. The usages marked "Proposal" below are suggestions for the rest and are not on the board.

| Token | Value | Usage |
|---|---|---|
| `rounded-jb-sm` | 6 px | Polaroid (board) |
| `rounded-jb-md` | 12 px | Small elements (proposal); 14 px values fold into this (JB-002) |
| `rounded-jb-lg` | 16 px | Input field (board); 18 px values fold into this (JB-002) |
| `rounded-jb-20` | 20 px | Added to the scale (JB-002) |
| `rounded-jb-24` | 24 px | Added to the scale (JB-002) |
| `rounded-jb-xl` | 28 px | Cards and panels (proposal) |
| `rounded-full` | 999 px | Pill. The board describes buttons as "bulat dan agak gemuk" (round and a little plump), so buttons and chips use this |

Section 12 records the locked radius decision (JB-002): 20 and 24 are added to the scale, and 14 and 18 fold into 12 and 16 during implementation.

### Shadow

The shadow base color is `rgba(94,40,66)`, a dark pinkish brown that feels warmer than black. The board lists three levels without naming their usage. The mapping to components below is a proposal.

| Token | Value | Proposed usage |
|---|---|---|
| `shadow-jb-sm` | `0 2px 6px`, alpha 0.10 | Chips, small elements |
| `shadow-jb-md` | `0 8px 20px`, alpha 0.14 | Cards |
| `shadow-jb-lg` | `0 18px 44px`, alpha 0.20 | Floating panels, dialogs |
| `shadow-jb-press` | `0 4px 0 #A61E4D` | Bottom edge of the primary button (raised effect). This value comes from the button mockup and sits outside the three levels above |

### Spacing

The board does not define a spacing scale yet. Locked in JB-002: use Tailwind's default 4 px scale and record the frequently used steps 8, 12, 16, 24, and 32 (see section 12).

## 5. Icons

Lucide, 2 px stroke, rounded ends, 20 to 24 px. An icon that stands alone must have an accessible label. Icon touch areas are at least 44 x 44 px.

## 6. Components

### Buttons

| Variant | Height | Style |
|---|---|---|
| Primary | 56 | `jb-rose-600` background, 2 px border, shadow `0 4px 0 #A61E4D`, Fredoka 600 at size 18, white text |
| Secondary | 44 | The board sets only the height. Colors follow the mockup and are not recorded here |
| Delete | 44 | `jb-danger` background with white text (6.55:1), `jb-danger-dark` shadow. Always followed by a confirmation |
| Icon | 44 x 44 | Icon only, with an accessible label |
| Map / List view toggle | 56 | Two options, and the active one uses `aria-pressed="true"` |

Focus: a 3 px `jb-cocoa-900` outline with a 2 px offset, on all buttons.

### Input fields

- Height 52, radius 16, 2 px `jb-line` border.
- Focus: `jb-cocoa-900` border and a 4 px `jb-blush-200` ring.
- Error: `jb-danger` border and a text message below the field. Color alone is not enough to communicate an error.

### Chips

Height 28 inside cards, 32 in bars and titles.

| Color | Meaning |
|---|---|
| `jb-butter` | Date |
| `jb-lavender` | Photo count, step number |
| `jb-blush-100` | Place |

### Pin

| State | Size | Style |
|---|---|---|
| Normal | 42 x 58 | `jb-rose-500`, white edge |
| Selected | 54 x 74 | Ground ring and sparkle, pulsing |
| Draft (while adding) | Not set by the board | Yellow `jb-butter-deep`, dashed ring. The phone mockup shows the text "seret aku ya" (drag me, okay) |

Pin label: Caveat at about 19 px inside a white pill with a 2 px `jb-blush-200` border.

### Trail line

- Line `#E0457A`, width 4, round caps, `dasharray "0.1 10"` (dotted).
- Small hearts `#F27A9E`, 13 px, at every vertex.
- Order follows visit date.

### Polaroid

White, padding 10 10 34, radius 6, tilted 3 degrees alternating left and right, tape in `jb-butter`, `jb-blush-200`, or `jb-lavender` on top, caption in Caveat 20 px.

### Mascot

Three variants (pink, yellow, sad). Round body, 3 px `jb-cocoa-900` outline, pink cheeks. Used for greetings, empty screens, errors, and avatars.

### Cards and panels

`jb-paper` background (board: cards, panels). Radius and shadow are not mapped on the board. Proposal: radius 28 and `shadow-jb-md`, with floating panels using `shadow-jb-lg`.

### Top bar and navigation

- Desktop: the elements present in the mockup are the name "Jejak Berdua", the "Cari tempat" (Search place) field with a Cari button, the Map / List toggle, and the primary button "Tambah Kenangan" (Add Memory). Exact placement follows the mockup.
- Phone: a 72 px bottom navigation with a 68 px center button (FAB) for adding.

### Detail panel

Desktop: a panel on the right. Phone: a bottom sheet. Contents: date chip and photo count chip, place name, polaroids and thumbnails, "Cerita kita" (Our story), the line "Ditambahkan oleh ..." (Added by ...), and the Edit and Delete buttons. Photo navigation (locked in JB-002): the thumbnail row plus previous and next arrow buttons (44 x 44 px, labeled "Foto sebelumnya" / "Foto berikutnya"), with swipe support on phones.

### Delete confirmation dialog

Title "Hapus kenangan ini?" (Delete this memory?), body "Gunung Bromo dan 6 fotonya akan dihapus permanen. Tindakan ini tidak bisa dibatalkan." (Gunung Bromo and its 6 photos will be deleted permanently. This action cannot be undone.), buttons "Batal" (Cancel, secondary) and "Ya, hapus" (Yes, delete, danger style).

### Toast and banner

- A banner for problems that persist: "Tidak ada koneksi. Perubahan belum tersimpan." (No connection. Changes are not saved yet.) with a "Coba lagi" (Try again) button.
- A toast for good news: "Kenangan tersimpan" (Memory saved) with a "Lihat" (View) link. `jb-mint` background, `jb-mint-deep` text.

### Loading skeleton and upload progress

- A skeleton for detail that is loading, with the caption "Memuat kenangan" (Loading memory).
- Upload: per-photo progress ("Mengunggah 2 dari 3", Uploading 2 of 3, a percentage per photo, status Selesai (Done) or Gagal (Failed)). A failed photo shows "Coba lagi" without re-uploading the others.

## 7. Layout and responsive behavior

| Device | Mockup board size | Layout |
|---|---|---|
| Desktop | 1440 x 900 | Full map, floating top bar, detail panel on the right |
| Phone | 390 x 844 | Full map, bottom navigation, detail as a bottom sheet, two-step add form |

Responsive rules from the implementation notes:
- The right panel becomes a bottom sheet on phones.
- The add form is split in two steps: "Pilih lokasi" (Choose location, Langkah 1/2) and "Isi cerita" (Write the story, Langkah 2/2).
- Touch targets are at least 44 px.
- Desktop-to-mobile breakpoint: 768 px (Tailwind `md`), locked in JB-002. At 768 px and above use the desktop layout; below 768 px use the phone layout.

## 8. Map

- The mockup uses an illustrated map of Indonesia (Pulau Jawa, Bali, Lombok, Sumbawa, Flores) with `jb-sea` and `jb-land`. This is an illustration for the mockup. Production uses Leaflet with real tiles.
- The attribution in the mockup reads "© OpenStreetMap contributors © penyedia tile" (© tile provider). The OpenStreetMap tile policy asks for attribution that is clearly visible on the map, typically at the bottom right. Placement locked in JB-002: bottom right on desktop and on phones (above the bottom navigation), never covered by another element. Rule details are in `prd.md` section 11.
- Pins use `L.divIcon`, and the trail line uses `L.polyline` with `dashArray` and round caps, in date order.

## 9. Motion

Eight animations have been chosen and built as a kit (Motion, GSAP, canvas-confetti, View Transitions). The parameters below come from the kit code and were tested in Chromium.

| Code | Moment | Library | Key parameters | With reduced motion |
|---|---|---|---|---|
| 1A | Pin drop | Motion | Drop from y -90 to 0, spring bounce 0.5, duration 0.8 s. Opacity is a separate 0.2 s tween. 0.12 s stagger between pins, first batch only (index capped at 10). On arrival: small hop y 0, -26, 0 and scaleY 1, 1.1, 0.9, 1 over 0.55 s, plus 7 heart sparks of radius 34 px over 0.7 s. New pin: scale 0 to 1, y -14 to 0, spring bounce 0.55, 0.5 s | Pins appear without motion |
| 2B | Fly to a place | Leaflet | Near target: `panTo` 2 s, `easeLinearity` 0.12. Far target or zoom below 7: `flyTo` 2.2 s. Minimum zoom 7. Arrival when the offset is under 4 px. 4 s safety timer. A new call cancels the previous one | Jump directly |
| 3A | Trail drawn | SVG | Default 3.4 s using stroke-dash. A heart travels along the line, and pins pop as they are reached. The polyline uses the SVG renderer, `smoothFactor` 0, `noClip` | Line appears fully drawn |
| 4A | Polaroids dealt out | Motion | Stack becomes a fan. Positions x -120, -40, 40, 120. Rotations about ±10 and ±3.3 degrees. Spring stiffness 160, damping 14. `delayChildren` 0.1, `staggerChildren` 0.12. Hover or tap: lift y -14, scale 1.08, spring 320 and 20. Stack order through the `.jb-pol` class | Opens immediately |
| 5A | Heart rain on save | canvas-confetti | Two bursts. First: 26 particles, spread 70, start velocity 38. Second (180 ms later): 16 particles, spread 120, velocity 24, scalar 1.8. Common: scalar 2.4, ticks 170, gravity 0.9, colors `#E0457A #FF8FB0 #F5C94D #B9A6F5`, zIndex 9999. A chunk of about 4.2 kB gzip loads about 175 ms after page load. Save button: idle, saving, saved, then back after 3.4 s | No confetti and the chunk is not downloaded |
| 6C | Timeline in List (v1.1) | GSAP ScrollTrigger | Items enter from x ±40 alternating, 0.6 s `power3.out`, starting at "top 92%", `toggleActions` "play none none reverse". The heart and fill line follow scroll (scrub 0.6) from "top top" to "bottom bottom". Fill line scaleY 0.12 to 1 | Items appear immediately without motion |
| 7B | Map and List switch (v1.1) | View Transitions | 0.4 s `ease`, translateX ±45% with a fade. Direction through the `data-vtdir` attribute (fwd or back). `view-transition-name` is set only during the transition, because the W3C spec says named elements form a stacking context | Skipped, swaps directly |
| 8C | Waving mascot | GSAP | Body squash scaleX 1.08 and scaleY 0.88 back to 1, `elastic.out(1,.4)`, 0.6 s, pivot "50 92". Arm rotates -42 (0.2 s), then -12 back and forth 5 times (0.16 s each), then 0, pivot "88 56". "Hai!" (Hi!) bubble appears with `back.out(2.4)` over 0.4 s then fades after 0.35 s. Total about 2.05 s | Only the bubble fades |

Reduced motion strategy in code:
- `MotionConfig reducedMotion="user"` for Motion.
- A `prefersReducedMotion()` function for imperative code.
- `gsap.matchMedia` for ScrollTrigger.
- View Transitions are skipped.
- Confetti is disabled and not downloaded.

Test status: the kit passes type-check, lint, the production build, and 108 checks in Chromium (console clean in 12 combinations). Per-library sizes have not been measured, because the per-library measurement was stopped by an automatic safety check in the sandbox. Measured figures: gzip JS of a blank Next page 137.3 kB, `/` adds 82.5 kB, `/lab` 99.9 kB, `/screen` 135.4 kB (which already includes application code).

## 10. Accessibility

Target WCAG 2.1 AA. Checklist:

- [ ] Text contrast 4.5:1 and UI components 3:1 (the table in section 2.1 passes, and white on `jb-rose-500` is prohibited).
- [ ] Touch targets of at least 44 x 44 px.
- [ ] Pins can be reached with Tab and opened with Enter.
- [ ] Focus is always visible (3 px outline, 2 px offset).
- [ ] Errors are communicated with text below the field, and color alone is not enough.
- [ ] A standalone icon has an accessible label, for example "Tampilkan kata sandi" (Show password) (proposal).
- [ ] All animations stop or switch to a calm version when `prefers-reduced-motion` is on.
- [ ] The Map / List toggle uses `aria-pressed`.
- [ ] The delete dialog traps focus inside and returns it when closed (proposal).
- [ ] Photos have alternative text taken from the caption (proposal).

## 11. Implementation tokens

The block below was compiled with Tailwind 4.3.3 on 17 December 2026. All 27 requested utilities were generated (for example `bg-jb-rose-600`, `text-jb-cocoa-900`, `border-jb-line`, `rounded-jb-lg`, `shadow-jb-press`, `font-display`, `animate-jb-float`, `ring-jb-blush-200`) and the `jb-float` keyframes were emitted. The comments in the block were translated to English after that test, and the declarations are unchanged.

Paste into `globals.css` after `@import "tailwindcss";`:

```css
@theme {
  /* Actions */
  --color-jb-rose-400: #F27A9E;
  --color-jb-rose-500: #E0457A;
  --color-jb-rose-600: #C92A63;
  --color-jb-rose-700: #A61E4D;
  /* Soft backgrounds */
  --color-jb-blush-50: #FFF0F4;
  --color-jb-blush-100: #FFE0E9;
  --color-jb-blush-200: #FFC8D8;
  --color-jb-cream: #FFF7F0;
  --color-jb-paper: #FFFDFA;
  /* Text and lines */
  --color-jb-cocoa-900: #3D2230;
  --color-jb-cocoa-700: #5E3B4C;
  --color-jb-cocoa-500: #7D5A6B;
  --color-jb-line: #B8708C;
  /* Complementary */
  --color-jb-butter: #FFE08A;
  --color-jb-butter-deep: #F5C94D;
  --color-jb-lavender: #E6DDFF;
  --color-jb-lavender-deep: #B9A6F5;
  --color-jb-mint: #CBF1E1;
  --color-jb-mint-deep: #1F6B4F;
  /* Map and status */
  --color-jb-sea: #CFE6F8;
  --color-jb-land: #FFF1E0;
  --color-jb-danger: #B3213F;
  --color-jb-danger-dark: #7F1630;

  /* Radius */
  --radius-jb-sm: 6px;
  --radius-jb-md: 12px;
  --radius-jb-lg: 16px;
  --radius-jb-20: 20px;
  --radius-jb-24: 24px;
  --radius-jb-xl: 28px;

  /* Shadows (base color rgb 94 40 66) */
  --shadow-jb-sm: 0 2px 6px rgb(94 40 66 / 0.10);
  --shadow-jb-md: 0 8px 20px rgb(94 40 66 / 0.14);
  --shadow-jb-lg: 0 18px 44px rgb(94 40 66 / 0.20);
  --shadow-jb-press: 0 4px 0 #A61E4D;

  /* Ambient motion */
  --animate-jb-float: jb-float 4s ease-in-out infinite;
  @keyframes jb-float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-6px); }
  }
}

/* Fonts: the variables come from next/font in layout.tsx */
@theme inline {
  --font-display: var(--font-fredoka), ui-sans-serif, system-ui, sans-serif;
  --font-body: var(--font-nunito), ui-sans-serif, system-ui, sans-serif;
  --font-hand: var(--font-caveat), "Segoe Script", cursive;
}
```

Font loading in `layout.tsx`. **This part has not been tested**, because Google Fonts could not be reached from the test sandbox. Check it in your local build.

```tsx
import { Fredoka, Nunito, Caveat } from "next/font/google";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-fredoka" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-nunito" });
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-caveat" });

// <html lang="id" className={`${fredoka.variable} ${nunito.variable} ${caveat.variable}`}>
// <body className="bg-jb-cream font-body text-jb-cocoa-900">
```

Example primary button:

```tsx
<button className="h-14 rounded-full border-2 border-jb-rose-700 bg-jb-rose-600 px-8 font-display text-lg font-semibold text-white shadow-jb-press active:translate-y-1 active:shadow-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900">
  Tambah Kenangan
</button>
```

This example was not run in a browser. The Tailwind compile test above confirms the classes exist, but the final look needs to be checked directly.

## 12. Findings and locked decisions (v1)

Results of re-checking the mockup and the kit. Everything below was decided by the owner in JB-002; nothing was changed silently.

Locked decisions (JB-002):

1. **White on `jb-rose-500` is only 3.96:1** and fails for normal text. Buttons use `jb-rose-600` for their background and normal text is never placed on `jb-rose-500`.
2. **Radius scale:** the mockup uses more radius values than the board. The scale is extended to 6, 12, 16, 20, 24, 28, and 999 px. Values 14 fold into 12 and 18 into 16 during implementation.
3. **Spacing scale:** use Tailwind's default 4 px scale and record the frequently used steps 8, 12, 16, 24, and 32.
4. **Breakpoint:** the desktop-to-phone breakpoint is 768 px (`md` in Tailwind). Below 768 px uses the phone layout.
5. **Dark mode:** not in v1. The design covers light mode only.
6. **Animation kit tokens:** the hard-coded hex values and the template's default tokens in `globals.css` are moved to the `jb-*` tokens in section 11 during step 5.
7. **Map attribution placement:** always visible at the bottom right on desktop and on phones (above the bottom navigation), never hidden behind controls. This replaces the phone mockup's top-left placement in production.
8. **Photo navigation in the detail panel:** thumbnail row plus previous and next arrow buttons (44 x 44 px, labeled "Foto sebelumnya" / "Foto berikutnya"), with swipe support on phones.
9. **Alternative tile providers:** Stadia, CARTO, and MapTiler are not part of v1. Standard OSM tiles are used (see `prd.md` section 11). Their limits must be rechecked before choosing them later.
10. **Maximum photos per memory:** 20 (see `prd.md` section 16).
11. **Repeat visits:** two separate Marks, one per visit with its own date (see `prd.md` section 9 and 16).

## Sources

- [Supabase Pricing](https://supabase.com/pricing) (used for the plan limits in `prd.md`)
- [OpenStreetMap Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)
- [GSAP Standard License](https://gsap.com/community/standard-license/) (free including commercial use with restrictions, read the terms before release)
- [W3C CSS View Transitions Module Level 1](https://www.w3.org/TR/css-view-transitions-1/)
