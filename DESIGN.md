# Design System — Eigib Barbershop (Dark Editorial Architectural)

Synthesized from Mugen Studio, Elian Kent, RAWLINE, DG Cinema, Astrox Salon, Poch Studio, Cal.com, and adxy.dev footer.

## Surface & Palette (Dark Mode Only)
- **Void Canvas (`--bg-void`)**: `#09080a`
- **Surface / Card (`--bg-surface`)**: `#111111`
- **Elevated Booking Card (`--bg-elevated`)**: `#171717`
- **Inset Control / Slot (`--bg-inset`)**: `#0f0f0f`
- **Available Calendar Tile (`--bg-tile`)**: `#2a2a2a` / `#404040`
- **Primary Phosphor Ink (`--text-primary`)**: `#f8f3f3` / `#ffffe3`
- **Muted Silver Ink (`--text-muted`)**: `#a3a3a3`
- **Signal Crimson Accent (`--accent-crimson`)**: `#ea301f` (hover `#d62818`)
- **Warm Cream Contrast (`--accent-cream`)**: `#FFF4DF` (dark ink `#111111` on cream fills)
- **Hairline Borders**: `--border-subtle: rgba(255, 244, 223, 0.14)`, `--border-strong: rgba(255, 244, 223, 0.28)`, `--border-active: #828282`

## Typography
- **Display (`--font-display`)**: `Host Grotesk` (600, 700, 800), tight tracking `-0.04em`, uppercase/sentence editorial split-tone (`#f8f3f3` + `#a3a3a3`).
- **Body & UI (`--font-sans`)**: `Inter Tight` (400, 500, 600), minimum `16px` on form inputs/selects/textareas.
- **Technical Mono (`--font-mono`)**: `Azeret Mono` (400, 500, 600, 700) with `tabular-nums` for prices, slots, booking codes, and clock.
- **Editorial Accent (`--font-serif`)**: `Source Serif 4` italic (500, 600, 700) for dual-font section lockups.

## Geometry, Motion & Android Native Rules
- **Sharp Architectural Geometry**: `0px` radius on structural grid containers, service rows, product cards, and inputs; `rounded-md` (`8px–10px`) strictly on Cal.com-inspired booking slots/calendar tiles and circular avatars/bottom dock pills.
- **Viewfinder Crosshairs & Rails**: Subtle `1px` architectural gridlines and `+` fiducial corner ticks around key frames.
- **Motion Discipline (`animate` + `emil-design-eng`)**:
  - Custom curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`.
  - GPU-composited `transform` and `opacity` only; `< 300ms` UI micro-interactions; `:active` scale `0.97` instant tactile feedback; hover effects gated behind `@media (hover: hover) and (pointer: fine)`; `prefers-reduced-motion` respected globally via `MotionConfig`.
- **Footer**: Two-layer `adxy.dev`-inspired animated monochrome crowd `<canvas>` (`overflow-hidden`) beneath a frosted glassmorphic Eigib Barbershop bar.
