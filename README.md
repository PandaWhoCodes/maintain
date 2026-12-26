# maintain

*A mobile Home Health app — making routine maintenance a core philosophy of running a home.*

---

## Why This Exists

![Why This Exists](./assets/01-why-this-exists.jpg)

Last night, my air conditioner started leaking water again.

Four times in the last six months, I paid a technician to come home, pull the front panel off, flush things out, take his fee, and leave—only for the exact same leak to return. Last night, listening to it drip again, I got irritated enough to just open it up myself. I had watched these guys take it apart enough times to know there was nothing mysterious happening inside.

Fixing it made me realize something we almost always overlook when buying anything for the house: **we never factor in maintenance.**

When we shop, we compare specs, features, reviews, and the purchase price. We almost never count **the cost of maintenance**—an ongoing cost in money, time, and frustration that shows up later if you ignore upkeep. Most household breakdowns aren't sudden hardware defects; they happen because a basic filter, seal, cable, or moving part wasn't cared for in time.

---

## How We Treat Things Around Us

![How We Treat Things Around Us](./assets/02-around-us.jpg)

Living in India, you see this pattern everywhere:

- **Roads** are built, inaugurated, and left to wear out without regular upkeep.
- **Public infrastructure** goes up with fanfare, then slowly deteriorates from neglect.
- **Schools** are built, but rarely maintained well.
- **Libraries** are built, and gradually left to gather dust.

It is easy to complain about how public spaces are neglected while following the exact same "buy and forget" habit inside our own homes. Breaking that cycle has to start where we live—treating maintenance as one of the core philosophies of running a house rather than a panic call after something stops working.

---

## My Current Household Test Bed

![My Current Household Test Bed](./assets/03-household-testbed.jpg)

Physical machines wear down quietly if nobody tends to them. If you don't maintain a car, a scooty, or a washing machine, things simply stop working in the long run.

This is my current test bed—I will keep adding more items to this list as and when I go around checking the rest of my house:

| Item | Routine Care | How Often | What Happens When Ignored |
| --- | --- | --- | --- |
| **Dyson Vacuum Cleaner** | Wash filter (24h dry), clear cyclone dust, cut tangled hair off brush bar | Filter monthly; bin & brush every 1–2 weeks | Weak suction, motor strain, burnt smell |
| **Bosch Washing Machine** | Wipe door gasket, clean bottom-right drain pump trap, run drum descale | Gasket weekly; drain trap & descale every 1–2 months | Musty laundry, moldy seal, mid-cycle drain error (`E18`), water on the floor |
| **Car** | Tire pressure, engine oil & filters, coolant, brake pads, battery check | Tires every 2–3 weeks; service every 6–12 months (or 10,000 km) | Breakdowns, poor braking, expensive engine or suspension wear |
| **Scooty** | Tire pressure, engine oil, brake cables, air filter, battery health | Tires every 2 weeks; oil & cables every 3–4 months (or 3,000 km) | Refusing to start, rough mileage, snapped cables |
| **MacBooks (`15" Pro` & `13" Pro`)** | Clear vent dust, check battery cycle & thermal health, clean keyboard/hinges | Exterior weekly; vents & battery every 3–6 months | Thermal throttling, swollen batteries, sticky keys |
| **Television & Phones** | Clear charging port lint, wipe ventilation slots, inspect cables | Every 2–3 months | Loose charging cables, heat buildup |
| **Split Air Conditioner** | Rinse mesh filters, flush drain line before & after peak season | Filters every 3–4 weeks in summer/monsoon; flush every 6 months | Weak cooling, higher power bills, water leaking indoors |

---

## Research: Philosophy and Friction

![Philosophy and Friction](./assets/04-friction-spectrum.jpg)

Before building the app, I wanted to understand two things: why people put off upkeep, and how good product design convinces ordinary users to actually do it.

### Maintenance Philosophy

Researchers **Lee Vinsel and Andrew Russell** (founders of *The Maintainers* and authors of *The Innovation Delusion*) point out a deep cultural bias: we celebrate buying and launching new things, while treating care and upkeep as boring background chores. Yet almost everything that makes daily life reliable comes from maintaining what we already own, not replacing it every few years.

### Friction and Product Design

The central observation behind `maintain` is straightforward: **the more friction a product puts in front of maintenance, the more people avoid doing it.**

Under **BJ Fogg's Behavior Model (`B = MAP`)**, a habit requires *Motivation*, *Ability*, and a *Prompt* at the same moment. With preventive upkeep, **Motivation is naturally low** because nothing is broken yet—preventing a breakdown two months from now doesn't feel urgent today. That means **Ability** (making the task dead simple) and **Prompts** (nudging at the right moment) do all the work.

You can see how differently products handle friction across a normal house:

- **Low Friction (Dyson Vacuum):** Built around **Design for Maintainability (DfM)** and **Poka-Yoke (mistake-proofing)**. Bright red and purple buttons show you exactly what is meant to be pressed, parts snap off without tools, and the washable filter only clicks back in one way. Because there is no guesswork, you actually clean it.
- **Medium Friction (Bosch Washer, Car & Scooty):** Vehicles give odometer and dashboard reminders, though taking them to a workshop still takes planning. Bosch gives you a front access flap for the drain filter, which is great—except if you don't know to drain the tiny emergency hose tucked beside it first, unscrewing the cap spills dirty water across the floor. One awkward detail makes people hesitate.
- **High Friction (Sealed Purifiers, Hidden Coils & Screwed-Shut Hardware):** Refrigerator coils tucked behind heavy units, water filters locked inside stiff plastic housings, or devices sealed behind proprietary screws with zero visual wear indicators. When you need tools, awkward posture, or guesswork—and fear breaking a plastic clip—you put it off until something fails.

