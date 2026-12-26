export type CategoryId = 'laundry' | 'climate' | 'mobility' | 'tech';

export type WearMode = 'season_time' | 'dual_usage_time' | 'fixed_time';

export type Criticality = 1 | 2 | 3;

export type SwipeChoice = 'didnt_know' | 'knew';

export type HealthBand = 'healthy' | 'due_soon' | 'overdue' | 'critical';

export interface CatalogVariant {
  id: string;
  applianceId: string;
  name: string;
  shortHint: string;
  illustrationKey: string;
}

export interface CatalogTaskTemplate {
  id: string;
  applianceId: string;
  variantId?: string;
  title: string;
  urgentStatusLabel: string; // e.g. 'Filter needs a clean now'
  upcomingActionVerb: string; // e.g. 'Wash the filter' -> 'Wash the filter by Sunday'
  partLocationCaption: string; // e.g. 'The filter is the coloured cap on top'
  youtubeSearchTerms: string; // e.g. 'clean drain pump filter'
  watchOutTip?: string; // 1 crucial tip worth knowing alongside YouTube
  howOftenLabel: string;
  wearMode: WearMode;
  baseIntervalDays: number;
  baseIntervalUnits?: number;
  unitLabel?: string; // e.g. 'km'
  criticality: Criticality;
  estMinutes: number;
  toolsNeeded: string[];
  didYouKnowFact: string;
  failureConsequence: string;
  repairCostMinInr: number;
  repairCostMaxInr: number;
  isPrimarySwipeCard?: boolean;
}

export interface CatalogAppliance {
  id: string;
  name: string;
  defaultNickname: string;
  category: CategoryId;
  illustrationKey: string;
  hasVariants: boolean;
  tracksMileage?: boolean;
  supportsExtendedMotorWarranty?: boolean;
}

export interface Household {
  id: string;
  name: string;
  regionClimate: 'IN_TROPICAL' | 'IN_DRY' | 'MODERATE';
  waterHardness: number; // 1.0 normal, 1.25 hard water
  maintenanceWeekday: number; // 0 = Sunday .. 6 = Saturday
  smartBatchEnabled: boolean;
  createdAt: number;
}

export interface Asset {
  id: string;
  householdId: string;
  applianceId: string;
  variantId?: string;
  nickname: string;
  currentUsageUnits: number;
  notes?: string;
  updatedAt: number;
  deletedAt?: number | null;
}

export interface AssetTask {
  id: string;
  householdId: string;
  assetId: string;
  templateId: string;
  initialSwipe?: SwipeChoice;
  dismissedGoodToKnowAt?: number | null;
  lastCompletedAt?: number | null;
  lastCompletedUnits?: number | null;
  customNote?: string;
  updatedAt: number;
}

export interface Warranty {
  id: string;
  householdId: string;
  assetId: string;
  purchasedAt: number;
  expiresAt: number;
  extendedPartExpiresAt?: number | null;
  billPhotoUri?: string | null;
  billPhotoKey?: string | null;
  preExpiryCheckedAt?: number | null;
  updatedAt: number;
}

export interface ScoredTaskResult {
  taskId: string;
  assetId: string;
  templateId: string;
  wearRatio: number;
  score: number; // 0..100
  band: HealthBand;
  criticality: Criticality;
  isWarrantyTrigger?: boolean;
  warrantyDaysLeft?: number;
}

export interface ScheduledJob {
  taskId: string;
  assetId: string;
  templateId: string;
  title: string;
  estMinutes: number;
  score: number;
  band: HealthBand;
  criticality: Criticality;
  naturalDueMs: number;
  scheduledDateKey: string; // 'YYYY-MM-DD'
  scheduledDateMs: number;
  isDueForCurrentBatch: boolean;
  isWarrantyTrigger?: boolean;
  warrantyDaysLeft?: number;
}
