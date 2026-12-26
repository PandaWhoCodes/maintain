import { getTemplateById } from './catalog';
import type {
  Asset,
  Household,
  ScheduledJob,
  ScoredTaskResult,
} from './types';

const MS_PER_DAY = 86_400_000;

export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const WEEKDAY_SHORT = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

export function toDateKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfLocalDay(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/**
 * Finds the next occurrence of `targetWeekday` (0=Sun..6=Sat) on or after `fromMs`.
 */
export function nextWeekdayOnOrAfter(
  fromMs: number,
  targetWeekday: number
): number {
  const start = startOfLocalDay(fromMs);
  const d = new Date(start);
  const diff = (targetWeekday - d.getDay() + 7) % 7;
  return start + diff * MS_PER_DAY;
}

/**
 * Snaps a natural future due timestamp onto the nearest chosen Maintenance Day
 * (never earlier than the upcoming Maintenance Day on or after today).
 */
export function snapToMaintenanceWeekday(
  naturalDueMs: number,
  nowMs: number,
  targetWeekday: number
): number {
  const earliestSlot = nextWeekdayOnOrAfter(nowMs, targetWeekday);
  if (naturalDueMs <= earliestSlot + 3 * MS_PER_DAY) {
    return earliestSlot;
  }
  const d = new Date(startOfLocalDay(naturalDueMs));
  const currentDay = d.getDay();
  const forward = (targetWeekday - currentDay + 7) % 7;
  const backward = (currentDay - targetWeekday + 7) % 7;
  const snapped =
    forward <= backward
      ? d.getTime() + forward * MS_PER_DAY
      : d.getTime() - backward * MS_PER_DAY;
  return Math.max(earliestSlot, snapped);
}

/**
 * Schedules and smart-clusters all household tasks onto the user's Maintenance Day
 * so small jobs fall together in calm ~15-25 min batches instead of random weekdays.
 */
export function computeScheduledJobs(params: {
  scoredTasks: ScoredTaskResult[];
  assets: Asset[];
  household: Pick<Household, 'maintenanceWeekday' | 'smartBatchEnabled'>;
  nowMs?: number;
}): ScheduledJob[] {
  const {
    scoredTasks,
    assets,
    household,
    nowMs = Date.now(),
  } = params;
  const assetSet = new Set(assets.map((a) => a.id));
  const todayStart = startOfLocalDay(nowMs);
  const targetWeekday = household.maintenanceWeekday ?? 0;
  const upcomingMaintDay = nextWeekdayOnOrAfter(todayStart, targetWeekday);

  const rawJobs: ScheduledJob[] = [];

  for (const st of scoredTasks) {
    if (!assetSet.has(st.assetId)) continue;

    if (st.isWarrantyTrigger) {
      const daysLeft = st.warrantyDaysLeft ?? 14;
      const naturalDueMs = todayStart + Math.max(0, daysLeft - 3) * MS_PER_DAY;
      const scheduledDateMs = household.smartBatchEnabled
        ? upcomingMaintDay
        : todayStart;
      rawJobs.push({
        taskId: st.taskId,
        assetId: st.assetId,
        templateId: st.templateId,
        title: `Warranty checkup (${daysLeft}d left)`,
        estMinutes: 3,
        score: st.score,
        band: st.band,
        criticality: st.criticality,
        naturalDueMs,
        scheduledDateMs,
        scheduledDateKey: toDateKey(scheduledDateMs),
        isDueForCurrentBatch: true,
        isWarrantyTrigger: true,
        warrantyDaysLeft: st.warrantyDaysLeft,
      });
      continue;
    }

    const tpl = getTemplateById(st.templateId);
    if (!tpl) continue;

    const remainingRatio = Math.max(0, 1.0 - st.wearRatio);
    const remainingDays = Math.round(remainingRatio * tpl.baseIntervalDays);
    const naturalDueMs = todayStart + remainingDays * MS_PER_DAY;

    const scheduledDateMs = household.smartBatchEnabled
      ? snapToMaintenanceWeekday(naturalDueMs, todayStart, targetWeekday)
      : naturalDueMs;

    rawJobs.push({
      taskId: st.taskId,
      assetId: st.assetId,
      templateId: st.templateId,
      title: tpl.title,
      estMinutes: tpl.estMinutes,
      score: st.score,
      band: st.band,
      criticality: st.criticality,
      naturalDueMs,
      scheduledDateMs,
      scheduledDateKey: toDateKey(scheduledDateMs),
      isDueForCurrentBatch: false,
    });
  }

  // Sort by urgency (lowest score & highest criticality first)
  rawJobs.sort((a, b) => {
    if (a.scheduledDateMs !== b.scheduledDateMs) {
      return a.scheduledDateMs - b.scheduledDateMs;
    }
    return (
      (100 - b.score) * b.criticality - (100 - a.score) * a.criticality
    );
  });

  // Smart load-leveling: keep each Maintenance Day calm (~3 small jobs / ~15 mins)
  // unless an item is genuinely overdue (< 60) or a warranty is expiring
  if (household.smartBatchEnabled) {
    const minutesPerDay = new Map<number, number>();
    const countPerDay = new Map<number, number>();
    for (const job of rawJobs) {
      let slot = job.scheduledDateMs;
      while (
        ((minutesPerDay.get(slot) ?? 0) + job.estMinutes > 15 ||
          (countPerDay.get(slot) ?? 0) >= 3) &&
        job.score >= 60 &&
        !job.isWarrantyTrigger
      ) {
        slot += 7 * MS_PER_DAY;
      }
      minutesPerDay.set(slot, (minutesPerDay.get(slot) ?? 0) + job.estMinutes);
      countPerDay.set(slot, (countPerDay.get(slot) ?? 0) + 1);
      job.scheduledDateMs = slot;
      job.scheduledDateKey = toDateKey(slot);
    }
  }

  for (const job of rawJobs) {
    job.isDueForCurrentBatch =
      job.score < 60 || job.scheduledDateMs <= upcomingMaintDay;
  }

  return rawJobs;
}

/**
 * Generates the warm, human status subtitle for each row in `My home` (matching Image 5):
 * - Overdue: "Filter needs a clean now"
 * - Due within 7 days: "Wash the filter by Sunday"
 * - Further out: "Nothing to do until January"
 */
export function describeAssetNextStep(params: {
  assetId: string;
  scheduledJobs: ScheduledJob[];
  nowMs?: number;
}): { text: string; urgent: boolean; dueSoon: boolean } {
  const { assetId, scheduledJobs, nowMs = Date.now() } = params;
  const jobs = scheduledJobs
    .filter((j) => j.assetId === assetId)
    .sort((a, b) => a.score - b.score);

  if (jobs.length === 0) {
    return { text: 'All looked after', urgent: false, dueSoon: false };
  }

  const top = jobs[0];
  if (top.isWarrantyTrigger) {
    return {
      text: `Warranty ends in ${top.warrantyDaysLeft} days — check now`,
      urgent: true,
      dueSoon: false,
    };
  }

  const tpl = getTemplateById(top.templateId);
  if (top.score < 60) {
    return {
      text: tpl?.urgentStatusLabel ?? `${top.title} needed now`,
      urgent: true,
      dueSoon: false,
    };
  }

  const daysUntil = Math.round(
    (top.scheduledDateMs - startOfLocalDay(nowMs)) / MS_PER_DAY
  );

  if (top.score < 85 || daysUntil <= 7) {
    const dayName = WEEKDAY_NAMES[new Date(top.scheduledDateMs).getDay()];
    const verb = tpl?.upcomingActionVerb ?? top.title;
    const when = daysUntil <= 0 ? 'today' : `by ${dayName}`;
    return {
      text: `${verb} ${when}`,
      urgent: false,
      dueSoon: true,
    };
  }

  const targetDate = new Date(top.scheduledDateMs);
  const nowDate = new Date(nowMs);
  if (
    targetDate.getMonth() === nowDate.getMonth() &&
    targetDate.getFullYear() === nowDate.getFullYear()
  ) {
    return {
      text: `Nothing to do until ${targetDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      })}`,
      urgent: false,
      dueSoon: false,
    };
  }

  const monthName = targetDate.toLocaleDateString('en-IN', { month: 'long' });
  return {
    text: `Nothing to do until ${monthName}`,
    urgent: false,
    dueSoon: false,
  };
}

const NUMBER_WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
];

export function humanCountThings(count: number): string {
  const word = NUMBER_WORDS[count] ?? String(count);
  return `${word} ${count === 1 ? 'thing' : 'things'} we look after with you.`;
}
