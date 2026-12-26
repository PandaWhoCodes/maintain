import { createClient, type Client } from '@libsql/client';

let _client: Client | null = null;

export function getDb(): Client {
  if (_client) return _client;

  const url = process.env.TURSO_DATABASE_URL || 'file:./maintain.db';
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

  _client = createClient({ url, authToken });
  return _client;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS households (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    region_climate TEXT NOT NULL DEFAULT 'IN_TROPICAL',
    water_hardness REAL NOT NULL DEFAULT 1.2,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS household_members (
    household_id TEXT NOT NULL REFERENCES households(id),
    user_id TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'owner',
    PRIMARY KEY (household_id, user_id)
  )`,
  `CREATE TABLE IF NOT EXISTS assets (
    id TEXT PRIMARY KEY,
    household_id TEXT NOT NULL REFERENCES households(id),
    appliance_id TEXT NOT NULL,
    variant_id TEXT,
    nickname TEXT NOT NULL,
    current_usage_units INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER
  )`,
  `CREATE INDEX IF NOT EXISTS idx_assets_household_updated
   ON assets(household_id, updated_at)`,
  `CREATE TABLE IF NOT EXISTS asset_tasks (
    id TEXT PRIMARY KEY,
    household_id TEXT NOT NULL REFERENCES households(id),
    asset_id TEXT NOT NULL REFERENCES assets(id),
    template_id TEXT NOT NULL,
    initial_swipe TEXT,
    last_completed_at INTEGER,
    last_completed_units INTEGER,
    custom_note TEXT,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_tasks_household_updated
   ON asset_tasks(household_id, updated_at)`,
  `CREATE TABLE IF NOT EXISTS warranties (
    id TEXT PRIMARY KEY,
    household_id TEXT NOT NULL REFERENCES households(id),
    asset_id TEXT NOT NULL REFERENCES assets(id),
    purchased_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    extended_part_expires_at INTEGER,
    bill_photo_key TEXT,
    pre_expiry_checked_at INTEGER,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_warranties_household_expiry
   ON warranties(household_id, expires_at)`,
];

export async function initDb(): Promise<void> {
  const db = getDb();
  for (const sql of SCHEMA_STATEMENTS) {
    await db.execute(sql);
  }

  // Ensure default personal household exists for Phase 1 solo mode
  const now = Date.now();
  await db.execute({
    sql: `INSERT OR IGNORE INTO households (id, name, region_climate, water_hardness, created_at)
          VALUES (?, ?, 'IN_TROPICAL', 1.2, ?)`,
    args: ['hh_personal', 'My Home', now],
  });
  await db.execute({
    sql: `INSERT OR IGNORE INTO household_members (household_id, user_id, role)
          VALUES (?, ?, 'owner')`,
    args: ['hh_personal', 'usr_owner'],
  });
}
