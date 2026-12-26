# `maintain` — Design Philosophy & UI Specification

![Design System Preview](./assets/design-system-preview.jpg)

`maintain` should feel like a calm, well-kept home—never like enterprise ticket software, a noisy habit-streak game, or a cold clinical utility. Anyone in an Indian household, from a 25-year-old setting up the house to a 70-year-old parent checking why the washing machine needs a rinse, should feel immediately comfortable picking it up.

---

## 1. Core Visual Rules

### No Sharp Edges
Physical home maintenance already carries enough sharp corners and intimidation. The interface removes all visual harshness:
- **Cards & Appliance Tiles:** `24px` corner radius (`border-radius: 24px`) with soft, warm paper elevation instead of harsh `1px` boxy borders.
- **Bottom Sheets & Modals:** `32px` top corner radius that slides up gently like a heavy paper card.
- **Buttons, Chips & Badges:** Full pill geometry (`9999px` radius)—every interactive action looks immediately touchable and friendly.
- **Icons, Gauges & Dividers:** Rounded stroke caps and joins (`stroke-linecap: round`, `stroke-linejoin: round`) at `2px` weight; soft tonal washes instead of sharp divider lines.

### Editorial Line-and-Wash Artwork & Hugeicons Squircle Glyphs
- **Hero & Onboarding Editorial Art:** Hand-crafted warm ink-and-watercolor illustrations anchor major moments and documentation.
- **Appliance & Variant Icons (`Hugeicons Rounded`, MIT License):** Every appliance tile, variant card (*Front-Load vs. Top-Load*, *Split vs. Window*, *Petrol vs. EV Scooty/Car*, *RO vs. UV*), and DIY playbook step uses **Hugeicons continuous squircle vectors** (`stroke-linecap: round`, `stroke-linejoin: round`) seated on a soft watercolor cushion (`#E3EFE6` Sage, `#F7EBDA` Ochre, `#F6E2DC` Terracotta, `#E2EAF1` Slate) with a subtle `22%` inner duotone tint and glowing care-point indicators.

---

## 2. Color System: Warm Paper & Organic Ink

Pure `#FFFFFF` backgrounds glare in bright rooms and strain older eyes, while pitch-black `#000000` text feels harsh. The entire palette is lifted directly from our editorial illustrations—warm paper surfaces paired with muted, natural pigments:

| Token | Hex | Role in the App |
| --- | --- | --- |
| `Paper Background` | `#FAF6F0` | Primary app canvas — warm, glare-free off-white paper |
| `Card Surface` | `#F2ECE1` | Soft recessed or elevated card fill without needing hard borders |
| `Elevated Sheet` | `#FFFDF9` | Active cards, swipe deck, and bottom sheets |
| `Charcoal Ink` | `#23201D` | Primary headings and body copy (`> 13:1` AAA contrast on paper) |
| `Warm Graphite` | `#59534C` | Secondary labels and helper text (`> 6.5:1` AA/AAA contrast) |
| `Soft Stone` | `#DED5C7` | Subtle pill outlines and inactive track rings |
| `Sage Green` | `#4E7D5B` *(wash `#E3EFE6`)* | **Healthy (`85–100`)** — cared-for state, completed checkups, "I knew" action |
| `Warm Ochre` | `#B8782A` *(wash `#F7EBDA`)* | **Due Soon (`60–84`)** — gentle weekend nudge, never alarming |
| `Terracotta` | `#BF533D` *(wash `#F6E2DC`)* | **Needs Care (`< 60`)** — warm clay prompt instead of panic-inducing neon red |
| `Slate Blue` | `#4C6B84` *(wash `#E2EAF1`)* | Playbook steps, water/seasonal badges, and warranty shields |

> **Accessibility rule:** Color is never the sole indicator of health. Every status combines **color + plain label + soft icon shape** (*Healthy* checkmark, *Due Soon* clock, *Needs Care* wrench) so color-blind and older users never have to guess what a shade means.

---

## 3. Typography: Feeling at Home & Built for Older Eyes

Tiny, trendy grey text is banned. A parent or grandparent should be able to read every screen comfortably at arm's length without hunting for reading glasses.

### Font Pairing
1. **Headings & Warm Moments — `Fraunces` (Soft setting)**
   An open-source, rounded old-style serif with zero sharp spurs (`SOFT = 100`). It gives screen titles, appliance names, and *"Did You Know?"* prompts the comforting feel of a printed household handbook rather than a tech startup app.
2. **Body, Instructions & Controls — `Atkinson Hyperlegible Next` *(fallback: `Plus Jakarta Sans` / `Nunito`)***
   Developed with the Braille Institute specifically for low-vision and older readers. Characters that look alike in standard sans-serifs (`1`, `I`, `l`, `0`, `O`) have distinct, unmistakable shapes and wide-open apertures, while keeping a warm, rounded friendliness.
3. **Numbers, Scores & Rupee Costs — Tabular Figures (`tabular-nums`)**
   Used on the `0–100` Home Health Score, intervals (`Every 3 weeks`), and repair cost estimates (`₹800 – ₹3,500`) so numbers stay clean and scannable.

