import type {
  Asset,
  CatalogAppliance,
  CatalogTaskTemplate,
  CatalogVariant,
  CategoryId,
} from './types';

export const CATEGORIES: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'laundry', label: 'Cleaning & Laundry' },
  { id: 'climate', label: 'Air, Cooling & Water' },
  { id: 'mobility', label: 'Garage' },
  { id: 'tech', label: 'Tech' },
];

export const CATALOG_APPLIANCES: CatalogAppliance[] = [
  {
    id: 'washer',
    name: 'Washing machine',
    defaultNickname: 'Washing machine',
    category: 'laundry',
    illustrationKey: 'washer',
    hasVariants: true,
    supportsExtendedMotorWarranty: true,
  },
  {
    id: 'vacuum',
    name: 'Cordless vacuum',
    defaultNickname: 'Dyson vacuum',
    category: 'laundry',
    illustrationKey: 'vacuum',
    hasVariants: false,
  },
  {
    id: 'ac',
    name: 'Air conditioner',
    defaultNickname: 'Air conditioner',
    category: 'climate',
    illustrationKey: 'ac',
    hasVariants: true,
    supportsExtendedMotorWarranty: true,
  },
  {
    id: 'air_purifier',
    name: 'Air purifier',
    defaultNickname: 'Air purifier',
    category: 'climate',
    illustrationKey: 'air_purifier',
    hasVariants: false,
  },
  {
    id: 'purifier',
    name: 'Water purifier',
    defaultNickname: 'Water purifier',
    category: 'climate',
    illustrationKey: 'purifier',
    hasVariants: true,
  },
  {
    id: 'fridge',
    name: 'Refrigerator',
    defaultNickname: 'Refrigerator',
    category: 'climate',
    illustrationKey: 'fridge',
    hasVariants: false,
    supportsExtendedMotorWarranty: true,
  },
  {
    id: 'geyser',
    name: 'Geyser / Heater',
    defaultNickname: 'Bathroom geyser',
    category: 'climate',
    illustrationKey: 'geyser',
    hasVariants: false,
  },
  {
    id: 'scooty',
    name: 'Scooty',
    defaultNickname: 'Scooty',
    category: 'mobility',
    illustrationKey: 'scooty',
    hasVariants: true,
    tracksMileage: true,
  },
  {
    id: 'car',
    name: 'Car',
    defaultNickname: 'Car',
    category: 'mobility',
    illustrationKey: 'car',
    hasVariants: true,
    tracksMileage: true,
  },
  {
    id: 'laptop',
    name: 'Laptop',
    defaultNickname: 'MacBook Pro',
    category: 'tech',
    illustrationKey: 'laptop',
    hasVariants: false,
  },
  {
    id: 'tv',
    name: 'Television',
    defaultNickname: 'Living room TV',
    category: 'tech',
    illustrationKey: 'tv',
    hasVariants: false,
  },
  {
    id: 'phone',
    name: 'Phone',
    defaultNickname: 'Phone',
    category: 'tech',
    illustrationKey: 'phone',
    hasVariants: false,
  },
];

export const CATALOG_VARIANTS: CatalogVariant[] = [
  {
    id: 'washer_front_load',
    applianceId: 'washer',
    name: 'Front-Load',
    shortHint: 'Door opens on the front (glass porthole)',
    illustrationKey: 'washer_front_load',
  },
  {
    id: 'washer_top_load',
    applianceId: 'washer',
    name: 'Top-Load',
    shortHint: 'Lid opens from the top',
    illustrationKey: 'washer_top_load',
  },
  {
    id: 'ac_split',
    applianceId: 'ac',
    name: 'Split AC',
    shortHint: 'Wall unit inside, compressor outside',
    illustrationKey: 'ac_split',
  },
  {
    id: 'ac_window',
    applianceId: 'ac',
    name: 'Window AC',
    shortHint: 'Single box mounted in the window frame',
    illustrationKey: 'ac_window',
  },
  {
    id: 'scooty_petrol',
    applianceId: 'scooty',
    name: 'Petrol Scooty',
    shortHint: 'Runs on petrol & needs engine oil',
    illustrationKey: 'scooty_petrol',
  },
  {
    id: 'scooty_ev',
    applianceId: 'scooty',
    name: 'Electric (EV)',
    shortHint: 'Battery-powered, no engine oil',
    illustrationKey: 'scooty_ev',
  },
  {
    id: 'car_petrol',
    applianceId: 'car',
    name: 'Petrol / Diesel',
    shortHint: 'Regular engine oil & coolant service',
    illustrationKey: 'car_petrol',
  },
  {
    id: 'car_ev',
    applianceId: 'car',
    name: 'Electric (EV)',
    shortHint: 'Battery cooling, tires & brake check',
    illustrationKey: 'car_ev',
  },
  {
    id: 'purifier_ro',
    applianceId: 'purifier',
    name: 'RO Purifier',
    shortHint: 'Electric purifier with sediment & RO filters',
    illustrationKey: 'purifier_ro',
  },
  {
    id: 'purifier_uv',
    applianceId: 'purifier',
    name: 'UV / Gravity',
    shortHint: 'Non-RO candle or UV chamber purifier',
    illustrationKey: 'purifier_uv',
  },
];

