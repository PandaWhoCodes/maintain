import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  aggregateHealth,
  bandForScore,
  computeScheduledJobs,
  getApplianceById,
  getTemplateById,
  getTemplatesForAsset,
  scoreAssetTask,
  scoreWarrantyTrigger,
  type Asset,
  type AssetTask,
  type HealthBand,
  type Household,
  type ScheduledJob,
  type ScoredTaskResult,
  type SwipeChoice,
  type Warranty,
} from '@maintain/core';
import {
  createDefaultState,
  loadLocalState,
  saveLocalState,
  type PersistedState,
} from '../db/storage';
import { pushDeltaToCloud } from '../sync/client';

export interface UndoBanner {
  message: string;
  previousState: PersistedState;
}

interface HouseholdContextValue {
  ready: boolean;
  household: Household;
  assets: Asset[];
  tasks: AssetTask[];
  warranties: Warranty[];
  homeHealthScore: number;
  homeHealthBand: HealthBand;
  scoredTasks: ScoredTaskResult[];
  scheduledJobs: ScheduledJob[];
  todayJobs: ScheduledJob[];
  focusQueue: ScoredTaskResult[];
  assetHealthMap: Record<string, { score: number; band: HealthBand }>;
  undoBanner: UndoBanner | null;
  dismissUndo: () => void;
  undoLastAction: () => void;
  setMaintenanceSchedule: (updates: {
    maintenanceWeekday?: number;
    smartBatchEnabled?: boolean;
  }) => void;
  dismissGoodToKnow: (taskId: string) => void;
  addSelectedAssets: (
    selections: { applianceId: string; variantId?: string; nickname?: string }[]
  ) => { createdAssets: Asset[]; createdTasks: AssetTask[] };
  recordSwipeChoice: (taskIds: string[], choice: SwipeChoice) => void;
  completeTask: (taskId: string, note?: string) => void;
  bumpAssetUsage: (assetId: string, deltaUnits: number) => void;
  updateAssetDetails: (
    assetId: string,
    updates: { nickname?: string; notes?: string }
  ) => void;
  removeAsset: (assetId: string) => void;
  saveWarranty: (input: {
    assetId: string;
    purchasedAt: number;
    expiresAt: number;
    extendedPartExpiresAt?: number | null;
    billPhotoUri?: string | null;
  }) => void;
  markWarrantyPreExpiryChecked: (warrantyId: string) => void;
  resetAllData: () => void;
}

