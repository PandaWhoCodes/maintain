import type {
  Asset,
  AssetTask,
  CatalogTaskTemplate,
  Criticality,
  HealthBand,
  Household,
  ScoredTaskResult,
  SwipeChoice,
  Warranty,
} from './types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Seasonal load multiplier by 0-indexed month (0 = Jan .. 11 = Dec)
 * Tuned for Indian tropical/monsoon climates by default.
 */
export function seasonalMultiplier(
  monthIndex: number,
  region: Household['regionClimate'] = 'IN_TROPICAL'
): number {
  if (region === 'MODERATE') return 1.0;

  // Mar-Jun: peak Indian summer dust & cooling load (1.4 - 1.6)
  // Jul-Sep: monsoon humidity, mold & cable rust (1.35 - 1.5)
  // Oct-Nov: post-monsoon moderate (1.0)
  // Dec-Feb: cooler/lighter load (0.45 - 0.65)
  const tropicalCurve = [
    0.5, // Jan
    0.65, // Feb
    1.25, // Mar
    1.55, // Apr
    1.6, // May
    1.5, // Jun
    1.45, // Jul
    1.4, // Aug
    1.3, // Sep
    1.0, // Oct
    0.8, // Nov
    0.45, // Dec
  ];
  return tropicalCurve[monthIndex % 12] ?? 1.0;
}

/**
 * Initial wear seed from the Day-1 "Did You Know?" swipe deck.
 */
export function initialWearFromSwipe(
  swipe?: SwipeChoice,
  baseIntervalDays = 30
): number {
  if (swipe === 'didnt_know') return 1.05; // Overdue -> ~55/100
  if (swipe === 'knew') return 0.35; // Healthy -> ~93/100
  // Without a forced swipe quiz, short monthly habits start ready for your first
  // weekend batch (~0.82 -> Due Soon), while quarterly/annual services stagger out.
  if (baseIntervalDays <= 32) return 0.84;
  if (baseIntervalDays <= 50) return 0.74;
  if (baseIntervalDays <= 110) return 0.42;
  return 0.25;
}

/**
 * Computes effective weighted days elapsed between two timestamps.
 */
export function computeEffectiveDays(
  fromMs: number,
  toMs: number,
  region: Household['regionClimate'] = 'IN_TROPICAL',
  environmentFactor = 1.0
): number {
  if (toMs <= fromMs) return 0;
  const totalDays = (toMs - fromMs) / MS_PER_DAY;
  // Sample midpoints cleanly per day (or month chunks for very long gaps)
  const wholeDays = Math.floor(totalDays);
  const remainder = totalDays - wholeDays;
  let weighted = 0;

  for (let i = 0; i < wholeDays; i++) {
    const d = new Date(fromMs + i * MS_PER_DAY);
    weighted += seasonalMultiplier(d.getMonth(), region);
  }
  if (remainder > 0) {
    const d = new Date(toMs);
    weighted += remainder * seasonalMultiplier(d.getMonth(), region);
  }
  return weighted * environmentFactor;
}

/**
 * Piecewise non-linear health curve from DECAY_ALGORITHM.md:
 * - 0.00..0.70 -> 100..85 (Healthy Cruise Zone)
 * - 0.71..1.00 -> 84..60 (Due Soon / Attention Window)
 * - > 1.00     -> exponential drop from 60 down to 0
 */
export function taskHealthScore(wearRatio: number): number {
  const w = Math.max(0, wearRatio);
  if (w <= 0.7) {
    return Math.round(100 - (w / 0.7) * 15);
  }
  if (w <= 1.0) {
    const t = (w - 0.7) / 0.3;
    return Math.round(85 - t * 25);
  }
  const overdue = w - 1.0;
  return Math.max(0, Math.round(60 * Math.exp(-1.8 * overdue)));
}

export function bandForScore(score: number): HealthBand {
  if (score >= 85) return 'healthy';
  if (score >= 60) return 'due_soon';
  if (score >= 24) return 'overdue';
  return 'critical';
}

/**
 * Virtual pre-warranty-expiry checkup score (active inside final 35 days
 * so a 1-month warning triggers reliably even across 31-day months).
 */
export function warrantyCheckScore(
  daysLeft: number,
  checkedBeforeExpiry: boolean
): number | null {
  if (checkedBeforeExpiry || daysLeft <= 0 || daysLeft > 35) return null;
  const clampedDays = Math.min(30, daysLeft);
  return Math.round(25 + (clampedDays / 30) * 55);
}

