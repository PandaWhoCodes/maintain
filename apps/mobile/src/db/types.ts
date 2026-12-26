import type { Asset, AssetTask, Household, Warranty } from '@maintain/core';

export interface PersistedState {
  household: Household;
  assets: Asset[];
  tasks: AssetTask[];
  warranties: Warranty[];
  lastSyncedAt: number;
}

export function createDefaultState(): PersistedState {
  return {
    household: {
      id: 'hh_personal',
      name: 'My home',
      regionClimate: 'IN_TROPICAL',
      waterHardness: 1.2,
      maintenanceWeekday: 0, // Sunday by default
      smartBatchEnabled: true,
      createdAt: Date.now(),
    },
    assets: [],
    tasks: [],
    warranties: [],
    lastSyncedAt: 0,
  };
}