export const CATALOG_TASK_TEMPLATES: CatalogTaskTemplate[] = [
  // Washing Machine — Front Load
  {
    id: 'washer_front_drain_trap',
    applianceId: 'washer',
    variantId: 'washer_front_load',
    title: 'Clean drain pump filter',
    urgentStatusLabel: 'Filter needs a clean now',
    upcomingActionVerb: 'Clean the drain filter',
    partLocationCaption: 'Behind the small flap at the bottom-right corner',
    youtubeSearchTerms: 'front load washing machine clean drain pump filter',
    watchOutTip:
      'Drain the thin black emergency hose into a shallow tray first so trapped water does not spill onto the floor.',
    howOftenLabel: 'Every 6–8 weeks',
    wearMode: 'fixed_time',
    baseIntervalDays: 45,
    criticality: 3,
    estMinutes: 5,
    toolsNeeded: ['Shallow tray', 'Old towel'],
    didYouKnowFact:
      'Your front-load washer has a hidden coin & lint trap behind the small flap at the bottom-right corner.',
    failureConsequence:
      'If it clogs, water stops draining mid-cycle (E18 error), clothes smell damp, and the drain pump motor can burn out.',
    repairCostMinInr: 800,
    repairCostMaxInr: 3500,
    isPrimarySwipeCard: true,
  },
  {
    id: 'washer_front_gasket_descale',
    applianceId: 'washer',
    variantId: 'washer_front_load',
    title: 'Wipe rubber seal & run drum clean',
    urgentStatusLabel: 'Drum & rubber seal need a clean',
    upcomingActionVerb: 'Wipe seal & run drum clean',
    partLocationCaption: 'Inside the grey rubber door fold around the glass',
    youtubeSearchTerms: 'front load washing machine clean rubber gasket drum descale',
    watchOutTip:
      'Leave the washer door slightly ajar for 30 minutes after washing so trapped moisture dries out.',
    howOftenLabel: 'Every 6 weeks',
    wearMode: 'season_time',
    baseIntervalDays: 45,
    criticality: 2,
    estMinutes: 4,
    toolsNeeded: ['Cloth', 'Descaler powder'],
    didYouKnowFact:
      'Water stays pooled inside the rubber door fold of a front-load washer after every wash.',
    failureConsequence:
      'Black mold grows inside the rubber seal and limescale coats the heater, leaving clothes musty.',
    repairCostMinInr: 1200,
    repairCostMaxInr: 4500,
  },

  // Washing Machine — Top Load
  {
    id: 'washer_top_lint_filter',
    applianceId: 'washer',
    variantId: 'washer_top_load',
    title: 'Empty in-drum lint filter',
    urgentStatusLabel: 'Lint filter needs emptying now',
    upcomingActionVerb: 'Empty the lint filter',
    partLocationCaption: 'Clipped inside the inner wall of the wash tub',
    youtubeSearchTerms: 'top load washing machine clean magic lint filter',
    howOftenLabel: 'Every 2 weeks',
    wearMode: 'fixed_time',
    baseIntervalDays: 14,
    criticality: 2,
    estMinutes: 2,
    toolsNeeded: ['Running tap water'],
    didYouKnowFact:
      'Top-load washers collect fabric fuzz inside a snap-out mesh pocket clipped to the inner drum wall.',
    failureConsequence:
      'When full, lint flakes back onto dark clothes and slows down tub drainage.',
    repairCostMinInr: 600,
    repairCostMaxInr: 2000,
    isPrimarySwipeCard: true,
  },

  // Cordless Vacuum
  {
    id: 'vacuum_filter_wash',
    applianceId: 'vacuum',
    title: 'Wash cordless vacuum filter',
    urgentStatusLabel: 'Filter needs a wash now',
    upcomingActionVerb: 'Wash the filter',
    partLocationCaption: 'The filter is the coloured cap on top',
    youtubeSearchTerms: 'cordless vacuum wash filter cold water',
    watchOutTip:
      'Rinse with cold water only (no soap) and let it air-dry a full 24 hours before putting it back.',
    howOftenLabel: 'Every month',
    wearMode: 'fixed_time',
    baseIntervalDays: 30,
    criticality: 2,
    estMinutes: 3,
    toolsNeeded: ['Cold tap water'],
    didYouKnowFact:
      "Your vacuum's filter fills with dust every month, even when the bin looks empty.",
    failureConsequence:
      "If it isn't washed, the vacuum loses suction, the motor overheats and the battery wears out sooner.",
    repairCostMinInr: 1500,
    repairCostMaxInr: 6500,
    isPrimarySwipeCard: true,
  },
  {
    id: 'vacuum_brush_bar',
    applianceId: 'vacuum',
    title: 'Clear tangled hair from brush bar',
    urgentStatusLabel: 'Brush roller needs clearing',
    upcomingActionVerb: 'Clear hair off the brush bar',
    partLocationCaption: 'Underneath the floor cleaner head',
    youtubeSearchTerms: 'cordless vacuum remove hair from brush bar roller',
    howOftenLabel: 'Every 2 weeks',
    wearMode: 'fixed_time',
    baseIntervalDays: 14,
    criticality: 1,
    estMinutes: 3,
    toolsNeeded: ['Small scissors'],
    didYouKnowFact:
      'Long hair wraps tightly around the roller ends inside the floor cleaner head.',
    failureConsequence:
      'The roller stalls, strains the cleaner-head motor, and leaves dust behind.',
    repairCostMinInr: 1200,
    repairCostMaxInr: 4000,
  },

  // Air Conditioner — Split
  {
    id: 'ac_split_filter_wash',
    applianceId: 'ac',
    variantId: 'ac_split',
    title: 'Rinse indoor mesh filters',
    urgentStatusLabel: 'Filters need a rinse now',
    upcomingActionVerb: 'Rinse the filters',
    partLocationCaption: 'Two slide-out mesh screens under the front cover',
    youtubeSearchTerms: 'how to clean split AC indoor mesh filter at home',
    watchOutTip:
      'Switch off power first, rinse dust from the back side of the mesh, and shake dry before sliding back in.',
    howOftenLabel: 'Every 3–4 weeks (peak season)',
    wearMode: 'season_time',
    baseIntervalDays: 28,
    criticality: 3,
    estMinutes: 5,
    toolsNeeded: ['Stool', 'Tap water'],
    didYouKnowFact:
      'Unwashed split AC filters trap dust that mixes with moisture and clogs the indoor drain line.',
    failureConsequence:
      'Cooling weakens, power bills rise 10–15%, and water starts leaking down your wall.',
    repairCostMinInr: 600,
    repairCostMaxInr: 2500,
    isPrimarySwipeCard: true,
  },

  // Air Conditioner — Window
  {
    id: 'ac_window_filter_wash',
    applianceId: 'ac',
    variantId: 'ac_window',
    title: 'Slide out & rinse front mesh filter',
    urgentStatusLabel: 'Filter needs a rinse now',
    upcomingActionVerb: 'Rinse the front filter',
    partLocationCaption: 'Slides out from the side or behind the front grill',
    youtubeSearchTerms: 'window AC filter cleaning at home',
    howOftenLabel: 'Every 3–4 weeks (peak season)',
    wearMode: 'season_time',
    baseIntervalDays: 28,
    criticality: 3,
    estMinutes: 4,
    toolsNeeded: ['Tap water'],
    didYouKnowFact:
      'A window AC pulls room dust straight across its front mesh every hour it runs.',
    failureConsequence:
      'The cooling coil ices over, airflow drops, and the compressor works overtime.',
    repairCostMinInr: 500,
    repairCostMaxInr: 2000,
    isPrimarySwipeCard: true,
  },

  // Air Purifier (NEW!)
  {
    id: 'air_purifier_prefilter',
    applianceId: 'air_purifier',
    title: 'Clean outer pre-filter mesh',
    urgentStatusLabel: 'Pre-filter needs a clean now',
    upcomingActionVerb: 'Clean the pre-filter',
    partLocationCaption: 'Behind the magnetic or snap-off outer panel',
    youtubeSearchTerms: 'how to clean air purifier pre filter mesh HEPA',
    watchOutTip:
      'Only wash or vacuum the outer mesh pre-filter—never wash a paper HEPA cartridge with water.',
    howOftenLabel: 'Every 3–4 weeks',
    wearMode: 'season_time',
    baseIntervalDays: 25,
    criticality: 2,
    estMinutes: 3,
    toolsNeeded: ['Vacuum brush or tap water'],
    didYouKnowFact:
      "Your air purifier's outer pre-filter catches room dust and hair long before the expensive HEPA filter inside wears out.",
    failureConsequence:
      "If the outer mesh clogs, clean-air delivery drops sharply and the inner HEPA cartridge dies months early.",
    repairCostMinInr: 1500,
    repairCostMaxInr: 4800,
    isPrimarySwipeCard: true,
  },

  // Water Purifier — RO
  {
    id: 'purifier_ro_prefilter',
    applianceId: 'purifier',
    variantId: 'purifier_ro',
    title: 'Check external sediment pre-filter',
    urgentStatusLabel: 'Sediment filter needs checking',
    upcomingActionVerb: 'Check the pre-filter candle',
    partLocationCaption: 'The white vertical cylinder mounted beside the purifier',
    youtubeSearchTerms: 'how to change RO water purifier pre filter spun candle',
    watchOutTip:
      'Turn off the small water inlet tap before unscrewing the outer white bowl.',
    howOftenLabel: 'Every 3–4 months',
    wearMode: 'season_time',
    baseIntervalDays: 105,
    criticality: 3,
    estMinutes: 8,
    toolsNeeded: ['Filter spanner', 'Spun candle (₹150)'],
    didYouKnowFact:
      'The ₹150 outer sediment candle takes the mud hit so your ₹2,500 internal RO membrane does not choke.',
    failureConsequence:
      'Silt pushes straight into the main RO membrane and strains the internal booster pump.',
    repairCostMinInr: 1800,
    repairCostMaxInr: 4500,
    isPrimarySwipeCard: true,
  },

  // Water Purifier — UV
  {
    id: 'purifier_uv_clean',
    applianceId: 'purifier',
    variantId: 'purifier_uv',
    title: 'Rinse filter candle & tank',
    urgentStatusLabel: 'Tank & candle need a rinse',
    upcomingActionVerb: 'Rinse the candle & tank',
    partLocationCaption: 'Inside the top filtration chamber',
    youtubeSearchTerms: 'gravity UV water purifier candle tank cleaning',
    howOftenLabel: 'Every 2 months',
    wearMode: 'fixed_time',
    baseIntervalDays: 60,
    criticality: 2,
    estMinutes: 5,
    toolsNeeded: ['Clean soft pad'],
    didYouKnowFact:
      'Non-RO storage tanks and candles slowly collect sediment film even when tap water looks clear.',
    failureConsequence:
      'Water flow slows to a trickle and stored drinking water tastes stale.',
    repairCostMinInr: 500,
    repairCostMaxInr: 1500,
    isPrimarySwipeCard: true,
  },

  // Refrigerator
  {
    id: 'fridge_door_seal_coils',
    applianceId: 'fridge',
    title: 'Wipe door rubber & rear vents',
    urgentStatusLabel: 'Door seal needs a wipe',
    upcomingActionVerb: 'Wipe the door seal & vents',
    partLocationCaption: 'The magnetic rubber gasket around the fridge door',
    youtubeSearchTerms: 'refrigerator door gasket cleaning and condenser coils',
    howOftenLabel: 'Every 4 months',
    wearMode: 'fixed_time',
    baseIntervalDays: 120,
    criticality: 2,
    estMinutes: 5,
    toolsNeeded: ['Warm damp cloth'],
    didYouKnowFact:
      'Sticky spills on the magnetic door rubber break the airtight seal, forcing the compressor to run nonstop.',
    failureConsequence:
      'Higher power bills, frost buildup, and early compressor wear.',
    repairCostMinInr: 1500,
    repairCostMaxInr: 5500,
    isPrimarySwipeCard: true,
  },

  // Geyser
  {
    id: 'geyser_valve_check',
    applianceId: 'geyser',
    title: 'Check pipes & safety valve for scale',
    urgentStatusLabel: 'Pipes & valve need a quick check',
    upcomingActionVerb: 'Check the valve & pipes',
    partLocationCaption: 'Inlet & outlet braided pipes below the geyser',
    youtubeSearchTerms: 'bathroom water heater geyser safety valve maintenance',
    howOftenLabel: 'Every 6 months',
    wearMode: 'season_time',
    baseIntervalDays: 180,
    criticality: 3,
    estMinutes: 3,
    toolsNeeded: ['None'],
    didYouKnowFact:
      'Hard-water scale coats geyser heating elements and can crust over the pressure-relief valve.',
    failureConsequence:
      'Heating takes twice as long, trips the MCB, or corrodes the inner tank.',
    repairCostMinInr: 900,
    repairCostMaxInr: 3500,
    isPrimarySwipeCard: true,
  },

  // Scooty — Petrol
  {
    id: 'scooty_petrol_oil_brakes',
    applianceId: 'scooty',
    variantId: 'scooty_petrol',
    title: 'Engine oil, air filter & brake check',
    urgentStatusLabel: 'Oil & brakes need a check now',
    upcomingActionVerb: 'Check oil & brake cables',
    partLocationCaption: 'Oil dipstick near the lower right crankcase',
    youtubeSearchTerms: 'scooty engine oil level dipstick and brake check',
    howOftenLabel: 'Every 3–4 months or 3,000 km',
    wearMode: 'dual_usage_time',
    baseIntervalDays: 120,
    baseIntervalUnits: 3000,
    unitLabel: 'km',
    criticality: 3,
    estMinutes: 10,
    toolsNeeded: ['Tissue for dipstick'],
    didYouKnowFact:
      'Scooty engine oil breaks down even on short errands, and monsoon rain rusts brake cables inside their sleeves.',
    failureConsequence:
      'Rough pickup, poor mileage, snapped brake cables, or expensive engine wear.',
    repairCostMinInr: 1500,
    repairCostMaxInr: 6000,
    isPrimarySwipeCard: true,
  },
  {
    id: 'scooty_tire_pressure',
    applianceId: 'scooty',
    title: 'Top up scooty tire pressure',
    urgentStatusLabel: 'Tires need air now',
    upcomingActionVerb: 'Top up tire pressure',
    partLocationCaption: 'PSI sticker sits under the seat or near the front hook',
    youtubeSearchTerms: 'scooter correct tyre pressure front and rear PSI',
    howOftenLabel: 'Every 2 weeks',
    wearMode: 'fixed_time',
    baseIntervalDays: 14,
    criticality: 3,
    estMinutes: 3,
    toolsNeeded: ['Petrol pump air gauge'],
    didYouKnowFact:
      'Scooty tires naturally lose 2–4 PSI every two weeks, hurting wet-road grip and mileage.',
    failureConsequence:
      'Wobbly handling, bent rims on potholes, and early tire cracking.',
    repairCostMinInr: 900,
    repairCostMaxInr: 2200,
  },

  // Scooty — EV
  {
    id: 'scooty_ev_brakes_battery',
    applianceId: 'scooty',
    variantId: 'scooty_ev',
    title: 'Brake pads, belt & charging flap check',
    urgentStatusLabel: 'Brakes & belt need a check',
    upcomingActionVerb: 'Check brake pads & belt',
    partLocationCaption: 'Front disc caliper and rear drive belt cover',
    youtubeSearchTerms: 'electric scooter brake pad and belt maintenance check',
    howOftenLabel: 'Every 4 months or 4,000 km',
    wearMode: 'dual_usage_time',
    baseIntervalDays: 120,
    baseIntervalUnits: 4000,
    unitLabel: 'km',
    criticality: 3,
    estMinutes: 5,
    toolsNeeded: ['None'],
    didYouKnowFact:
      'EV scooties skip engine oil, but instant motor torque wears brake pads and belts faster in traffic.',
    failureConsequence:
      'Squealing discs, longer stopping distance in rain, or a sudden belt snap.',
    repairCostMinInr: 1200,
    repairCostMaxInr: 4500,
    isPrimarySwipeCard: true,
  },

  // Car — Petrol/Diesel
  {
    id: 'car_petrol_service',
    applianceId: 'car',
    variantId: 'car_petrol',
    title: 'Coolant, oil & wiper check',
    urgentStatusLabel: 'Fluids & oil need a check',
    upcomingActionVerb: 'Check coolant, oil & wipers',
    partLocationCaption: 'Translucent coolant tank and yellow oil dipstick under hood',
    youtubeSearchTerms: 'car basic under hood check engine oil coolant washer fluid',
    watchOutTip: 'Only check under the bonnet when the engine is cool.',
    howOftenLabel: 'Every 6–12 months or 10,000 km',
    wearMode: 'dual_usage_time',
    baseIntervalDays: 270,
    baseIntervalUnits: 10000,
    unitLabel: 'km',
    criticality: 3,
    estMinutes: 8,
    toolsNeeded: ['Cloth for dipstick'],
    didYouKnowFact:
      'Short city traffic trips age engine oil and drain batteries faster than steady highway runs.',
    failureConsequence:
      'Overheating in traffic, engine sludge, and avoidable workshop bills.',
    repairCostMinInr: 4500,
    repairCostMaxInr: 25000,
    isPrimarySwipeCard: true,
  },
  {
    id: 'car_tire_pressure',
    applianceId: 'car',
    title: 'Check car tire pressure & spare',
    urgentStatusLabel: 'Tires need air check now',
    upcomingActionVerb: 'Check tire pressure',
    partLocationCaption: 'Exact PSI sticker sits inside the driver door frame',
    youtubeSearchTerms: 'how to check car tyre pressure and spare tyre PSI',
    howOftenLabel: 'Every 3 weeks',
    wearMode: 'fixed_time',
    baseIntervalDays: 21,
    criticality: 3,
    estMinutes: 5,
    toolsNeeded: ['Air station or portable inflator'],
    didYouKnowFact:
      'Soft tires burn extra fuel, wear outer tread edges bald, and most boot spares sit flat until a puncture.',
    failureConsequence:
      'Early ₹20,000+ tire replacements and a flat spare when stranded.',
    repairCostMinInr: 5000,
    repairCostMaxInr: 22000,
  },

  // Car — EV
  {
    id: 'car_ev_tires_brakes',
    applianceId: 'car',
    variantId: 'car_ev',
    title: 'Tire rotation & cabin AC filter check',
    urgentStatusLabel: 'Tires & cabin filter due now',
    upcomingActionVerb: 'Check tires & cabin filter',
    partLocationCaption: 'Cabin filter sits behind the passenger glovebox',
    youtubeSearchTerms: 'electric car cabin air filter replacement and tyre rotation',
    howOftenLabel: 'Every 6 months or 10,000 km',
    wearMode: 'dual_usage_time',
    baseIntervalDays: 180,
    baseIntervalUnits: 10000,
    unitLabel: 'km',
    criticality: 3,
    estMinutes: 8,
    toolsNeeded: ['None'],
    didYouKnowFact:
      'EV battery weight and instant torque wear tires ~20% faster when rotations are skipped.',
    failureConsequence:
      'Uneven tire wear, weaker AC airflow, and reduced driving range.',
    repairCostMinInr: 3500,
    repairCostMaxInr: 24000,
    isPrimarySwipeCard: true,
  },

  // Laptop
  {
    id: 'laptop_vents_battery',
    applianceId: 'laptop',
    title: 'Brush hinge vents & check battery health',
    urgentStatusLabel: 'Vents & battery need a quick check',
    upcomingActionVerb: 'Brush vents & check battery',
    partLocationCaption: 'Air vents sit tucked along the rear screen hinge',
    youtubeSearchTerms: 'MacBook Pro clean hinge air vents and check battery health',
    howOftenLabel: 'Every 3–4 months',
    wearMode: 'fixed_time',
    baseIntervalDays: 105,
    criticality: 2,
    estMinutes: 4,
    toolsNeeded: ['Soft dry brush', 'Microfiber cloth'],
    didYouKnowFact:
      'Fine lint packs into laptop hinge vents, trapping heat right above the battery cells.',
    failureConsequence:
      'Loud fans, slower performance on calls, and early battery swelling.',
    repairCostMinInr: 4000,
    repairCostMaxInr: 18000,
    isPrimarySwipeCard: true,
  },

  // TV
  {
    id: 'tv_vents_dust',
    applianceId: 'tv',
    title: 'Dust rear ventilation slots',
    urgentStatusLabel: 'Rear vents need dusting',
    upcomingActionVerb: 'Dust the rear vents',
    partLocationCaption: 'Thin airflow slots along the top-back edge of the TV',
    youtubeSearchTerms: 'how to safely clean smart TV vents and screen',
    watchOutTip: 'Never spray liquid directly onto a TV panel—wipe vents dry.',
    howOftenLabel: 'Every 3 months',
    wearMode: 'fixed_time',
    baseIntervalDays: 90,
    criticality: 1,
    estMinutes: 2,
    toolsNeeded: ['Dry microfiber cloth'],
    didYouKnowFact:
      'Warm air rises through thin slots on the back of your TV, pulling in a blanket of dust over time.',
    failureConsequence:
      'Trapped heat ages the power board and LED backlight strips faster.',
    repairCostMinInr: 3000,
    repairCostMaxInr: 12000,
    isPrimarySwipeCard: true,
  },

  // Phone
  {
    id: 'phone_port_lint',
    applianceId: 'phone',
    title: 'Clear charging port lint',
    urgentStatusLabel: 'Charging port needs clearing',
    upcomingActionVerb: 'Check the charging port',
    partLocationCaption: 'Compacted lint sits flat at the back of the USB-C / Lightning port',
    youtubeSearchTerms: 'how to clean lint out of phone charging port safely toothpick',
    watchOutTip:
      'Use a wooden toothpick along the outer edge—never poke metal pins inside a charging port.',
    howOftenLabel: 'Every 3 months',
    wearMode: 'fixed_time',
    baseIntervalDays: 90,
    criticality: 1,
    estMinutes: 2,
    toolsNeeded: ['Wooden toothpick'],
    didYouKnowFact:
      'Pocket lint gets packed down every time you plug in your phone until the cable stops clicking cleanly.',
    failureConsequence:
      'Flaky "only charges at an angle" cables and avoidable charging port repairs.',
    repairCostMinInr: 1200,
    repairCostMaxInr: 4500,
    isPrimarySwipeCard: true,
  },
];

