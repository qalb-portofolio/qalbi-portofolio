/**
 * Tahap 0 — BUKTI KONSEP (Proof of Concept)
 *
 * Tujuan: membuktikan SATU file dari folder Google Drive bisa tampil di
 * website lewat Cloudflare Worker.
 *
 * Cara kerja:
 *   - Worker diberi kredensial service account (via secret).
 *   - Worker memakai kredensial itu untuk minta access token ke Google.
 *   - Worker membaca isi folder Drive (folder ID) via Drive API.
 *   - Worker bisa mengalirkan file gambar ke browser lewat /asset?fileId=...
 *
 * Yang BELUM dilakukan di Tahap 0 (sengaja):
 *   - Cache / resize gambar
 *   - Otentikasi dashboard
 *   - Tulis/baca D1 (urutan, nilai, sampul)
 *   - Embed video
 *
 * Kalau Tahap 0 berhasil (gambar muncul), rencana dilanjutkan ke Tahap 1.
 * Kalau gagal, RENCANA.md ditinjau ulang sebelum lanjut.
 */

import * as content from './content';

interface Env {
  /**
   * Isi kredensial service account (JSON), disimpan sebagai SECRET.
   * Cara set: `wrangler secret put GOOGLE_SERVICE_ACCOUNT_JSON`
   * JANGAN pernah commit nilai aslinya ke git.
   */
  GOOGLE_SERVICE_ACCOUNT_JSON: string;
  /**
   * ID folder `Portfolio Admin` di Google Drive.
   * Ambil dari URL: drive.google.com/drive/folders/<INI>
   * Bisa diisi lewat wrangler.toml [vars].
   */
  DRIVE_ROOT_FOLDER_ID: string;
  /**
   * Password untuk login dashboard. Isi di wrangler.toml [vars] (lokal)
   * atau sebagai secret di produksi.
   */
  ADMIN_PASSWORD: string;
  /**
   * Binding D1 untuk menyimpan kurasi. Didefinisikan di wrangler.toml.
   */
  DB: D1Database;
  /**
   * Binding untuk menyajikan file statis dashboard (index.html, css, js).
   * Didefinisikan di wrangler.toml [assets]. Opsional saat dev lama.
   */
  ASSETS?: { fetch: (req: Request) => Promise<Response> };
}

/**
 * Cache access token di memori isolate agar tidak minta token tiap request.
 * Token Google berlaku ~1 jam.
 */
let cachedToken: { token: string; expiresAt: number } | null = null;

/* ------------------------------------------------------------------ */
/* Google auth (JWT -> access token) — tanpa library eksternal        */
/* ------------------------------------------------------------------ */

function base64url(input: Uint8Array | string): string {
  const bytes =
    typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Import PEM private key (dari service account) jadi CryptoKey. */
async function importPrivateKey(pem: string): Promise<CryptoKey> {
  const pemContents = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, '')
    .replace(/-----END PRIVATE KEY-----/, '')
    .replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pemContents), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey(
    'pkcs8',
    der,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
}

/**
 * Tukar kredensial service account jadi access token Google.
 * Alur OAuth2 "JWT bearer" — standar untuk service account.
 */
/**
 * Ambil kredensial service account.
 *
 * Dua cara (untuk Tahap 0 / Jalur A):
 *   1. Dari file lokal `kunci-service-account.json` (paling mudah untuk uji).
 *   2. Dari secret `GOOGLE_SERVICE_ACCOUNT_JSON` (untuk produksi nanti).
 *
 * Cara 1 dijalankan lewat "import" file mentah — ditangani getAccessToken.
 */
async function getAccessToken(env: Env): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 30_000) {
    return cachedToken.token;
  }

  const creds = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON) as {
    client_email: string;
    private_key: string;
  };
  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;
  const header = { alg: 'RS256', typ: 'JWT' };
  const claim = {
    iss: creds.client_email,
    scope: 'https://www.googleapis.com/auth/drive.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp,
    iat,
  };

  const unsigned = `${base64url(JSON.stringify(header))}.${base64url(
    JSON.stringify(claim),
  )}`;
  const key = await importPrivateKey(creds.private_key);
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(unsigned),
  );
  const jwt = `${unsigned}.${base64url(new Uint8Array(sig))}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });
  if (!res.ok) {
    throw new Error(`Gagal ambil token Google: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: now + data.expires_in * 1000,
  };
  return data.access_token;
}


/* ------------------------------------------------------------------ */
/* Google Drive helpers                                               */
/* ------------------------------------------------------------------ */

