# DESIGN.md : AyrusDev Portfolio

## Design Read
Reading this as: Personal interactive engineering portfolio for recruiters, clients, and fellow IT developers, in an Editorial Tech Clean Material 3 style, dial ENERGY 2 / RHYTHM 2 / MOTION 2.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

## Brand Identity & Direction
- **Owner:** Surya Subekti (`AyrusDev`), Mahasiswa S1 Ilmu Komputer, Universitas Putra Bangsa
- **Visual Language:** Editorial Tech Clean (Material Design 3 semantic architecture adapted for web)
- **Theme Policy:** Full Light (`default`) and Dark (`[data-theme="dark"]`) modes with an interactive persistent toggle in the top navigation bar.
- **Identity Motif:** *Architectural Coordinate Index* : calm monospace section indices (`01` through `05`), hairline structural dividers (`outline-variant`), and schematic project preview frames instead of decorative neon glows or fake terminal mockups.

## Color System (Material 3 Semantic Roles)
Palette limits active colors to 2 core families (warm/deep mineral neutrals + deep teal primary) plus 1 muted sage secondary family, with semantic error roles reserved strictly for validation and failure states (R-29). All pairs verified via `skills2/antislop-human/contrast-check.py`.

### Light Theme (`:root`)
- `--md-surface`: `#F7F6F2`
- `--md-surface-container-lowest`: `#FFFFFF`
- `--md-surface-container-low`: `#F1EFE9`
- `--md-surface-container`: `#EAE7DF`
- `--md-surface-container-high`: `#E1DDD3`
- `--md-on-surface`: `#171A19` (16.21:1 on surface)
- `--md-on-surface-variant`: `#4C5350` (7.30:1 on surface, 5.82:1 on container-high)
- `--md-outline`: `#69716E` (4.64:1 on surface, 5.01:1 on white)
- `--md-outline-variant`: `#C9C5BA`
- `--md-primary`: `#0E6B64` (5.87:1 on surface)
- `--md-on-primary`: `#FFFFFF` (6.35:1 on primary)
- `--md-primary-container`: `#D3EFEA`
- `--md-on-primary-container`: `#08403C` (9.57:1 on primary-container)
- `--md-secondary`: `#3E5654`
- `--md-secondary-container`: `#DCE6E4`
- `--md-on-secondary-container`: `#1F302E` (10.84:1 on secondary-container)
- `--md-error`: `#B42318` (6.08:1 on surface)
- `--md-on-error`: `#FFFFFF` (6.57:1 on error)
- `--md-error-container`: `#FEE4E2`
- `--md-on-error-container`: `#7A271A` (8.16:1 on error-container)

### Dark Theme (`[data-theme="dark"]`)
- `--md-surface`: `#101413`
- `--md-surface-container-lowest`: `#0B0E0D`
- `--md-surface-container-low`: `#161B1A`
- `--md-surface-container`: `#1C2221`
- `--md-surface-container-high`: `#252C2B`
- `--md-on-surface`: `#F1F3F2` (16.65:1 on surface)
- `--md-on-surface-variant`: `#B4BDB9` (9.65:1 on surface, 7.41:1 on container-high)
- `--md-outline`: `#7D8884` (5.06:1 on surface, 4.40:1 non-text border on container)
- `--md-outline-variant`: `#2E3735`
- `--md-primary`: `#5BD3C7` (10.24:1 on surface, 8.91:1 on container)
- `--md-on-primary`: `#072B28` (8.36:1 on primary)
- `--md-primary-container`: `#13433F`
- `--md-on-primary-container`: `#C2F2EC` (9.04:1 on primary-container)
- `--md-secondary`: `#A6BEBA`
- `--md-secondary-container`: `#263533`
- `--md-on-secondary-container`: `#D6E5E2` (9.86:1 on secondary-container)
- `--md-error`: `#F97066` (6.66:1 on surface)
- `--md-on-error`: `#3D0A06` (6.06:1 on error)
- `--md-error-container`: `#55160C`
- `--md-on-error-container`: `#FEE4E2` (11.56:1 on error-container)

## Typography
- **Display & Headings:** `Plus Jakarta Sans` (weights 600, 700) with fluid `clamp()` sizing.
- **Body & Controls:** `Instrument Sans` (weights 400, 500, 600), comfortable 1rem base and bounded reading measure (`max-width: 65ch`).
- **Index & Technical Metadata:** `IBM Plex Mono` (weights 400, 500), strictly for coordinate numbers (`01`..`05`), years, and version/status indicators, never for large headings.

## Shape, Elevation & Effects Discipline
- **Radius Scale (R-11):** `--radius-xs: 6px` (tags/inputs), `--radius-sm: 10px` (buttons/chips), `--radius-md: 14px` (nested panels), `--radius-lg: 20px` (featured containers/dialogs). Pill radius reserved only for dedicated filter/navigation tab indicators where purposeful.
- **Elevation (R-12):** Tonal surface shifts handle routine section hierarchy. Shadows appear only on floating layers (scrolled header, modal dialogs, snackbar feedback).
- **Glassmorphism Cap (R-10):** Applied strictly to 1 element: the sticky top navbar when scrolled (`backdrop-filter: blur(12px)`).
- **Glow Cap (R-13):** Zero decorative glows (`0` elements).

## One-Line Decision Reasons (R-31)
- **Color:** Warm stone paper in light mode and deep slate-charcoal in dark mode paired with one deep teal accent (`#0E6B64` / `#5BD3C7`) keep technical case studies readable for recruiters without generic blue-purple AI gradients.
- **Typography:** `Plus Jakarta Sans` headings establish clean geometric authority alongside `Instrument Sans` body readability, while `IBM Plex Mono` serves only small section indices (`01`..`05`) and years to reflect engineering discipline without terminal clichés.
- **Layout & Rhythm:** Varying section structures (asymmetric 7/5 hero, two-column biography with structured rows, single focal Spotify panel, featured + grid portfolio showcase, and two-column contact plus realtime guestbook) satisfy RHYTHM 2 and prevent monotonous card repetition.
- **Spacing:** A 4px base scale bounds readable prose width to ~65ch while tightening mobile vertical padding by half so narrow viewports never scroll through empty voids.
- **Containment & Cards:** Education and experience entries use structured divided lists instead of wrapping every row in a card, reserving card containment strictly for scannable portfolio projects and certificates.
- **3D Visual:** An interactive 3D hanging lanyard ID card featuring the owner's portrait, metallic clasp, and drag-and-fling Verlet strap physics replaces generic abstract shapes, with single-pointer Swing/Flip buttons, viewport pause, and a static card fallback under `prefers-reduced-motion`.
- **Custom Icons:** Minimal bespoke 1.75px stroke geometric SVGs replace off-the-shelf icon libraries so controls match the editorial line weight and carry semantic clarity.
