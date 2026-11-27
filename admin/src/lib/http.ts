/**
 * HTTP client — lapisan transport ke Worker (admin/worker/).
 *
 * Semua permintaan keluar lewat sini supaya:
 *   - token auth hanya diurus di satu tempat,
 *   - penanganan error/status seragam,
 *   - mudah diganti bila backend berpindah.
 *
 * Kontrak data (bentuk JSON) SENGAJA identik dengan tipe @data/types,
 * jadi adapter di adapters.ts hanya perlu memetakan bolak-balik.
 */

const TOKEN_KEY = 'admin_token';

/** Basis URL API. Default: origin yang sama (saat disajikan Worker). */
export function apiBase(): string {
  const injected = document
    .querySelector('meta[name="api-base"]')
    ?.getAttribute('content');
  return injected && injected.length > 0 ? injected.replace(/\/$/, '') : '';
}

/* ---------- Token ---------- */

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* mode privat: abaikan */
  }
}

export function isLoggedIn(): boolean {
  const t = getToken();
  if (!t) return false;
  // Token = base64("<password>:<timestamp_ms>"). Cek kedaluwarsa 7 hari.
  try {
    const decoded = atob(t);
    const ts = Number(decoded.slice(decoded.lastIndexOf(':') + 1));
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts < 7 * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

/* ---------- Error khas ---------- */

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Error 401 → sesi habis; UI harus kembali ke layar login. */
export function isUnauthorized(err: unknown): boolean {
  return err instanceof ApiError && err.status === 401;
}

/* ---------- Inti permintaan ---------- */

interface RequestOptions {
  method?: string;
  /** Body JSON (otomatis di-stringify). */
  body?: unknown;
  /** Kembalikan Blob (untuk gambar) alih-alih JSON. */
  raw?: boolean;
}

export async function api<T = unknown>(
  path: string,
  opts: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, raw = false } = opts;
  const headers: Record<string, string> = {};

  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(`${apiBase()}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Tidak bisa menghubungi server. Cek koneksi.');
  }

  if (res.status === 401) {
    setToken(null);
    throw new ApiError(401, 'Sesi berakhir. Silakan masuk kembali.');
  }

  if (!res.ok) {
    let msg = `Gagal (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string; detail?: string };
      msg = data.detail || data.error || msg;
    } catch {
      /* respons bukan JSON */
    }
    throw new ApiError(res.status, msg);
  }

  if (raw) return (await res.blob()) as unknown as T;
  if (res.status === 204) return undefined as unknown as T;

  const text = await res.text();
  if (!text) return undefined as unknown as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError(500, 'Respons server bukan JSON yang valid.');
  }
}

/* ---------- Autentikasi ---------- */

export interface LoginResult {
  token: string;
}

export async function login(password: string): Promise<LoginResult> {
  const out = await api<LoginResult>('/login', {
    method: 'POST',
    body: { password },
  });
  setToken(out.token);
  return out;
}

export function logout(): void {
  setToken(null);
}

/** Cek ringan: apakah token masih berlaku menurut server. */
export async function verifySession(): Promise<boolean> {
  if (!isLoggedIn()) return false;
  try {
    await api('/info');
    return true;
  } catch (err) {
    if (isUnauthorized(err)) return false;
    // Gangguan jaringan bukan berarti sesi mati.
    return true;
  }
}