const HouseholdContext = createContext<HouseholdContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export function HouseholdProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(createDefaultState);
  const stateRef = useRef<PersistedState>(state);
  stateRef.current = state;

  const [ready, setReady] = useState(false);
  const [undoBanner, setUndoBanner] = useState<UndoBanner | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    loadLocalState().then((loaded) => {
      if (active) {
        const hydrated: PersistedState = {
          ...loaded,
          household: {
            ...loaded.household,
            maintenanceWeekday: loaded.household.maintenanceWeekday ?? 0,
            smartBatchEnabled: loaded.household.smartBatchEnabled ?? true,
          },
        };
        stateRef.current = hydrated;
        setState(hydrated);
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updateState = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      void saveLocalState(next);
      void pushDeltaToCloud(next);
      return next;
    },
    []
  );

  const showUndo = useCallback(
    (message: string, previousState: PersistedState) => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      setUndoBanner({ message, previousState });
      undoTimerRef.current = setTimeout(() => {
        setUndoBanner(null);
      }, 6000);
    },
    []
  );

  const dismissUndo = useCallback(() => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoBanner(null);
  }, []);

  const undoLastAction = useCallback(() => {
    if (!undoBanner) return;
    const prev = undoBanner.previousState;
    dismissUndo();
    updateState(() => prev);
  }, [undoBanner, dismissUndo, updateState]);

  const activeAssets = useMemo(
    () => state.assets.filter((a) => !a.deletedAt),
    [state.assets]
  );

  const scoredTasks = useMemo(() => {
    const nowMs = Date.now();
    const assetById = new Map(activeAssets.map((a) => [a.id, a]));
    const results: ScoredTaskResult[] = [];

    for (const task of state.tasks) {
      const asset = assetById.get(task.assetId);
      if (!asset) continue;
      const template = getTemplateById(task.templateId);
      if (!template) continue;
      results.push(
        scoreAssetTask({
          task,
          asset,
          template,
          household: state.household,
          nowMs,
        })
      );
    }

    for (const warranty of state.warranties) {
      if (!assetById.has(warranty.assetId)) continue;
      const trigger = scoreWarrantyTrigger(warranty, nowMs);
      if (trigger) results.push(trigger);
    }

    return results;
  }, [activeAssets, state.tasks, state.warranties, state.household]);

  const homeHealthScore = useMemo(
    () => aggregateHealth(scoredTasks),
    [scoredTasks]
  );

  const homeHealthBand = useMemo(
    () => bandForScore(homeHealthScore),
    [homeHealthScore]
  );

  const assetHealthMap = useMemo(() => {
    const map: Record<string, { score: number; band: HealthBand }> = {};
    for (const asset of activeAssets) {
      const items = scoredTasks.filter((t) => t.assetId === asset.id);
      const score = aggregateHealth(items);
      map[asset.id] = { score, band: bandForScore(score) };
    }
    return map;
  }, [activeAssets, scoredTasks]);

  const scheduledJobs = useMemo(
    () =>
      computeScheduledJobs({
        scoredTasks,
        assets: activeAssets,
        household: state.household,
      }),
    [scoredTasks, activeAssets, state.household]
  );

  const todayJobs = useMemo(
    () => scheduledJobs.filter((j) => j.isDueForCurrentBatch),
    [scheduledJobs]
  );

  const focusQueue = useMemo(() => {
    return [...scoredTasks]
      .filter((t) => t.score < 85)
      .sort((a, b) => {
        const weightA =
          (100 - a.score) * a.criticality + (a.isWarrantyTrigger ? 60 : 0);
        const weightB =
          (100 - b.score) * b.criticality + (b.isWarrantyTrigger ? 60 : 0);
        return weightB - weightA;
      })
      .slice(0, 3);
  }, [scoredTasks]);

  const addSelectedAssets = useCallback(
    (
      selections: {
        applianceId: string;
        variantId?: string;
        nickname?: string;
      }[]
    ) => {
      const now = Date.now();
      const createdAssets: Asset[] = [];
      const createdTasks: AssetTask[] = [];

      updateState((prev) => {
        const currentActive = prev.assets.filter((a) => !a.deletedAt);
        const countByAppliance: Record<string, number> = {};
        for (const existing of currentActive) {
          countByAppliance[existing.applianceId] =
            (countByAppliance[existing.applianceId] ?? 0) + 1;
        }

        const totalIncomingForAppliance: Record<string, number> = {};
        for (const sel of selections) {
          totalIncomingForAppliance[sel.applianceId] =
            (totalIncomingForAppliance[sel.applianceId] ?? 0) + 1;
        }

        for (const sel of selections) {
          const catalog = getApplianceById(sel.applianceId);
          if (!catalog) continue;

          const nextNum = (countByAppliance[sel.applianceId] ?? 0) + 1;
          countByAppliance[sel.applianceId] = nextNum;

          // Friendly default presets when adding 2 MacBooks (15" Pro & 13" Pro)
          let defaultLabel = catalog.defaultNickname;
          if (
            sel.applianceId === 'laptop' &&
            totalIncomingForAppliance.laptop === 2 &&
            nextNum <= 2
          ) {
            defaultLabel =
              nextNum === 1 ? '15" MacBook Pro' : '13" MacBook Pro';
          } else if (nextNum > 1) {
            defaultLabel = `${catalog.defaultNickname} ${nextNum}`;
          }

          const nickname = sel.nickname || defaultLabel;

          const asset: Asset = {
            id: makeId('asset'),
            householdId: prev.household.id,
            applianceId: sel.applianceId,
            variantId: sel.variantId,
            nickname,
            currentUsageUnits: 0,
            updatedAt: now,
            deletedAt: null,
          };
          createdAssets.push(asset);

          const templates = getTemplatesForAsset(
            sel.applianceId,
            sel.variantId
          );
          for (const tpl of templates) {
            createdTasks.push({
              id: makeId('task'),
              householdId: prev.household.id,
              assetId: asset.id,
              templateId: tpl.id,
              updatedAt: now,
            });
          }
        }

        return {
          ...prev,
          assets: [...prev.assets, ...createdAssets],
          tasks: [...prev.tasks, ...createdTasks],
        };
      });

      return { createdAssets, createdTasks };
    },
    [updateState]
  );

  const recordSwipeChoice = useCallback(
    (taskIds: string[], choice: SwipeChoice) => {
      const idSet = new Set(taskIds);
      const now = Date.now();
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          idSet.has(t.id) ? { ...t, initialSwipe: choice, updatedAt: now } : t
        ),
      }));
    },
    [updateState]
  );

  const completeTask = useCallback(
    (taskId: string, note?: string) => {
      const snapshot = stateRef.current;
      const now = Date.now();

      if (taskId.startsWith('warranty_check_')) {
        const warrantyId = taskId.replace('warranty_check_', '');
        updateState((prev) => ({
          ...prev,
          warranties: prev.warranties.map((w) =>
            w.id === warrantyId
              ? { ...w, preExpiryCheckedAt: now, updatedAt: now }
              : w
          ),
        }));
        showUndo('Pre-expiry checkup marked done', snapshot);
        return;
      }

      updateState((prev) => {
        const targetTask = prev.tasks.find((t) => t.id === taskId);
        const asset = targetTask
          ? prev.assets.find((a) => a.id === targetTask.assetId)
          : undefined;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  lastCompletedAt: now,
                  lastCompletedUnits: asset?.currentUsageUnits ?? 0,
                  customNote: note !== undefined ? note : t.customNote,
                  updatedAt: now,
                }
              : t
          ),
        };
      });
      showUndo('Marked done · Home health updated', snapshot);
    },
    [updateState, showUndo]
  );

  const bumpAssetUsage = useCallback(
    (assetId: string, deltaUnits: number) => {
      const now = Date.now();
      updateState((prev) => ({
        ...prev,
        assets: prev.assets.map((a) =>
          a.id === assetId
            ? {
                ...a,
                currentUsageUnits: Math.max(
                  0,
                  a.currentUsageUnits + deltaUnits
                ),
                updatedAt: now,
              }
            : a
        ),
      }));
    },
    [updateState]
  );

  const updateAssetDetails = useCallback(
    (assetId: string, updates: { nickname?: string; notes?: string }) => {
      const now = Date.now();
      updateState((prev) => ({
        ...prev,
        assets: prev.assets.map((a) =>
          a.id === assetId ? { ...a, ...updates, updatedAt: now } : a
        ),
      }));
    },
    [updateState]
  );

  const removeAsset = useCallback(
    (assetId: string) => {
      const snapshot = stateRef.current;
      const now = Date.now();
      updateState((prev) => ({
        ...prev,
        assets: prev.assets.map((a) =>
          a.id === assetId ? { ...a, deletedAt: now, updatedAt: now } : a
        ),
      }));
      showUndo('Item removed from your house', snapshot);
    },
    [updateState, showUndo]
  );

  const saveWarranty = useCallback(
    (input: {
      assetId: string;
      purchasedAt: number;
      expiresAt: number;
      extendedPartExpiresAt?: number | null;
      billPhotoUri?: string | null;
    }) => {
      const now = Date.now();
      updateState((prev) => {
        const existing = prev.warranties.find(
          (w) => w.assetId === input.assetId
        );
        if (existing) {
          return {
            ...prev,
            warranties: prev.warranties.map((w) =>
              w.id === existing.id
                ? {
                    ...w,
                    purchasedAt: input.purchasedAt,
                    expiresAt: input.expiresAt,
                    extendedPartExpiresAt: input.extendedPartExpiresAt ?? null,
                    billPhotoUri: input.billPhotoUri ?? w.billPhotoUri,
                    updatedAt: now,
                  }
                : w
            ),
          };
        }
        const nextWarranty: Warranty = {
          id: makeId('war'),
          householdId: prev.household.id,
          assetId: input.assetId,
          purchasedAt: input.purchasedAt,
          expiresAt: input.expiresAt,
          extendedPartExpiresAt: input.extendedPartExpiresAt ?? null,
          billPhotoUri: input.billPhotoUri ?? null,
          preExpiryCheckedAt: null,
          updatedAt: now,
        };
        return {
          ...prev,
          warranties: [...prev.warranties, nextWarranty],
        };
      });
    },
    [updateState]
  );

  const markWarrantyPreExpiryChecked = useCallback(
    (warrantyId: string) => {
      const snapshot = stateRef.current;
      const now = Date.now();
      updateState((prev) => ({
        ...prev,
        warranties: prev.warranties.map((w) =>
          w.id === warrantyId
            ? { ...w, preExpiryCheckedAt: now, updatedAt: now }
            : w
        ),
      }));
      showUndo('Pre-expiry checkup completed', snapshot);
    },
    [updateState, showUndo]
  );

  const setMaintenanceSchedule = useCallback(
    (updates: { maintenanceWeekday?: number; smartBatchEnabled?: boolean }) => {
      updateState((prev) => ({
        ...prev,
        household: {
          ...prev.household,
          ...(updates.maintenanceWeekday !== undefined
            ? { maintenanceWeekday: updates.maintenanceWeekday }
            : {}),
          ...(updates.smartBatchEnabled !== undefined
            ? { smartBatchEnabled: updates.smartBatchEnabled }
            : {}),
        },
      }));
    },
    [updateState]
  );

  const dismissGoodToKnow = useCallback(
    (taskId: string) => {
      const now = Date.now();
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, dismissedGoodToKnowAt: now } : t
        ),
      }));
    },
    [updateState]
  );

  const resetAllData = useCallback(() => {
    updateState(() => createDefaultState());
  }, [updateState]);

  const value: HouseholdContextValue = {
    ready,
    household: state.household,
    assets: activeAssets,
    tasks: state.tasks,
    warranties: state.warranties,
    homeHealthScore,
    homeHealthBand,
    scoredTasks,
    scheduledJobs,
    todayJobs,
    focusQueue,
    assetHealthMap,
    undoBanner,
    dismissUndo,
    undoLastAction,
    setMaintenanceSchedule,
    dismissGoodToKnow,
    addSelectedAssets,
    recordSwipeChoice,
    completeTask,
    bumpAssetUsage,
    updateAssetDetails,
    removeAsset,
    saveWarranty,
    markWarrantyPreExpiryChecked,
    resetAllData,
  };

  return (
    <HouseholdContext.Provider value={value}>
      {children}
    </HouseholdContext.Provider>
  );
}

export function useHousehold() {
  const ctx = useContext(HouseholdContext);
  if (!ctx)
    throw new Error('useHousehold must be used within HouseholdProvider');
  return ctx;
}