/** Daftar file di dalam sebuah folder Drive. */
async function listFolder(env: Env, folderId: string) {
  const token = await getAccessToken(env);
  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent('files(id,name,mimeType,size,createdTime)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=100&orderBy=createdTime`;
  const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error(`Gagal baca folder: ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as {
    files: { id: string; name: string; mimeType: string; size?: string }[];
  };
}

/**
 * Ambil isi file Drive, kembalikan sebagai Response yang bisa dikirim
 * ke browser (untuk <img src="...">).
 */
async function streamFile(env: Env, fileId: string): Promise<Response> {
  const token = await getAccessToken(env);
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    { headers: { authorization: `Bearer ${token}` } },
  );
  if (!res.ok) {
    return new Response(`Gagal ambil file: ${res.status}`, { status: res.status });
  }
  const headers = new Headers();
  headers.set(
    'content-type',
    res.headers.get('content-type') || 'application/octet-stream',
  );
  // Cache di browser 1 jam — cukup untuk uji. Produksi: pakai Cache API.
  headers.set('cache-control', 'public, max-age=3600');
  return new Response(res.body, { status: 200, headers });
}

/* ------------------------------------------------------------------ */
/* Kurasi (D1) + Login sederhana                                      */
/* ------------------------------------------------------------------ */

const VALID_KINDS = new Set(['rating', 'order', 'cover']);

/** Buat token login sederhana: base64(password + ':' + timestamp). */
async function makeToken(password: string, ts: number): Promise<string> {
  const raw = `${password}:${ts}`;
  const data = new TextEncoder().encode(raw);
  let bin = '';
  for (const b of data) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Cek apakah token masih valid (umur < 7 hari). */
async function isAuthed(request: Request, env: Env): Promise<boolean> {
  const auth = request.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '');
  if (!token) return false;
  try {
    const decoded = atob(token);
    const [pass, tsStr] = decoded.split(':');
    const ts = Number(tsStr);
    if (pass !== env.ADMIN_PASSWORD) return false;
    // token berlaku 7 hari
    if (Date.now() - ts > 7 * 24 * 3600 * 1000) return false;
    return true;
  } catch {
    return false;
  }
}

/** Ambil semua data kurasi, dikelompokkan per kategori. */
async function getCuration(env: Env) {
  const { results } = await env.DB.prepare(
    'SELECT category, file_id, kind, value FROM curation',
  ).all();
  const out: Record<string, Record<string, Record<string, number>>> = {};
  for (const r of results as any[]) {
    out[r.category] = out[r.category] || {};
    out[r.category][r.file_id] = out[r.category][r.file_id] || {};
    out[r.category][r.file_id][r.kind] = r.value;
  }
  return out;
}

/** Simpan satu keputusan kurasi (insert atau update). */
async function setCuration(
  env: Env,
  category: string,
  fileId: string,
  kind: string,
  value: number,
) {
  await env.DB.prepare(
    `INSERT INTO curation (category, file_id, kind, value, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(category, file_id, kind) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at`,
  )
    .bind(category, fileId, kind, value, new Date().toISOString())
    .run();
}

/** Pastikan hanya satu cover per kategori: hapus cover lain. */
async function clearOtherCovers(env: Env, category: string, keepFileId: string) {
  await env.DB.prepare(
    `DELETE FROM curation WHERE category=? AND kind='cover' AND file_id != ?`,
  )
    .bind(category, keepFileId)
    .run();
}

/* ------------------------------------------------------------------ */
/* Router sederhana                                                   */
/* ------------------------------------------------------------------ */

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS });
    }

    try {
      // GET /config → info yang dibutuhkan dashboard (tanpa rahasia)
      if (url.pathname === '/config') {
        return json({ rootFolderId: env.DRIVE_ROOT_FOLDER_ID });
      }

      // GET /info → status worker
      if (url.pathname === '/info') {
        return json({
          ok: true,
          stage: 'tahap-1',
          endpoint: {
            '/config': 'konfigurasi publik untuk dashboard',
            '/list?folderId=...': 'daftar file dalam folder Drive',
            '/asset?fileId=...': 'alirkan file (untuk <img>)',
            '/content/:entity': 'CRUD konten situs (perlu login)',
            '/content/site': 'pengaturan situs (perlu login)',
          },
        });
      }

      // GET /list?folderId=...  (folderId opsional → pakai DRIVE_ROOT_FOLDER_ID)
      if (url.pathname === '/list') {
        const folderId = url.searchParams.get('folderId') || env.DRIVE_ROOT_FOLDER_ID;
        if (!folderId) return json({ error: 'folderId kosong' }, 400);
        const data = await listFolder(env, folderId);
        return json(data);
      }

      // GET /asset?fileId=...
      if (url.pathname === '/asset') {
        const fileId = url.searchParams.get('fileId');
        if (!fileId) return json({ error: 'fileId kosong' }, 400);
        return streamFile(env, fileId);
      }

      // POST /login → { password } → { token }
      if (url.pathname === '/login' && request.method === 'POST') {
        const body = (await request.json().catch(() => ({}))) as { password?: string };
        if (body.password !== env.ADMIN_PASSWORD) {
          return json({ error: 'Password salah' }, 401);
        }
        const token = await makeToken(env.ADMIN_PASSWORD, Date.now());
        return json({ ok: true, token });
      }

      // GET /curation → semua data kurasi (perlu login)
      if (url.pathname === '/curation' && request.method === 'GET') {
        if (!(await isAuthed(request, env))) return json({ error: 'Belum login' }, 401);
        return json({ ok: true, data: await getCuration(env) });
      }

      // POST /curation → simpan satu keputusan (perlu login)
      if (url.pathname === '/curation' && request.method === 'POST') {
        if (!(await isAuthed(request, env))) return json({ error: 'Belum login' }, 401);
        const body = (await request.json().catch(() => ({}))) as {
          category?: string; fileId?: string; kind?: string; value?: number;
        };
        if (!body.category || !body.fileId || !body.kind || !VALID_KINDS.has(body.kind)) {
          return json({ error: 'Data kurasi tidak lengkap/valid' }, 400);
        }
        const value = Number(body.value || 0);
        // Aturan bisnis: cover hanya satu per kategori
        if (body.kind === 'cover' && value === 1) {
          await clearOtherCovers(env, body.category, body.fileId);
        }
        if (body.kind === 'cover' && value === 0) {
          // un-cover: hapus baris cover file ini
          await env.DB.prepare(
            `DELETE FROM curation WHERE category=? AND file_id=? AND kind='cover'`,
          ).bind(body.category, body.fileId).run();
        } else {
          await setCuration(env, body.category, body.fileId, body.kind, value);
        }
        return json({ ok: true });
      }

      // ===== Konten CMS (/content/*) — semua perlu login =====
      if (url.pathname.startsWith('/content/')) {
        if (!(await isAuthed(request, env))) return json({ error: 'Belum login' }, 401);

        const rest = url.pathname.slice('/content/'.length);
        const [entity, itemId] = rest.split('/');
        const method = request.method;

        // Objek tunggal Site
        if (entity === 'site') {
          if (method === 'GET') return await content.getSite(env);
          if (method === 'PATCH' || method === 'PUT') {
            const body = (await request.json().catch(() => ({}))) as content.Json;
            return await content.patchSite(env, body);
          }
          return json({ error: 'Metode tidak didukung' }, 405);
        }

        // Koleksi
        if (!itemId) {
          if (method === 'GET') return await content.listEntity(env, entity, url);
          if (method === 'POST') {
            const body = (await request.json().catch(() => ({}))) as content.Json;
            return await content.createItem(env, entity, body);
          }
          return json({ error: 'Metode tidak didukung' }, 405);
        }

        // Satu item
        if (method === 'GET') return await content.getItem(env, entity, itemId);
        if (method === 'PATCH' || method === 'PUT') {
          const body = (await request.json().catch(() => ({}))) as content.Json;
          return await content.updateItem(env, entity, itemId, body);
        }
        if (method === 'DELETE') return await content.deleteItem(env, entity, itemId);
        return json({ error: 'Metode tidak didukung' }, 405);
      }

      // Selain itu → file statis panel (disajikan oleh ASSETS binding).
      // Folder aset dikonfigurasi di wrangler.toml [assets] → worker/www.
      if (env.ASSETS) {
        const assetUrl = new URL(request.url);
        const res = await env.ASSETS.fetch(new Request(assetUrl, request));
        if (res.status !== 404) return res;
        // Fallback SPA: path tanpa ekstensi (mis. /#/documentary) → index.html.
        if (!/\.[a-z0-9]+$/i.test(assetUrl.pathname)) {
          const idx = await env.ASSETS.fetch(
            new Request(new URL('/index.html', assetUrl), request)
          );
          if (idx.status !== 404) return idx;
        }
      }

      return json({ error: 'rute tidak dikenal', path: url.pathname }, 404);
    } catch (err) {
      // Log detail ke console Worker (terlihat di terminal/wrangler),
      // tapi JANGAN kirim stack/detail ke klien (keamanan).
      console.error('Worker error:', err);
      return json(
        {
          error: 'TERJADI KESALAHAN',
          detail: err instanceof Error ? err.message : String(err),
        },
        500,
      );
    }
  },
};