# `maintain` — Screen Flows & Functional Specification

This document maps out every screen in `maintain`, how screens connect, what data each screen reads/writes, and how the UI stays effortless for all ages—with **no login screen** and **near-zero typing** (following [design.md](./design.md)).

---

## 1. End-to-End Navigation Map

The app has two modes:
1. **First-Run Setup** (runs once when the house has `0` items—takes under 90 seconds).
2. **Everyday 3-Tab Shell** (`Home`, `My House`, `Warranties`) with slide-up rounded bottom sheets (`32px` radius) for focused single-task flows.

```mermaid
flowchart TD
    Launch["App Launch (No Login — Auto-Loads Personal Household)"] --> HasItems{"Has >= 1 Item?"}

    %% First-Run Onboarding
    HasItems -- "No (First Run)" --> S1["Screen 1: Tap-to-Add Appliance Grid"]
    S1 --> NeedsVar{"Selected Items Have Variants?"}
    NeedsVar -- "Yes" --> S2["Screen 2: Visual Variant Picker (e.g. Front-Load vs Top-Load)"]
    NeedsVar -- "No" --> S3["Screen 3: 'Did You Know?' Swipe / 2-Pill Deck"]
    S2 --> S3
    S3 --> TabHome

    %% Everyday 3-Tab Shell
    HasItems -- "Yes" --> TabHome["Tab 1: Home (Health Ring + Top 3 Focus Cards)"]
    TabHome <--> TabHouse["Tab 2: My House (Visual Inventory Grid)"]
    TabHouse <--> TabWarranties["Tab 3: Warranties (Expiry Shelf + Pre-Expiry Alerts)"]
    TabHome <--> TabWarranties

    %% Focused Sheets
    TabHome --> S5["Sheet: 2-Minute DIY Playbook (1 Step Per Card)"]
    S5 --> DoneToast["Score Jump Animation + 6s Undo Pill"]

    TabHouse --> S6["Screen: Item Detail (Tasks, Mileage Pills, Saved Notes)"]
    TabHouse --> AddMore["+ Add Item (Reuses Screen 1 -> 2 -> Mini Swipe Deck)"]
    S6 --> S5
    S6 --> S7["Sheet: Snap Warranty (Camera + Duration Pills)"]
    TabWarranties --> S7
```

---

## 2. First-Run Onboarding Flows

### Screen 1: Tap-to-Add Appliance Grid (`Pick What's in Your House`)
- **Goal:** Build the household inventory in 15 seconds without a search bar or keyboard.
- **Layout:**
  - Warm `Fraunces` heading: *"What do you have at home?"*
  - Horizontal category filter pills: **`All`**, **`Cleaning & Laundry`**, **`Cooling & Water`**, **`Garage`**, **`Tech`**.
  - 2-column grid of `24px`-rounded cards (`#F2ECE1` paper fill) featuring line-and-wash illustrations + `18px` labels:
    - *Washing Machine*, *Cordless Vacuum*, *Air Conditioner*, *Water Purifier*, *Geyser*, *Refrigerator*, *Car*, *Scooty*, *Laptop*, *Television*, *Phone*.
- **Interactions:**
  - Tapping a tile toggles a soft **Sage Green** wash (`#E3EFE6`) and rounded checkmark badge in the corner.
  - Want two laptops (`15" Pro` and `13" Pro`)? A subtle `+` quantity pill appears on selected tiles (`1` → `2`) so you can add two laptops or two ACs without leaving the grid.
  - Sticky bottom pill CTA (`56pt` tall): **`Continue (7 items)`**.

---

### Screen 2: Visual Variant Picker (`Which Kind Do You Have?`)
- **Goal:** Ask *only* the variant questions that materially change maintenance tasks—skip items that don't need one (like a TV or stick vacuum).
- **When it triggers:** Loops automatically through only the selected items that have variants (`1 of 3`, `2 of 3`...).
- **Variants asked:**
  - **Washing Machine:** **`Front-Load`** *(door gasket + bottom drain pump trap + descale)* vs. **`Top-Load`** *(in-drum lint trap + tub clean)*
  - **Air Conditioner:** **`Split AC`** *(indoor mesh filters + indoor/outdoor drain flush)* vs. **`Window AC`** *(slide-out filter + chassis drain tray)*
  - **Scooty / Car:** **`Petrol`** *(engine oil, air filter, cables, tires)* vs. **`Electric (EV)`** *(battery health, brakes, tires)*
  - **Water Purifier:** **`RO Purifier`** *(pre-filter sediment + membrane cycle)* vs. **`UV / Gravity`** *(candle/lamp clean)*
