import * as SQLite from 'expo-sqlite';
import { createDefaultState, type PersistedState } from './types';

export { createDefaultState, type PersistedState };

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getNativeDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('maintain.db');
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS kv_store (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function loadLocalState(): Promise<PersistedState> {
  try {
    const db = await getNativeDb();
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM kv_store WHERE key = ?',
      ['state_v1']
    );
    if (row?.value) {
      return JSON.parse(row.value) as PersistedState;
    }
  } catch {
    // Fallback to default state
  }
  return createDefaultState();
}

export async function saveLocalState(state: PersistedState): Promise<void> {
  try {
    const db = await getNativeDb();
    await db.runAsync(
      'INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)',
      ['state_v1', JSON.stringify(state)]
    );
  } catch {
    // Keep UI responsive
  }
}
