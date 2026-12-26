import { Platform } from 'react-native';
import type { PersistedState } from '../db/storage';

function resolveApiUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  // When served as a Home-Screen PWA from the Hono server (LAN or Fly.io),
  // same-origin automatically connects to /sync/push!
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

const PERSONAL_TOKEN = process.env.EXPO_PUBLIC_PERSONAL_TOKEN || '';

/**
 * Best-effort background delta sync to Fly.io + Turso (or LAN Hono server).
 * Works offline silently; syncs automatically whenever reachable.
 */
export async function pushDeltaToCloud(
  state: PersistedState
): Promise<number | null> {
  const apiUrl = resolveApiUrl();
  if (!apiUrl) return null;

  try {
    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/sync/push`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(PERSONAL_TOKEN ? { 'x-personal-token': PERSONAL_TOKEN } : {}),
      },
      body: JSON.stringify({
        assets: state.assets,
        tasks: state.tasks,
        warranties: state.warranties,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { syncedAt?: number };
    return data.syncedAt ?? Date.now();
  } catch {
    return null;
  }
}