- **Interactions:**
  - Two large side-by-side illustrated cards occupying the middle of the screen with plain labels underneath.
  - **Single-tap auto-advance:** Tapping `Front-Load` highlights the card and smoothly glides to the next variant question (with a top-left `Back` pill if mis-tapped).

---

### Screen 3: The *"Did You Know?"* Swipe Deck (`Quick House Check`)
- **Goal:** Deliver an immediate *"Aha!"* moment, teach real failure consequences + technician costs, and calibrate Day-1 Home Health so an uninspected house doesn't start at a fake `100/100`.
- **Deck Generation:** Pulls the top `1` high-impact maintenance card per selected appliance/variant (typically 5–8 cards total).
- **Card Anatomy (`#FFFDF9` elevated card, `28px` radius):**
  1. **Progress Dots:** Simple soft dots at the top (`Card 2 of 6`).
  2. **Illustration:** Line-and-wash cutaway highlighting the exact hidden part in watercolor (e.g., front-load bottom-right drain flap).
  3. **The Fact (`20px` bold):** *"Your front-load washer has a hidden coin & lint trap behind the bottom flap."*
  4. **What Goes Wrong (`18px` body):** *"If it clogs, water stops draining mid-cycle (`E18`) and can burn out the drain pump."*
  5. **Cost & Effort Pill:** Soft terracotta/slate badge — **`Technician visit: ₹800 – ₹3,500  ·  DIY: 4 mins`**.
- **Dual Input (Swipe *or* Big Buttons):**
  - Users can swipe the card **Left** or **Right**, *or* tap the two oversized `56pt` pill buttons fixed beneath the card:
    - **`Didn't Know`** *(Terracotta wash)* → Seeds task wear at `w_0 = 1.05` (*Needs a first check*), pins its 2-minute playbook to the Home screen.
    - **`I Knew This`** *(Sage wash)* → Seeds task wear at `w_0 = 0.35` (*Healthy*), keeps it quiet until due.
- **Exit Transition:** After the last card, smoothly reveals the **`Home`** tab with the freshly calculated Home Health Score.

---

## 3. Everyday 3-Tab Shell & Focused Sheets

### Screen 4: `Home` Tab (`Home Health Dashboard`)
- **Goal:** Answer *"Is my house okay, and is there anything quick I can do this weekend?"* in one 2-second glance.
- **Layout:**
  1. **Home Health Ring (`0–100`):**
     - Large, calm circular gauge with rounded stroke caps colored by band (**Sage `85–100`**, **Warm Ochre `60–84`**, **Terracotta `< 60`**).
     - Plain one-line summary beneath in `Fraunces`: *"Your house is in good shape — 2 quick checks soon."*
  2. **Focus Stack (Capped at Top 3 Cards):**
     - Never dumps 15 overdue tasks on screen. Surfaces at most the **3 highest-priority items** (ranked by `criticality` × wear ratio + any warranty expiring within 30 days).
     - Each card shows: Appliance icon + name, task title (*"Clean drain pump trap"*), estimated time pill (`4 mins`), and two clear pills:
       - Primary Pill: **`Show Me How`** (opens the 2-Minute DIY Playbook)
       - Secondary Pill: **`Already Done`** (marks complete immediately for tasks you already know by heart)
  3. **All-Clear State:** When nothing is in Amber or Terracotta, shows a calm sunlit house illustration: *"Everything is taken care of. Nothing due right now."*

---

