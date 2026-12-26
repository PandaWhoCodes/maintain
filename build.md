# `maintain` — Technical Architecture, Mobile Delivery & Scale Plan

This document covers how `maintain` is built end-to-end: the mobile frontend, the **Fly.io + Turso** backend, **how to actually load and use it on your phone right now** (solo, zero login), and how the exact same codebase scales **plug-and-play to millions of users** later without a rewrite.

---

## 1. Stack at a Glance

| Layer | Choice | Why It Fits |
| --- | --- | --- |
| **Mobile & Universal App** | **Expo (React Native) + Expo Router + TypeScript** | Runs natively on iOS & Android *and* exports as an installable mobile PWA from one codebase |
| **Styling & Motion** | **NativeWind (Tailwind) + Reanimated + Gesture Handler** | Buttery 60fps Tinder card swipes, rounded `24px–32px` tokens, embedded `Fraunces` & `Atkinson Hyperlegible` fonts |
| **On-Device Storage** | **`expo-sqlite` (Local-First SQLite)** | `<1ms` instant reads/writes; works offline in a basement garage with zero cell signal |
| **Backend API** | **Fly.io** running **Bun + Hono** (TypeScript) | Tiny memory footprint, sub-second cold starts, deployable to `bom` (Mumbai) or `sin` (Singapore) |
| **Cloud Database** | **Turso (libSQL)** + **Drizzle ORM** | Same SQLite dialect on phone and cloud; supports embedded replicas and multi-tenant scale |
| **Bill / Photo Storage** | **Tigris on Fly.io** *(or Cloudflare R2)* | S3-compatible object storage (`fly storage create`) for warranty invoice photos—keeps SQLite lean |
| **Auth (Phase 1 vs 2)** | **None today** *(Header seam)* → **Plug-in JWT/OTP later** | Zero login friction for you today; 1 middleware swap for millions of users later |

---

## 2. How the Mobile App Actually Works (Local-First Sync)

A home maintenance app cannot show loading spinners while you are crouched next to a washing machine or standing beside your scooty in a parking area with spotty network.

```mermaid
flowchart LR
    subgraph Phone["Your Phone (Expo App)"]
        UI["Screens & Swipe Deck"] <--> LocalDB["On-Device SQLite (expo-sqlite)"]
        Score["Decay & Health Engine (Pure TS)"] --> UI
        LocalDB --> Score
        Notif["On-Device Notification Scheduler"] <-- Score
    end

    subgraph Cloud["Fly.io + Turso"]
        API["Hono API on Fly.io (bom/sin)"] <--> Turso[("Turso libSQL DB")]
        API <--> ObjectStore[("Tigris / S3 (Warranty Photos)")]
    end

    LocalDB <-- "Background Delta Sync (push mutations / pull updates)" --> API
```

1. **Everything renders from on-device SQLite first:**
   - The appliance catalog, variants, *"Did You Know?"* cards, DIY playbooks, and your personal `assets`, `task_logs`, and `warranties` live locally in `expo-sqlite`.
   - The [Decay & Home Health Score algorithm](./DECAY_ALGORITHM.md) is a pure TypeScript module (`packages/core/decay.ts`) shared by mobile and backend—scores compute instantaneously on-device.
2. **Background Cloud Sync to Fly.io + Turso:**
   - Every mutation (adding an appliance, swiping a card, marking a check done, snapping a warranty) writes an event/row locally with an `updated_at` timestamp and syncs asynchronously to your **Fly.io** API → **Turso** DB.
   - If you wipe your phone, switch devices, or later share your house with family, pulling from Fly.io + Turso restores your entire house and warranty photos immediately.
3. **Smart Local Notifications (Zero Cron Bill):**
   - Whenever you complete a task or open the app, the phone calculates the exact future date each item will cross into **Due Soon (`w = 0.71`)** or **30-Day Pre-Warranty Expiry** and schedules local OS notifications directly on the device—meaning reminders work offline and cost ₹0 in server background jobs even at millions of users.

---

## 3. Best Plan of Action: How You Load `maintain` Onto Your Phone