### Senior-Friendly Type Scale
- **App / Screen Title:** `28px` (`Fraunces SemiBold`, line-height `1.25`)
- **Card Heading / Appliance Name:** `21px` (`Fraunces Medium` or `Atkinson Bold`, line-height `1.3`)
- **Body & DIY Step Copy:** **`18px` minimum** (`Atkinson Regular`, line-height `1.55`) — short 1–2 sentence chunks, never walls of prose
- **Buttons & Primary Pills:** **`18px`** (`Atkinson SemiBold`)
- **Helper / Frequency Meta:** **`15px` minimum** (nothing in the entire app renders smaller than `15px`)
- **OS Font Scaling:** All cards use vertical auto-layout so users with system Large Text (`130%–150%`) never experience clipped labels.

---

## 4. Interaction Philosophy: Zero Typing & Intergenerational Ease

Keyboards create friction, typos, and frustration—especially for older users or anyone standing next to an appliance with one hand busy.

### The "Don't Make People Type" Rules
- **Tap illustrated tiles instead of searching:** Adding appliances happens by tapping big visual cards grouped by room/use (*Laundry, Kitchen, Cooling, Vehicles, Tech*).
- **Visual 2-choice variant cards instead of dropdowns:** When a variant changes upkeep, show two big illustrated tiles side-by-side—for example, **Top-Load Washer** vs. **Front-Load Washer**—with a 4-word plain label underneath. One tap and move on.
- **Swipe *or* Big Buttons (Never Gesture-Only):** Younger users love swiping left/right on the *"Did You Know?"* deck, while older generations often mistrust hidden swipe gestures. Every swipe card displays **two oversized pill buttons directly below the card**:
  - Left Pill (Terracotta wash): **`Didn't Know`**
  - Right Pill (Sage wash): **`I Knew This`**
  Both swiping and tapping trigger the exact same smooth card transition.
- **Snap + Tap for Warranties (Zero Form Entry):** Adding a warranty never asks for serial numbers or typed dates. Snap a photo of the bill/box, tap **`Bought This Month`** (or a simple Month/Year wheel), and tap one duration pill (**`1 Year`**, **`2 Years`**, **`5 Years`**).
- **Quick Stepper Pills for Mileage:** When updating a car or scooty check, offer large one-tap increment pills (**`+250 km`**, **`+500 km`**, **`+1,000 km`**) instead of forcing raw numeric keypad entry.

### Ergonomics & Forgiving Navigation
- **Minimum Touch Target:** **`56pt × 56pt`** for primary actions (minimum `48pt` everywhere else), with at least `12pt` breathing room between neighbors to prevent accidental taps.
- **Flat, 3-Tab Structure (Max 1 Level Deep):**
  1. **`Home`** — Calm Home Health ring + the 1–3 items asking for care right now.
  2. **`My House`** — Visual grid of your appliances and vehicles (tap `+ Add Item` anytime as you check more of your house).
  3. **`Warranties`** — Visual shelf of active warranties sorted by what expires next, with invoice photos one tap away.
- **No Hidden Menus & Instant Undo:** No hamburger drawers, no long-press secrets, no swipe-to-delete traps. Every action that marks a task complete shows a calm 6-second **`Undo`** pill at the bottom of the screen.

---

## 5. Core User Flows

```mermaid
flowchart TD
    A["Open maintain (No Sign-Up Wall)"] --> B["Tap Household Appliances from Visual Grid"]
    B --> C{"Has Variant?"}
    C -- "Yes (e.g. Washer)" --> D["Tap Illustrated Variant Tile (Front-Load vs Top-Load)"]
    C -- "No (e.g. Dyson)" --> E["Build Tailored 'Did You Know?' Deck"]
    D --> E
    E --> F["Swipe or Tap Pill: 'Didn't Know' vs 'I Knew This' (Shows Failure Risk + ₹ Repair Cost)"]
    F --> G["Land on Calm Home Screen (Honest Day-1 Health Score + Top 2 Quick Checks)"]
    G --> H["Tap an Amber/Terracotta Card -> Step-by-Step Visual 2-Min Playbook"]
    H --> I["Tap Big 'Done' Pill -> Score Gently Rises + Instant Positive Feedback"]
```

### Anatomy of the 3 Key Screens

1. **The *"Did You Know?"* Card**
   - *Top:* Soft watercolor illustration highlighting the exact hidden part (e.g., front-load bottom drain flap).
   - *Middle (Large `20px` type):* Plain 2-line fact + what goes wrong if ignored.
   - *Cost Pill:* Soft slate/terracotta badge — **`Technician visit: ₹800 – ₹3,500 · DIY: 4 mins`**.
   - *Bottom:* Two full-height `56pt` pill buttons (**`Didn't Know`** / **`I Knew This`**) that mirror left/right card swipes.

2. **The Home Screen**
   - *Header:* Warm greeting + soft circular **Home Health Ring (`0–100`)** with a plain one-sentence summary (*"Your house is in good shape — 2 quick checks this weekend"*).
   - *Focus Stack:* Only shows what needs attention soon (amber) or is overdue/approaching warranty expiry (terracotta), capped at 3 cards on screen so it never feels overwhelming. Everything healthy stays tucked quietly inside **`My House`**.

3. **The 2-Minute DIY Playbook**
   - **One physical step per card** instead of a scrollable manual—so someone holding the phone next to a washing machine or scooty reads one large illustration + one clear sentence (`18px–20px`), taps a wide **`Next Step`** pill with their thumb, and finishes with a single satisfying **`All Done`** tap.