### Screen 5: `2-Minute DIY Playbook` Sheet (Guided Step Cards)
- **Goal:** Let someone crouched next to a washing machine or standing beside a scooty perform upkeep confidently with one thumb—zero fear of snapping a latch or spilling water.
- **Layout (`32px` slide-up full sheet, 1 physical step per card):**
  - **Header:** Task title + step counter (`Step 1 of 4`) + `Close` pill.
  - **Prep Card (Step 0, if tools/supplies needed):** Big clear icons showing *what to grab first*—e.g., *"Grab a shallow baking tray + an old towel (no screwdriver needed)."*
  - **Action Cards (`Step 1..K`):**
    - Large watercolor diagram showing the exact latch direction, tab color, or hose plug.
    - Single clear instruction in `20px` `Atkinson Hyperlegible` (max 2 sentences).
    - Optional caution chip in Warm Ochre (*"Drain the thin black hose before unscrewing the main cap"*).
  - **Bottom Controls:** Large **`Previous`** and **`Next Step`** pills (`56pt` height).
  - **Completion Card:** Big Sage Green **`Mark Done`** pill → triggers a gentle ring boost (`72 → 87`), logs completion timestamp (and current odometer reading if vehicle), plus an optional one-tap **`Add a note or part photo for next time`**.
  - **Safety Net:** Returning to `Home` shows a 6-second **`Marked done · Undo`** pill at the bottom.

---

### Screen 6: `My House` Tab & `Item Detail` Screen
- **Goal:** Browse everything in the house, add new appliances as you inspect more rooms, and store model-specific notes or vehicle mileage.
- **`My House` Grid:**
  - Category filter pills at top.
  - 2-column grid of owned items. Each tile shows its illustration, nickname (e.g., *`15" MacBook Pro`*, *`Bosch Washer`*), and a mini circular health badge (`91` Sage, `53` Terracotta).
  - Trailing **`+ Add Item`** dashed-wash card → opens Screen 1 → Screen 2 → a mini 1–2 card *"Did You Know?"* swipe check just for that new item.
- **`Item Detail` Screen (1 level deep when tapping an item):**
  - **Top Card:** Item illustration, editable nickname pill (pre-filled automatically so typing is optional!), overall item health score, and **Warranty Pill** (*"In warranty · 4 months left"* or *"+ Snap Warranty Bill"*).
  - **Vehicle Mileage Bar *(only for Car / Scooty)*:** Current estimated km + three big one-tap stepper pills (**`+250 km`**, **`+500 km`**, **`+1,000 km`**) so updating mileage takes two taps without opening a keyboard.
  - **Routine Care List:** Every maintenance task for this item showing status dot, `How Often` label (*"Every 1–2 months"*), last done relative label (*"3 weeks ago"*), and tap-to-open Playbook.
  - **My Saved Supplies & Notes:** Optional photo/note slot for consumable specifics (e.g., photo of the exact engine oil bottle or Bosch descaler box).

---

### Screen 7: `Warranties` Tab & `Snap Warranty` Sheet
- **Goal:** Catch defects *before* warranty coverage runs out, and keep every invoice photo one tap away without typing serial numbers.
- **`Warranties` Shelf:**
  - **Top Alert Section (`Pre-Expiry Checkups`):** Any item within **30 days of warranty expiry** rises to the top in a Warm Ochre card: *"Bosch Washer warranty ends in 24 days — run a 3-minute sound, leak & spin check while repairs are still free."*
  - **Active Warranties List:** Rounded cards showing item icon, days/months remaining bar, and a **`View Bill Photo`** pill.
  - **Expired / Not Added Yet:** Dimmed shelf at the bottom with a one-tap **`+ Snap Bill`** pill.
- **`Snap Warranty` Sheet (Zero Typing):**
  1. **Step 1 — Photo:** Native camera viewfinder frames the paper invoice, box sticker, or warranty card (`Snap Photo` or `Pick from Photos`).
  2. **Step 2 — When Bought:** Big quick pills (**`This Month`**, **`Last Month`**) or a large, high-contrast **Month + Year drum wheel** (no tiny calendar grid!).
  3. **Step 3 — Warranty Length:** Big duration pills: **`6 Months`**, **`1 Year`**, **`2 Years`**, **`3 Years`**, **`5 Years`**, plus an optional toggle pill for extended part coverage (**`+ Motor / Compressor (10 Yrs)`**).
  4. **Save:** Automatically computes expiry date and schedules the 30-day **Pre-Expiry Checkup** trigger (see [DECAY_ALGORITHM.md](./DECAY_ALGORITHM.md#3-pre-warranty-expiry-inspection-trigger)).