export function getApplianceById(id: string): CatalogAppliance | undefined {
  return CATALOG_APPLIANCES.find((a) => a.id === id);
}

export function getVariantsForAppliance(applianceId: string): CatalogVariant[] {
  return CATALOG_VARIANTS.filter((v) => v.applianceId === applianceId);
}

export function getTemplatesForAsset(
  applianceId: string,
  variantId?: string
): CatalogTaskTemplate[] {
  return CATALOG_TASK_TEMPLATES.filter(
    (t) =>
      t.applianceId === applianceId &&
      (!t.variantId || t.variantId === variantId)
  );
}

export function getTemplateById(id: string): CatalogTaskTemplate | undefined {
  return CATALOG_TASK_TEMPLATES.find((t) => t.id === id);
}

/**
 * Builds a model-aware YouTube search URL for an appliance task.
 */
export function buildYoutubeSearchUrl(
  asset: Pick<Asset, 'nickname' | 'applianceId'>,
  template: Pick<CatalogTaskTemplate, 'youtubeSearchTerms'>
): string {
  const catalog = getApplianceById(asset.applianceId);
  const customBrandHint =
    catalog &&
    asset.nickname.toLowerCase() !== catalog.defaultNickname.toLowerCase()
      ? asset.nickname
      : asset.nickname.includes('Dyson') ||
        asset.nickname.includes('Bosch') ||
        asset.nickname.includes('MacBook') ||
        asset.nickname.includes('Activa')
      ? asset.nickname
      : '';
  const query = [customBrandHint, template.youtubeSearchTerms]
    .filter(Boolean)
    .join(' ')
    .trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    query
  )}`;
}
