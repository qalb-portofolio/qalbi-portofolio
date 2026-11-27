/**
 * Modul konten CMS — CRUD untuk entitas konten situs.
 *
 * Prinsip:
 *   - Bentuk data TIDAK divalidasi ketat di sini. Kebenaran bentuk ada di
 *     src/data/types.ts, dan di sisi UI (form dari registry entities[]).
 *     Worker hanya memastikan JSON valid + kunci item masuk akal.
 *   - Konten disimpan apa adanya sebagai JSON (lihat migrations/0002_content.sql).
 *
 * Rute (semua perlu login, kecuali disebut lain):
 *   GET    /content/:entity            → daftar (pagination + search)
 *   GET    /content/:entity/:id        → satu item
 *   POST   /content/:entity            → buat
 *   PATCH  /content/:entity/:id        → ubah sebagian
 *   DELETE /content/:entity/:id        → hapus
 *   GET    /content/site               → objek tunggal Site
 *   PATCH  /content/site               → ubah Site (merge dangkal)
 */

export type Json = Record<string, unknown>;

export interface ContentEnv {
  DB: D1Database;
}

interface Row {
  item_id: string;
  data: string;
  position: number;
}

/** Entitas yang sah — mencerminkan registry di admin/src/lib/adapters.ts. */
const ENTITIES = new Set([
  'documentary',
  'photography',
  'reels',
  'graphic-design',
  'work-category',
]);

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

/** Ambil kunci item dari data (id → slug → acak). */
function keyOf(data: Json, fallback?: string): string {
  const id = typeof data.id === 'string' && data.id ? data.id : '';
  const slug = typeof data.slug === 'string' && data.slug ? data.slug : '';
  return id || slug || fallback || crypto.randomUUID();
}

/** Ubah baris D1 → objek (data + position). */
function rowToItem(row: Row): Json {
  try {
    const parsed = JSON.parse(row.data) as Json;
    return { ...parsed, position: row.position };
  } catch {
    return { id: row.item_id, position: row.position };
  }
}

/* ---------- Koleksi ---------- */

export async function listEntity(
  env: ContentEnv,
  entity: string,
  url: URL
): Promise<Response> {
  if (!ENTITIES.has(entity)) return json({ error: 'Entitas tidak dikenal' }, 404);

  const page = Math.max(1, Number(url.searchParams.get('page') || 1));
  const pageSize = Math.min(
    200,
    Math.max(1, Number(url.searchParams.get('pageSize') || 20))
  );
  const search = (url.searchParams.get('search') || '').trim().toLowerCase();

  const rows = await env.DB.prepare(
    `SELECT item_id, data, position FROM content
     WHERE entity = ? ORDER BY position ASC, item_id ASC`
  )
    .bind(entity)
    .all<Row>();

  let items = (rows.results ?? []).map(rowToItem);
  if (search) {
    items = items.filter((it) =>
      JSON.stringify(it).toLowerCase().includes(search)
    );
  }

  const total = items.length;
  const offset = (page - 1) * pageSize;
  return json({
    items: items.slice(offset, offset + pageSize),
    total,
    page,
    pageSize,
  });
}

export async function getItem(
  env: ContentEnv,
  entity: string,
  id: string
): Promise<Response> {
  if (!ENTITIES.has(entity)) return json({ error: 'Entitas tidak dikenal' }, 404);
  const row = await env.DB.prepare(
    `SELECT item_id, data, position FROM content WHERE entity = ? AND item_id = ?`
  )
    .bind(entity, id)
    .first<Row>();
  if (!row) return json({ error: 'Tidak ditemukan' }, 404);
  return json(rowToItem(row));
}

export async function createItem(
  env: ContentEnv,
  entity: string,
  body: Json
): Promise<Response> {
  if (!ENTITIES.has(entity)) return json({ error: 'Entitas tidak dikenal' }, 404);

  const id = keyOf(body);
  const exists = await env.DB.prepare(
    `SELECT 1 FROM content WHERE entity = ? AND item_id = ?`
  )
    .bind(entity, id)
    .first();
  if (exists) return json({ error: 'Item dengan id itu sudah ada' }, 409);

  const max = await env.DB.prepare(
    `SELECT COALESCE(MAX(position), -1) + 1 AS next FROM content WHERE entity = ?`
  )
    .bind(entity)
    .first<{ next: number }>();
  const position = max?.next ?? 0;

  await env.DB.prepare(
    `INSERT INTO content (entity, item_id, data, position, updated_at)
     VALUES (?, ?, ?, ?, ?)`
  )
    .bind(entity, id, JSON.stringify(body), position, new Date().toISOString())
    .run();

  return json({ ...body, id, position }, 201);
}

export async function updateItem(
  env: ContentEnv,
  entity: string,
  id: string,
  patch: Json
): Promise<Response> {
  if (!ENTITIES.has(entity)) return json({ error: 'Entitas tidak dikenal' }, 404);

  const row = await env.DB.prepare(
    `SELECT item_id, data, position FROM content WHERE entity = ? AND item_id = ?`
  )
    .bind(entity, id)
    .first<Row>();
  if (!row) return json({ error: 'Tidak ditemukan' }, 404);

  let current: Json = {};
  try {
    current = JSON.parse(row.data) as Json;
  } catch {
    /* data lama rusak: perlakukan sebagai kosong */
  }

  const merged: Json = { ...current, ...patch };
  const position =
    typeof patch.position === 'number' ? patch.position : row.position;

  await env.DB.prepare(
    `UPDATE content SET data = ?, position = ?, updated_at = ?
     WHERE entity = ? AND item_id = ?`
  )
    .bind(JSON.stringify(merged), position, new Date().toISOString(), entity, id)
    .run();

  return json({ ...merged, position });
}

export async function deleteItem(
  env: ContentEnv,
  entity: string,
  id: string
): Promise<Response> {
  if (!ENTITIES.has(entity)) return json({ error: 'Entitas tidak dikenal' }, 404);
  const res = await env.DB.prepare(
    `DELETE FROM content WHERE entity = ? AND item_id = ?`
  )
    .bind(entity, id)
    .run();
  if (!res.meta.changes) return json({ error: 'Tidak ditemukan' }, 404);
  return new Response(null, { status: 204 });
}

/* ---------- Objek tunggal: Site ---------- */

export async function getSite(env: ContentEnv): Promise<Response> {
  const row = await env.DB.prepare(
    `SELECT item_id, data, position FROM content WHERE entity = 'site' AND item_id = 'site'`
  ).first<Row>();
  if (!row) return json({});
  try {
    return json(JSON.parse(row.data));
  } catch {
    return json({});
  }
}

export async function patchSite(env: ContentEnv, patch: Json): Promise<Response> {
  const row = await env.DB.prepare(
    `SELECT item_id, data, position FROM content WHERE entity = 'site' AND item_id = 'site'`
  ).first<Row>();

  let current: Json = {};
  if (row) {
    try {
      current = JSON.parse(row.data) as Json;
    } catch {
      current = {};
    }
  }

  // Merge dangkal sudah cukup: UI mengirim objek settings penuh.
  const merged: Json = { ...current, ...patch };

  await env.DB.prepare(
    `INSERT INTO content (entity, item_id, data, position, updated_at)
     VALUES ('site', 'site', ?, 0, ?)
     ON CONFLICT(entity, item_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
  )
    .bind(JSON.stringify(merged), new Date().toISOString())
    .run();

  return json(merged);
}

