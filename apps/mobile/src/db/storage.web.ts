import { createDefaultState, type PersistedState } from './types';

export { createDefaultState, type PersistedState };

const WEB_STORAGE_KEY = 'maintain_local_state_v1';

export async function loadLocalState(): Promise<PersistedState> {
  try {
    const raw =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(WEB_STORAGE_KEY)
        : null;
    if (raw) return JSON.parse(raw) as PersistedState;
  } catch {
    // Fallback to default state
  }
  return createDefaultState();
}

export async function saveLocalState(state: PersistedState): Promise<void> {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors
  }
}
