# Design System

<!-- impeccable:design-schema 1 -->

## Aesthetic Direction

**Theme:** Industrial Engineering Slate & Emerald Dark Mode  
**Personality:** Precision-engineered, authoritative, high-density, and trustworthy. Built specifically for engineering directors, bidding managers, and legal/financial auditors handling high-stakes public/private procurement.

## Color Palette

### Base Surfaces
- `--surface-base`: `#0B0F17` (Deep Obsidian Void)
- `--surface-card`: `#131924` (Slate Charcoal Container)
- `--surface-card-hover`: `#1A2332` (Elevated Slate Hover)
- `--surface-border`: `#2A364F` (Subtle Industrial Border)
- `--surface-glass`: `rgba(19, 25, 36, 0.75)` (Glassmorphism backdrop-blur)

### Brand & Accents
- `--emerald-500`: `#10B981` (Primary Emerald Glow - High Viability / Go)
- `--emerald-400`: `#34D399` (Bright Emerald Accent)
- `--emerald-900`: `rgba(16, 185, 129, 0.15)` (Emerald Tint Surface)
- `--cyan-500`: `#06B6D4` (Bentley Suite / BIM Accent)
- `--amber-500`: `#F59E0B` (Medium Viability / Conditional Warning)
- `--rose-500`: `#EF4444` (No-Go / Critical Compliance Discrepancy)

### Typography Colors
- `--text-primary`: `#F8FAFC` (Pure Slate White)
- `--text-secondary`: `#94A3B8` (Muted Steel Slate)
- `--text-tertiary`: `#64748B` (Faded Subtext)
- `--text-emerald`: `#34D399` (Highlighted Metric Accent)

## Typography

- **Primary Sans:** `Inter`, system-ui, sans-serif (UI text, controls, navigation)
- **Monospace / Numeric:** `JetBrains Mono`, monospace (Financial amounts, NIT, UNSPSC codes, Go/No-Go scores, percentages)

### Scale
- `text-xs`: 0.75rem (12px) - Badges, metadata tags
- `text-sm`: 0.875rem (14px) - Table data, form inputs, secondary labels
- `text-base`: 1rem (16px) - Body text, key labels
- `text-lg`: 1.125rem (18px) - Section headers, card titles
- `text-xl`: 1.25rem (20px) - Modal titles, subsection headers
- `text-2xl`: 1.5rem (24px) - KPI titles, main panel headers
- `text-3xl`: 1.875rem (30px) - Main Viability Score Display

## Layout & Spatial System

- **Grid System:** 12-column responsive layout with compact padding for maximum information density.
- **Spacing Units:** 4px, 8px, 12px, 16px, 24px, 32px.
- **Card Radius:** `rounded-lg` (8px) for crisp industrial structure.
- **Border Treatment:** 1px solid `--surface-border` with subtle hover glow (`box-shadow: 0 0 15px rgba(16, 185, 129, 0.1)`).

## Key UI Components

### 1. Score Gauge & Go/No-Go Badge
- **Go Badge (80-100 pts):** Emerald background glow (`#10B981` badge with `#34D399` text and pulse dot).
- **Conditional Badge (50-79 pts):** Amber background glow (`#F59E0B` badge).
- **No-Go Badge (0-49 pts):** Rose background glow (`#EF4444` badge).

### 2. High-Density Audit Table (Pliegos vs RUP/ISO 19650)
- Sticky header with slate background.
- Row zebra striping with subtle hover state (`#1A2332`).
- Status indicators for RAG criteria (Green = Cumple, Yellow = Observación, Red = Inhabilitado).

### 3. CRM Pipeline Cards & Funnel
- Stage columns: *Borrador/Carga*, *En Evaluación Go/No-Go*, *Observaciones Enviadas*, *Propuesta Presentada*, *Ganada*, *Perdida*.
- Draggable / clickable cards with financial value ($ COP) highlighted in JetBrains Mono.

### 4. BIM & Bentley Quotation Calculator
- Interactive line items (OpenBuildings, SYNCHRO 4D, MicroStation, ProjectWise).
- Automated COP conversion with real-time tax & discount breakdown.

## Motion & Micro-interactions

- **Transitions:** Fast, crisp transitions (`150ms ease-out` for hover states, `250ms cubic-bezier(0.16, 1, 0.3, 1)` for panels/modals).
- **Score Counter:** Smooth numerical counter animation on Go/No-Go score calculation.
- **Interactive Feedback:** Micro-bounce on primary buttons, glowing borders on focused search/filter fields.

## Quality Standards

- **Color Contrast:** Minimum 4.5:1 ratio for body text, 3:1 for large graphical indicators (WCAG AA compliant).
- **Responsiveness:** Full support for desktop ultra-wide displays (high-density split screens) down to laptop screens.
- **No Placeholders:** All data displayed represents real Colombian public procurement structures (SECOP II, RUP 2026, NTC-ISO 19650).
