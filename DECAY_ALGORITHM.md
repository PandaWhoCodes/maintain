# Decay & Home Health Score Algorithm

Traditional reminder apps treat every household task like a flat calendar alarm ("Remind me every 90 days"). Physical machines do not wear down on flat calendar schedules:

- A **scooty or car** wears down by *kilometers driven* **and** *calendar time* (rubber, oil, and batteries degrade even when parked), accelerated during monsoon months.
- A **front-load washing machine** builds limescale faster in hard-water areas and heavy weekly laundry loads than in a single-person home.
- A **cooling or heating appliance** works hard for four to six months of the year and sits nearly idle the rest.
- An **in-warranty appliance** needs an intentional checkup *before* its warranty expires, regardless of its routine cleaning cycle.

This document outlines the sample scoring model `maintain` uses to turn heterogeneous wear patterns into a single, calm **Home Health Score (`0–100`)**.

---

## 0. Day-1 Calibration via the *"Did You Know?"* Swipe Deck

When a user first taps their household appliances and variants (e.g., *Front-Load* vs. *Top-Load* washing machine), `maintain` does not blindly initialize every item at `100/100`. Instead, the onboarding swipe deck seeds initial wear (`w_0`) without forcing tedious date entry:

- **Right Swipe (`I knew`)** → User already knows about this upkeep step. Initialize gently (`w_0 = 0.35`, **Healthy — `93/100`**) with an optional tap to log if they just did it recently (`w_0 = 0.0`).
- **Left Swipe (`I didn't know`)** → User has likely never performed this maintenance on an appliance they already live with. Seed as due for a baseline check (`w_0 = 1.05`, **Overdue — `55/100`**) so their Day-1 Home Health Score reflects real uninspected risk and gives an instant jump as soon as they complete that first check.

---

## 1. Effective Wear Ratio (`w`) Per Maintenance Task

Every asset (e.g., *Bosch Washing Machine*, *Scooty*) has `1..N` maintenance tasks (e.g., *Clean drain pump trap*, *Drum descale*, *Oil & brake check*). Each task tracks an **effective wear ratio** `w >= 0`, where:

- `w = 0.0` → just maintained
- `w = 1.0` → due right now
- `w > 1.0` → overdue

Depending on how a component physically degrades, `w` is calculated using one of three wear modes.

### Mode A: Season-Weighted Time Decay
Used for items whose workload varies heavily by weather or season (e.g., AC filter & drain flush, geysers, monsoon rust/cable checks).

Each calendar day `d` since the last maintenance event carries a **seasonal load multiplier** `s(d)` (for example: `1.6` in peak dusty summer or humid monsoon, `1.0` in moderate months, `0.25` when idle in winter):

```ts
effectiveDays = sum(s(d) * environmentFactor for d in daysSinceLastDone)
w = effectiveDays / baseIntervalDays
```

- `environmentFactor` adjusts for local realities (e.g., `1.25` for hard water on washing machine descaling, or `1.3` for high-dust street-facing rooms).

### Mode B: Dual-Trigger Usage + Time Decay
Used for vehicles (*Car*, *Scooty*) and cycle-heavy appliances (*Bosch Washer*, *MacBook battery check*), where whichever threshold hits first governs wear:

```ts
timeRatio  = effectiveDays / maxIntervalDays
usageRatio = unitsSinceLastDone / maxIntervalUnits // km driven, wash cycles, or charge cycles

// Weighted blend dominated by whichever limit is closer to exhaustion
w = 0.8 * Math.max(timeRatio, usageRatio) + 0.2 * Math.min(timeRatio, usageRatio)
```

For example, if a scooty's service interval is **3,000 km or 120 days**:
- Driven `2,700 km` in `45 days` → `usageRatio = 0.90`, `timeRatio = 0.375` → `w = 0.795` (approaching due because of mileage).
- Parked for `110 days` with only `300 km` → `timeRatio = 0.917`, `usageRatio = 0.10` → `w = 0.753` (approaching due because oil, battery charge, and tire pressure still degrade over time).

### Mode C: Fixed Interval Hygiene
Used for steady indoor tasks (*Dyson monthly filter wash*, *phone charging port check*, *MacBook vent dust check*):

```ts
w = daysSinceLastDone / baseIntervalDays
```

---

## 2. Turning Wear Ratio (`w`) into Task Health (`0–100`)

Machines do not lose 10% of their reliability the day after you clean them. Linear decay creates needless anxiety early in a cycle and under-reacts when something is genuinely overdue.

Instead, `maintain` maps `w` through a **piecewise non-linear health curve** (inspired by Weibull wear-out curves):

```ts
function taskHealthScore(w: number): number {
  if (w <= 0.70) {
    // Healthy Cruise Zone (100 down to 85): slow, calm drift
    return Math.round(100 - (w / 0.70) * 15);
  }
  if (w <= 1.00) {
    // Attention Window (85 down to 60): plan a 5-minute check soon
    const t = (w - 0.70) / 0.30;
    return Math.round(85 - t * 25);
  }
  // Overdue Zone (60 down toward 0): exponential drop capped at 0
  const overdue = w - 1.00;
  return Math.max(0, Math.round(60 * Math.exp(-1.8 * overdue)));
}
```

