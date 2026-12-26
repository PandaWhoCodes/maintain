import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import QRCode from 'qrcode';
import { getDb, initDb } from './db/client';
import { resolveHouseholdContext } from './middleware/auth';

const app = new Hono();

app.use('*', cors());

app.get('/health', (c) =>
  c.json({
    ok: true,
    service: 'maintain-api',
    timestamp: Date.now(),
  })
);

app.get('/phone', async (c) => {
  const hostIp = process.env.LAN_IP || 'localhost';
  const webUrl = `http://${hostIp}:${process.env.PORT || 4173}`;
  const expoUrl = `exp://${hostIp}:8081`;
  const [webQrSvg, expoQrSvg] = await Promise.all([
    QRCode.toString(webUrl, { type: 'svg', margin: 1, width: 210 }),
    QRCode.toString(expoUrl, { type: 'svg', margin: 1, width: 210 }),
  ]);

  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Load maintain on your phone</title>
  <style>
    body { background: #FAF6F0; color: #23201D; font-family: -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; padding: 32px 20px; }
    .wrap { max-width: 760px; margin: 0 auto; }
    h1 { font-size: 28px; margin: 0 0 8px; }
    p.sub { font-size: 17px; color: #59534C; margin: 0 0 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; }
    .card { background: #FFFDF9; border: 1.5px solid #DED5C7; border-radius: 28px; padding: 24px; text-align: center; }
    .badge { display: inline-block; background: #E3EFE6; color: #4E7D5B; font-weight: 700; font-size: 14px; padding: 5px 14px; border-radius: 9999px; margin-bottom: 12px; }
    .qr { background: #FFFFFF; border-radius: 20px; padding: 12px; display: inline-block; border: 1px solid #DED5C7; margin: 8px 0 14px; }
    code { display: block; background: #F2ECE1; padding: 10px 14px; border-radius: 9999px; font-size: 15px; margin-bottom: 12px; word-break: break-all; }
    .steps { text-align: left; font-size: 15px; color: #59534C; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Load maintain on your phone</h1>
    <p class="sub">Make sure your phone is on the same Wi-Fi network as your MacBook.</p>
    <div class="grid">
      <div class="card">
        <span class="badge">RECOMMENDED · ZERO INSTALLS</span>
        <h2 style="margin:0 0 6px;font-size:20px;">1. Home-Screen App (PWA)</h2>
        <div class="qr">${webQrSvg}</div>
        <code>${webUrl}</code>
        <div class="steps">
          <strong>iPhone:</strong> Scan with Camera → open in Safari → tap <strong>Share → Add to Home Screen</strong>.<br/>
          <strong>Android:</strong> Scan with Camera → open in Chrome → tap <strong>⋮ → Add to Home screen</strong>.
        </div>
      </div>
      <div class="card">
        <span class="badge" style="background:#E2EAF1;color:#4C6B84;">NATIVE DEV RUNTIME</span>
        <h2 style="margin:0 0 6px;font-size:20px;">2. Expo Go (iOS & Android)</h2>
        <div class="qr">${expoQrSvg}</div>
        <code>${expoUrl}</code>
        <div class="steps">
          Install <strong>Expo Go</strong> from the App Store / Play Store, then scan this QR code (with iPhone Camera or inside Android Expo Go).
        </div>
      </div>
    </div>
  </div>
</body>
</html>`);
});

// All sync routes pass through the household tenant seam
app.use('/sync/*', resolveHouseholdContext);

app.get('/sync/pull', async (c) => {
  const { householdId } = c.get('actor');
  const since = Number(c.req.query('since') ?? 0);
  const db = getDb();

  const [householdRes, assetsRes, tasksRes, warrantiesRes] = await Promise.all([
    db.execute({
      sql: 'SELECT * FROM households WHERE id = ?',
      args: [householdId],
    }),
    db.execute({
      sql: 'SELECT * FROM assets WHERE household_id = ? AND updated_at > ?',
      args: [householdId, since],
    }),
    db.execute({
      sql: 'SELECT * FROM asset_tasks WHERE household_id = ? AND updated_at > ?',
      args: [householdId, since],
    }),
    db.execute({
      sql: 'SELECT * FROM warranties WHERE household_id = ? AND updated_at > ?',
      args: [householdId, since],
    }),
  ]);

  return c.json({
    serverTime: Date.now(),
    household: householdRes.rows[0] ?? null,
    assets: assetsRes.rows,
    tasks: tasksRes.rows,
    warranties: warrantiesRes.rows,
  });
});

app.post('/sync/push', async (c) => {
  const { householdId } = c.get('actor');
  const body = await c.req.json<{
    assets?: Array<Record<string, unknown>>;
    tasks?: Array<Record<string, unknown>>;
    warranties?: Array<Record<string, unknown>>;
  }>();

  const db = getDb();
  const now = Date.now();

  for (const a of body.assets ?? []) {
    await db.execute({
      sql: `INSERT INTO assets
              (id, household_id, appliance_id, variant_id, nickname, current_usage_units, notes, updated_at, deleted_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              variant_id = excluded.variant_id,
              nickname = excluded.nickname,
              current_usage_units = excluded.current_usage_units,
              notes = excluded.notes,
              updated_at = excluded.updated_at,
              deleted_at = excluded.deleted_at
            WHERE assets.household_id = excluded.household_id
              AND excluded.updated_at >= assets.updated_at`,
      args: [
        String(a.id),
        householdId,
        String(a.applianceId),
        a.variantId ? String(a.variantId) : null,
        String(a.nickname),
        Number(a.currentUsageUnits ?? 0),
        a.notes ? String(a.notes) : null,
        Number(a.updatedAt ?? now),
        a.deletedAt ? Number(a.deletedAt) : null,
      ],
    });
  }

  for (const t of body.tasks ?? []) {
    await db.execute({
      sql: `INSERT INTO asset_tasks
              (id, household_id, asset_id, template_id, initial_swipe, last_completed_at, last_completed_units, custom_note, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              initial_swipe = excluded.initial_swipe,
              last_completed_at = excluded.last_completed_at,
              last_completed_units = excluded.last_completed_units,
              custom_note = excluded.custom_note,
              updated_at = excluded.updated_at
            WHERE asset_tasks.household_id = excluded.household_id
              AND excluded.updated_at >= asset_tasks.updated_at`,
      args: [
        String(t.id),
        householdId,
        String(t.assetId),
        String(t.templateId),
        t.initialSwipe ? String(t.initialSwipe) : null,
        t.lastCompletedAt ? Number(t.lastCompletedAt) : null,
        t.lastCompletedUnits != null ? Number(t.lastCompletedUnits) : null,
        t.customNote ? String(t.customNote) : null,
        Number(t.updatedAt ?? now),
      ],
    });
  }

  for (const w of body.warranties ?? []) {
    await db.execute({
      sql: `INSERT INTO warranties
              (id, household_id, asset_id, purchased_at, expires_at, extended_part_expires_at, bill_photo_key, pre_expiry_checked_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              purchased_at = excluded.purchased_at,
              expires_at = excluded.expires_at,
              extended_part_expires_at = excluded.extended_part_expires_at,
              bill_photo_key = excluded.bill_photo_key,
              pre_expiry_checked_at = excluded.pre_expiry_checked_at,
              updated_at = excluded.updated_at
            WHERE warranties.household_id = excluded.household_id
              AND excluded.updated_at >= warranties.updated_at`,
      args: [
        String(w.id),
        householdId,
        String(w.assetId),
        Number(w.purchasedAt),
        Number(w.expiresAt),
        w.extendedPartExpiresAt ? Number(w.extendedPartExpiresAt) : null,
        w.billPhotoKey ? String(w.billPhotoKey) : null,
        w.preExpiryCheckedAt ? Number(w.preExpiryCheckedAt) : null,
        Number(w.updatedAt ?? now),
      ],
    });
  }

  return c.json({ ok: true, syncedAt: now });
});

// Serve mobile PWA static build when present (e.g. local LAN or single-URL Fly.io deploy)
const staticDir =
  process.env.STATIC_WEB_DIR ||
  join(import.meta.dir, '../../mobile/dist');

app.get('/*', async (c) => {
  if (!existsSync(staticDir)) {
    return c.json({
      service: 'maintain-api',
      hint: 'Run `bun run build:pwa` to serve the installable phone app here.',
    });
  }
  const reqPath = new URL(c.req.url).pathname;
  const isRootHtml = reqPath === '/' || reqPath === '/index.html';
  const candidate = join(staticDir, isRootHtml ? 'index.html' : reqPath);
  const file = Bun.file(candidate);
  if (await file.exists()) {
    return new Response(file, {
      headers: isRootHtml ? { 'Cache-Control': 'no-cache, no-store, must-revalidate' } : {},
    });
  }
  return new Response(Bun.file(join(staticDir, 'index.html')), {
    headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' },
  });
});

await initDb();

const port = Number(process.env.PORT ?? 8080);
console.log(`maintain-api listening on http://localhost:${port}`);

export default {
  port,
  hostname: '0.0.0.0',
  fetch: app.fetch,
};