Getting a custom app onto your personal phone depends on whether you use **Android** or **iPhone** (because Apple restricts how long free USB-sideloaded apps stay alive). Because we use **Expo**, we get a clean progression from Day-1 coding to permanent everyday pocket use:

### Step A — While Building (Day 1–3): **Expo Go**
- Run `npx expo start` on your MacBook Pro (`15"` or `13"`).
- Install **Expo Go** from the App Store / Play Store and scan the terminal QR code.
- Changes appear live on your phone in `<1 second` while tuning the typography, rounded cards, and *"Did You Know?"* swipe physics.

### Step B — Permanent Daily Use on Your Phone ("Just Me" Production)

- **If your phone is Android (Simplest Native Path):**
  1. Run `eas build --profile preview --platform android` (free Expo tier) or `npx expo run:android --variant release` locally on your MacBook.
  2. It outputs an installable **`.apk`**. Open it on your phone once → `maintain` sits permanently on your home screen with its own icon, full offline SQLite, camera access, and local notifications. It **never expires**.
  3. Whenever you tweak UI or add playbooks later, run `eas update`—your phone pulls the new JS bundle over-the-air (OTA) on next launch without reinstalling the APK.

- **If your phone is iPhone (Avoiding the 7-Day Xcode Expiry Trap):**
  - *The iOS caveat:* Installing onto an iPhone via USB cable with a free Apple ID expires every **7 days**—terrible for a maintenance app you check every couple of weeks.
  - **Best Option 1 (₹0 Cost, Zero Expiry — Recommended if you don't pay Apple USD 99/yr):** Export the *exact same Expo codebase* as a mobile **Progressive Web App (`npx expo export -p web`)** hosted right on your **Fly.io** instance, open it in Safari on iPhone, and tap **Share → Add to Home Screen**. On modern iOS (`16.4+`), home-screen PWAs run full-screen (no browser chrome), store data locally via IndexedDB/OPFS + sync to Turso, access the camera for warranty bills, and support **native iOS Web Push notifications**—with **zero 7-day expiry**.
  - **Best Option 2 (If you already have a USD 99/yr Apple Developer Account):** Build an **Internal Distribution / Ad-Hoc IPA** (`eas build --profile preview --platform ios` → scan QR to install directly to your registered iPhone UDID, valid for a full year) or push to private **TestFlight**, paired with `eas update` for instant OTA updates.

> **Recommended Plan of Action:** Build in **Expo** (mobile-first universal layout), test live on your phone via **Expo Go** during weekend development, deploy the tiny **Hono + Turso** sync service on **Fly.io**, and install permanently on your phone via **Release APK** (Android) or **Home-Screen PWA / Ad-Hoc Build** (iPhone).

---

## 4. Database Schema & The "No Login Now → Millions Later" Seam

The biggest trap in "personal-first" apps is hardcoding single-user tables (`SELECT * FROM assets`) and then having to rewrite every table, index, sync cursor, and API route when opening up to public users.

### The Core Rule: `household_id` Exists on Every Row From Day 1

Even though **there is zero login screen today**, we partition every mutable table by `household_id` from the very first migration:

```sql
-- 1. Static / Seeded Catalog (Shared by everyone, cached on-device & CDN)
CREATE TABLE catalog_appliances (
  id TEXT PRIMARY KEY,              -- e.g. 'washer', 'vacuum', 'scooty'
  name TEXT NOT NULL,
  category TEXT NOT NULL,           -- 'laundry', 'mobility', 'climate', 'tech'
  has_variants INTEGER NOT NULL DEFAULT 0,
  illustration_key TEXT NOT NULL
);

CREATE TABLE catalog_variants (
  id TEXT PRIMARY KEY,              -- e.g. 'washer_front_load', 'washer_top_load'
  appliance_id TEXT NOT NULL REFERENCES catalog_appliances(id),
  name TEXT NOT NULL,
  illustration_key TEXT NOT NULL
);

CREATE TABLE catalog_task_templates (
  id TEXT PRIMARY KEY,              -- e.g. 'washer_front_drain_trap'
  appliance_id TEXT NOT NULL,
  variant_id TEXT,                  -- NULL = applies to all variants
  title TEXT NOT NULL,
  wear_mode TEXT NOT NULL,          -- 'season_time' | 'dual_usage_time' | 'fixed_time'
  base_interval_days INTEGER NOT NULL,
  base_interval_units INTEGER,      -- e.g. 3000 (km) for scooty
  criticality INTEGER NOT NULL,     -- 1 | 2 | 3
  est_minutes INTEGER NOT NULL,
  did_you_know_fact TEXT NOT NULL,
  failure_consequence TEXT NOT NULL,
  repair_cost_min_inr INTEGER NOT NULL,
  repair_cost_max_inr INTEGER NOT NULL,
  playbook_steps_json TEXT NOT NULL
);

-- 2. Tenant Boundary (Seeded with 'hh_personal' today; millions of rows later)
CREATE TABLE households (
  id TEXT PRIMARY KEY,              -- 'hh_personal' today; UUIDv7 at scale
  name TEXT NOT NULL,
  region_climate TEXT NOT NULL DEFAULT 'IN_TROPICAL',
  water_hardness REAL NOT NULL DEFAULT 1.2,
  created_at INTEGER NOT NULL
);

CREATE TABLE household_members (
  household_id TEXT NOT NULL REFERENCES households(id),
  user_id TEXT NOT NULL,            -- 'usr_owner' today; auth provider user_id later
  role TEXT NOT NULL DEFAULT 'owner',
  PRIMARY KEY (household_id, user_id)
);

-- 3. Household State (Every query & composite index starts with household_id!)
CREATE TABLE assets (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id),
  appliance_id TEXT NOT NULL,
  variant_id TEXT,
  nickname TEXT NOT NULL,           -- e.g. 'Bosch Washer', '15" MacBook Pro'
  current_usage_units INTEGER DEFAULT 0, -- e.g. odometer km
  notes TEXT,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER
);
CREATE INDEX idx_assets_household_updated ON assets(household_id, updated_at);

CREATE TABLE asset_tasks (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id),
  asset_id TEXT NOT NULL REFERENCES assets(id),
  template_id TEXT NOT NULL,
  initial_swipe TEXT,               -- 'didnt_know' | 'knew'
  last_completed_at INTEGER,
  last_completed_units INTEGER,
  custom_note TEXT,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_tasks_household_updated ON asset_tasks(household_id, updated_at);

CREATE TABLE warranties (
  id TEXT PRIMARY KEY,
  household_id TEXT NOT NULL REFERENCES households(id),
  asset_id TEXT NOT NULL REFERENCES assets(id),
  purchased_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  extended_part_expires_at INTEGER, -- e.g. 10-yr motor/compressor warranty
  bill_photo_key TEXT,              -- Tigris/S3 object key (never raw BLOBs in SQLite)
  pre_expiry_checked_at INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_warranties_household_expiry ON warranties(household_id, expires_at);
```

> **Bonus of `household_id` vs `user_id`:** Because state belongs to a **household** rather than a single user ID, letting two or three family members share the *same* house later (e.g., parents + spouse seeing the same Bosch washer and car) works out of the box with zero table restructuring.

---

## 5. How the Auth Swap Works (Zero-Code-Churn Plug-and-Play)

On the **Fly.io** Hono server, every API route (`/sync/pull`, `/sync/push`, `/warranties/upload-url`) reads its tenant strictly from a single middleware `resolveHouseholdContext`:

### Phase 1: Today ("Just Me", No Login UI)
- Your personal app sends a static secret header `X-Personal-Token` stored in your local `.env` / Expo secure store.
- `resolveHouseholdContext` verifies that header and returns `{ userId: "usr_ashish", householdId: "hh_ashish_home" }`.
- Zero login screen, zero expired sessions, zero OAuth setup—yet your Fly.io endpoint is still private on the public internet.

### Phase 2: Opening to Public Users (Plug-and-Play)
1. **Keep Onboarding Login-Free (Anonymous Device Household First):**
   - Even with millions of users, **do not put a login wall before Screen 1!** On first launch, the app generates a cryptographic `device_token` + UUID `household_id` so new users immediately tap appliances and play the *"Did You Know?"* swipe deck.
   - Only when they want cloud backup, warranty photo sync across phones, or family sharing do they tap **"Back up my house"** (Sign in with Apple / Google / Phone OTP—still zero password typing!).
   - Linking an account simply attaches their `user_id` to their existing `household_members` row—nothing they tapped or swiped is lost.
2. **Swap Only 1 File (`middleware/auth.ts`):**
   - Replace the static `X-Personal-Token` check with JWT verification (e.g., Clerk, Better Auth, or custom OTP JWT) + membership lookup cached in memory/LRU. Every downstream sync route, Drizzle query, and mobile screen stays untouched.

---

## 6. Scaling Fly.io + Turso from 1 Household to Millions

Because the heavy work (health decay math, playbook rendering, swipe physics, and routine reminders) executes **on the user's phone**, our server footprint per user is tiny:

1. **Read/Compute Offload (`~95%` local):**
   - Opening the app to check your Home Health Score hits **0 network requests** on the critical path—it reads local `expo-sqlite`. Network traffic only fires on small JSON delta syncs (`< 5 KB`) when tasks change.
2. **Fly.io Tiering:**
   - *Today (1 user):* `1x shared-cpu-1x` (`256MB` RAM) machine in `bom` (Mumbai) with `auto_stop_machines = "stop"` and `auto_start_machines = true` in `fly.toml`—sleeps when idle, wakes in ~300ms when you log a task, costs pennies/free allowance.
   - *100k–Millions of users:* Stateless Hono containers horizontally scaled across Fly regions (`bom`, `sin`, `iad`, `fra`) with **Turso Embedded Replicas** mounted on each Fly machine's local NVMe volume for microsecond local SQLite reads at the edge.
3. **Turso Database Scaling Path:**
   - *Stage 1 (`1` → `~250,000` households):* Single multi-tenant Turso database. Every query uses composite indexes prefixed by `household_id` (`idx_assets_household_updated`), so queries scan ~15 rows regardless of total table size.
   - *Stage 2 (`250,000` → `Millions` of households):* Turso natively supports **Multi-DB / Database-per-Tenant (or Sharded Household Groups)** with shared schema migrations (`turso db create --from-schema`). Because every row and API call is already scoped to `household_id`, routing `household_id → turso_db_url` is a 10-line connection-router change—or even direct **Turso Offline Sync** from device `libSQL` straight to that household's dedicated Turso micro-database!
4. **Media Offload (Warranty Bills):**
   - Never store 4MB camera JPEGs inside Turso. Client compresses invoice photos on-device (`~200 KB` WebP/JPEG via `expo-image-manipulator`), requests a presigned PUT URL from Fly.io, and uploads directly to **Tigris / R2** under `households/{household_id}/warranties/{warranty_id}.jpg`.

---

## 7. Recommended Build Order (Weekend-Sized Milestones)

1. **Milestone 1 — Core Engine & Seed Catalog (`packages/core`):**
   - Encode the 10–12 common Indian household appliances, their variants (*Front-Load vs. Top-Load*, *Split vs. Window*, *Petrol vs. EV*), *"Did You Know?"* facts + ₹ technician cost ranges, and the [decay score functions](./DECAY_ALGORITHM.md) with unit tests.
2. **Milestone 2 — Local-First Expo App (On Your Phone via Expo Go):**
   - Set up `Fraunces` + `Atkinson Hyperlegible`, warm `#FAF6F0` paper theme (`24px` rounded cards, `56pt` pills), `expo-sqlite`, and build Screens `1 → 3` (Tap Grid, Variant Picker, Swipe/2-Pill Deck) + `Home` Health Ring & DIY Playbook sheet.
3. **Milestone 3 — Warranties & Local Notifications:**
   - Add camera bill snap (`expo-camera`), 1-tap duration pills, 30-day pre-expiry checkup cards, and on-device notification scheduling (`expo-notifications`).
4. **Milestone 4 — Fly.io + Turso Personal Cloud Sync & Permanent Phone Install:**
   - Provision Turso DB (`turso db create maintain`) + Tigris bucket + `fly launch` Hono sync API with `X-Personal-Token` middleware.
   - Install permanently onto your phone (Android Release APK or iOS Home-Screen PWA / Ad-Hoc IPA) and start living with your actual household test bed!