Where hardware leaves friction behind, software can clear the path. `maintain` focuses on removing four specific barriers:

1. **Memory Friction** — *"When did I last do this, and is it actually due yet?"*
2. **Knowledge & Fear Friction** — *"How do I open this safely without snapping a latch?"*
3. **Supply Friction** — *"Which exact descaler, filter, or oil grade does my model take?"*
4. **Missing Feedback** — *"Nothing broke because I spent five minutes cleaning it—how do I see that my home is healthier?"*

---

## Onboarding: One-Tap Setup & The "Did You Know?" Swipe Deck

![Onboarding and Did You Know Swipes](./assets/05-onboarding-swipes.jpg)

Most maintenance apps lose people on day one: either setup asks for tedious model numbers you don't have handy, or you add your appliances and nothing happens for a month. `maintain` fixes both in the first two minutes:

1. **Tap-to-Add Catalog (With Only the Variants That Matter)**
   Most homes share the same core appliances, so adding yours is just tapping from a grid. Where upkeep differs by design, the app asks one quick variant question—like **Top-Load vs. Front-Load** on a washing machine (since a front-load has a mold-prone door gasket and a bottom drain pump trap, while a top-load has an in-drum lint trap), **Split vs. Window** on an AC, or **Petrol vs. EV** on a scooty.
2. **Tinder-Style *"Did You Know?"* Rundown**
   Right after you pick your items, `maintain` deals a short stack of swipe cards tailored to the exact machines and variants in your house:
   - **Swipe Left (`I didn't know`)** — flags a blind spot you probably haven't been maintaining, pinning its 2-minute guide and queuing an initial checkup so your Day-1 Home Health Score starts honest rather than at a fake `100`.
   - **Swipe Right (`I knew`)** — tells the app you're already familiar with this routine so it stays out of your way until it's due.

   Every card makes the stakes concrete right away:
   - **What is not being maintained** *(e.g., the hidden drain pump filter behind the bottom flap of a front-load washer)*
   - **What goes wrong if you skip it** *(mid-cycle drain failure, damp smell, burned-out drain pump)*
   - **What a technician visit actually costs** *(e.g., ₹800–₹3,500 for a callout + replacement part vs. 4 minutes to clear it yourself)*

Seeing two or three hidden failure points—and their real repair bills—on machines you already own creates an immediate reason to check them and keep coming back.

---

## What the maintain App Does

![What the maintain App Does](./assets/06-what-maintain-does.jpg)

`maintain` lives on my phone because upkeep doesn't happen at a desk. It happens while crouched next to the washing machine flap, checking tire pressure on the scooty, or rinsing out a vacuum filter.

1. **Home Health Score (`0–100`)**
   A calm, glanceable snapshot of how healthy the house is across categories (*Cleaning & Laundry, Mobility, Computing, Climate*). Instead of nagging overdue popups, items gradually drift from healthy (green) to due soon (amber) to neglected (red).
2. **Context- & Season-Aware Decay**
   Flat calendar reminders don't match how physical things wear out. A scooty degrades by kilometers driven *and* monsoon exposure; a washing machine builds scale faster with hard water and heavy loads; seasonal appliances work hard for half the year and rest the other half.
   👉 **[Decay & Health Score Algorithm](./DECAY_ALGORITHM.md)** · **[Design Philosophy](./design.md)** · **[Screen Flows](./screens.md)** · **[Build & Scale Plan (Fly.io + Turso)](./build.md)**
3. **2-Minute DIY Playbooks**
   Short, model-specific notes and clips saved once so there's zero hesitation next time—like *"drain the thin Bosch hose into a baking tray before unscrewing the pump cap"* or *"let the Dyson filter dry a full 24 hours"*—complete with tool notes and realistic time estimates.
4. **Warranty Tracking & Pre-Expiry Checkups**
   Nobody wants to sit and log technician visits in an app after already dealing with a repair. Instead, every appliance or vehicle added stores its warranty window and invoice—and `maintain` triggers a deliberate **pre-expiry checkup** right before the warranty runs out, since most faulty parts conveniently start failing right around the end of warranty coverage.
5. **Pre-Purchase Maintainability Score *(Future Todo)***
   Before buying a new appliance or device, pull in external repairability benchmarks (such as **iFixit scores**) alongside real-world maintenance friction ratings—making ease of upkeep a first-class filter *before* buying.

---

## Core Principles

![Core Principles](./assets/07-core-principles.jpg)

- **Physical machines first.** Focus on real hardware in the house and garage where neglect leads to wear, safety risks, or premature failure.
- **Cut friction before adding notifications.** A clear 4-step note with the right part number beats ten repetitive push reminders.
- **Demystify the machine.** Every task should leave you less intimidated by how the things in your home actually work.
- **Calm visibility over guilt.** Show an honest picture of home health rather than another scolding todo list.
- **Grow from one real home.** Start with my current household test bed, add items room by room, and refine what actually makes the habit stick.