| Wear Ratio (`w`) | Task Health | Status Band | Meaning in the App |
| --- | --- | --- | --- |
| `0.00 – 0.70` | `100 – 85` | **Healthy (Green)** | Nothing to think about |
| `0.71 – 1.00` | `84 – 60` | **Due Soon (Amber)** | Good weekend 5-minute task |
| `1.01 – 1.50` | `59 – 24` | **Overdue (Red)** | Friction/clogging risk rising fast |
| `> 1.50` | `< 24` | **Neglected (Critical)** | High chance of breakdown or repair bill |

---

## 3. Pre-Warranty-Expiry Inspection Trigger

Most defective bearings, batteries, seals, and compressors start showing subtle symptoms right around the end of their warranty window.

If an asset has an active warranty expiring in `daysLeft` days (where `0 < daysLeft <= 30`) and has not had a **Pre-Expiry Checkup** logged inside that 30-day window, `maintain` injects a virtual high-priority checkup task:

```ts
function warrantyCheckScore(daysLeft: number, checkedBeforeExpiry: boolean): number | null {
  if (checkedBeforeExpiry || daysLeft <= 0 || daysLeft > 30) return null;
  // Drops from 80 (at 30 days left) down to 25 (on final week of warranty)
  return Math.round(25 + (daysLeft / 30) * 55);
}
```

This nudges a deliberate check—listening for drum noise, testing battery health, checking cooling efficiency—while warranty coverage is still valid.

---

## 4. Rolling Up to Asset Health & Home Health Score

A simple average hides real trouble: if 9 items are at `98` and your car brakes or washing machine drain trap is at `15`, a naive average says `"90 — Everything is great!"`

To prevent healthy low-stakes items (like dusting TV vents) from masking an overdue high-consequence task, roll-ups blend a **criticality-weighted mean** with a **weakest-link penalty**:

### Criticality Weights (`c`)
- `c = 3` (High consequence — safety, water damage, breakdown): Car/Scooty brakes, oil, tires; Bosch drain trap; AC drain/filter in peak season
- `c = 2` (Medium consequence — performance & lifespan): Dyson filter wash, Bosch drum descale, MacBook thermal vents & battery
- `c = 1` (Low consequence — minor convenience): TV vents, phone port lint check

### Asset & Home Roll-Up Formula

```ts
interface ScoredTask {
  score: number;       // 0..100
  criticality: 1 | 2 | 3;
}

function aggregateHealth(tasks: ScoredTask[]): number {
  const totalWeight = tasks.reduce((sum, t) => sum + t.criticality, 0);
  const weightedMean =
    tasks.reduce((sum, t) => sum + t.score * t.criticality, 0) / totalWeight;

  // Weakest-link pull from the lowest high/medium-criticality task
  const worstCriticalScore = Math.min(
    ...tasks.map((t) => (t.criticality >= 2 ? t.score : 100))
  );

  // 75% weighted average + 25% weakest-link anchor
  return Math.round(0.75 * weightedMean + 0.25 * worstCriticalScore);
}
```

---

## 5. Worked Snapshot of the Household Test Bed

Suppose today is mid-monsoon and the house looks like this:

| Asset / Task | Inputs | Wear Ratio (`w`) | Task Score | Criticality (`c`) |
| --- | --- | --- | --- | --- |
| **Dyson** — Filter rinse | Done 12 days ago (`30d` interval) | `0.40` | `91` | `2` |
| **Bosch Washer** — Drain filter & descale | Done 48 days ago (`45d` hard-water adj.) | `1.07` | `53` | `3` |
| **Scooty** — Oil & brake cable check | `2,650 / 3,000 km`, monsoon factor | `0.86` | `72` | `3` |
| **Car** — Tire pressure | Done 10 days ago (`21d` interval) | `0.48` | `90` | `3` |
| **15" MacBook Pro** — Vent & battery check | Done 40 days ago (`120d` interval) | `0.33` | `93` | `2` |
| **Phones** — USB-C lint check | Done 30 days ago (`90d` interval) | `0.33` | `93` | `1` |

1. **Weighted Mean**: `(91*2 + 53*3 + 72*3 + 90*3 + 93*2 + 93*1) / 14 = 1106 / 14 = 79.0`
2. **Worst Critical Task (`c >= 2`)**: Bosch Washer at `53`
3. **Overall Home Health Score**: `round(0.75 * 79.0 + 0.25 * 53) = 73 / 100` (**Amber — 2 quick tasks will bring the house back to `90+`**)

Clearing the Bosch drain trap (`5 mins`) immediately jumps its score from `53 → 100`, lifting the **Home Health Score** from **`73` → `85`**—giving an instant, visible reward for five minutes of preventive care.