/**
 * Scores a single household AssetTask at timestamp `nowMs`.
 */
export function scoreAssetTask(params: {
  task: AssetTask;
  asset: Asset;
  template: CatalogTaskTemplate;
  household: Household;
  nowMs?: number;
}): ScoredTaskResult {
  const { task, asset, template, household, nowMs = Date.now() } = params;

  let wearRatio: number;

  if (!task.lastCompletedAt) {
    // Never completed in app yet -> initial seed + gentle drift since creation
    const baseSeed = initialWearFromSwipe(
      task.initialSwipe,
      template.baseIntervalDays
    );
    const daysSinceSeed = Math.max(0, (nowMs - task.updatedAt) / MS_PER_DAY);
    wearRatio = baseSeed + daysSinceSeed / template.baseIntervalDays;
  } else if (template.wearMode === 'season_time') {
    const envFactor =
      template.applianceId === 'washer' || template.applianceId === 'purifier'
        ? household.waterHardness
        : 1.0;
    const effectiveDays = computeEffectiveDays(
      task.lastCompletedAt,
      nowMs,
      household.regionClimate,
      envFactor
    );
    wearRatio = effectiveDays / template.baseIntervalDays;
  } else if (
    template.wearMode === 'dual_usage_time' &&
    template.baseIntervalUnits
  ) {
    const effectiveDays = computeEffectiveDays(
      task.lastCompletedAt,
      nowMs,
      household.regionClimate,
      1.0
    );
    const timeRatio = effectiveDays / template.baseIntervalDays;
    const unitsDelta = Math.max(
      0,
      (asset.currentUsageUnits ?? 0) - (task.lastCompletedUnits ?? 0)
    );
    const usageRatio = unitsDelta / template.baseIntervalUnits;
    wearRatio =
      0.8 * Math.max(timeRatio, usageRatio) +
      0.2 * Math.min(timeRatio, usageRatio);
  } else {
    const daysElapsed = Math.max(0, (nowMs - task.lastCompletedAt) / MS_PER_DAY);
    wearRatio = daysElapsed / template.baseIntervalDays;
  }

  const score = taskHealthScore(wearRatio);
  return {
    taskId: task.id,
    assetId: asset.id,
    templateId: template.id,
    wearRatio: Number(wearRatio.toFixed(2)),
    score,
    band: bandForScore(score),
    criticality: template.criticality,
  };
}

/**
 * Generates virtual pre-expiry warranty alerts for warranties expiring within 30 days.
 */
export function scoreWarrantyTrigger(
  warranty: Warranty,
  nowMs = Date.now()
): ScoredTaskResult | null {
  const daysLeft = Math.ceil((warranty.expiresAt - nowMs) / MS_PER_DAY);
  const checkedInWindow =
    !!warranty.preExpiryCheckedAt &&
    warranty.expiresAt - warranty.preExpiryCheckedAt <= 40 * MS_PER_DAY;
  const score = warrantyCheckScore(daysLeft, checkedInWindow);
  if (score === null) return null;

  return {
    taskId: `warranty_check_${warranty.id}`,
    assetId: warranty.assetId,
    templateId: 'warranty_pre_expiry',
    wearRatio: Number((1 + (30 - daysLeft) / 30).toFixed(2)),
    score,
    band: bandForScore(score),
    criticality: 3,
    isWarrantyTrigger: true,
    warrantyDaysLeft: daysLeft,
  };
}

/**
 * Aggregates task scores into an Asset Health or Overall Home Health Score (0..100).
 * 75% criticality-weighted mean + 25% weakest-link anchor (for criticality >= 2).
 */
export function aggregateHealth(
  items: { score: number; criticality: Criticality }[]
): number {
  if (items.length === 0) return 100;

  const totalWeight = items.reduce((sum, t) => sum + t.criticality, 0);
  const weightedMean =
    items.reduce((sum, t) => sum + t.score * t.criticality, 0) / totalWeight;

  const criticalScores = items
    .filter((t) => t.criticality >= 2)
    .map((t) => t.score);
  const worstCriticalScore =
    criticalScores.length > 0 ? Math.min(...criticalScores) : 100;

  return Math.round(0.75 * weightedMean + 0.25 * worstCriticalScore);
}
