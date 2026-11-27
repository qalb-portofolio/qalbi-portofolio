/**
 * Data adapter — SATU-SATUNYA pintu antara Admin UI dan sumber konten.
 *
 * Prinsip (diwarisi dari src/data/types.ts §6):
 *   UI tidak boleh menulis/membaca data langsung. Semua lewat adapter ini,
 *   sehingga saat backend nyata (REST/GraphQL/Git-based CMS) masuk, HANYA file
 *   ini yang berubah — komponen view tidak tersentuh.
 *
 * Fase saat ini: pembacaan menjembatani TIPE data dari situs utama
 * (@data/types) tetapi NILAI-nya masih statis (seed di bawah), supaya kerangka
 * admin bisa dikembangkan & dites tanpa server.
 *
 * TODO(backend): ganti isi tiap koleksi dengan fetch() ke API dan map respons
 * ke tipe yang sama. Kontrak fungsi JANGAN diubah agar konsumen tetap valid.
 */

import type {
  Documentary,
  PhotographyItem,
  Reel,
  GraphicDesignData,
  Site,
} from '@data/types';

/** Nilai yang boleh dikirim saat create/update. `id`/`slug` diurus adapter. */
export type Draft<T> = Omit<T, 'id' | 'slug'> & { id?: string; slug?: string };

export interface ListQuery {
  /** Pencarian teks bebas (diterapkan server-side pada fase backend). */
  search?: string;
  /** Nomor halaman berbasis 1. */
  page?: number;
  /** Ukuran halaman. */
  pageSize?: number;
}

export interface ListResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** Kontrak koleksi yang bisa diedit. Implementasi in-memory disediakan. */
export interface CollectionAdapter<T> {
  list(query?: ListQuery): Promise<ListResult<T>>;
  get(id: string): Promise<T | null>;
  create(draft: Draft<T>): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T>;
  remove(id: string): Promise<void>;
}

/* ============================================================
 * IN-MEMORY STORE — default adapter. Tidak persisten (hilang saat reload).
 * Cukup untuk mendesain & menguji UI; ganti dengan adapter HTTP nanti.
 * ============================================================ */

export interface StoreOptions<T> {
  seed: T[];
  idOf: (item: T) => string;
  /** Membuat id baru; default: `c_<counter>`. */
  makeId?: (item: Omit<T, 'id'>) => string;
  /** Membuat slug bila entitas memilikinya; default: slugify(title). */
  makeSlug?: (item: Omit<T, 'id' | 'slug'>) => string;
  /** Jeda buatan (ms) agar loading-state UI terlihat realistis. */
  latency?: number;
}

export function createInMemoryAdapter<T extends { id?: string; slug?: string }>(
  opts: StoreOptions<T>
): CollectionAdapter<T> {
  let rows = structuredClone(opts.seed) as T[];
  let counter = rows.length;
  const wait = () => new Promise((r) => setTimeout(r, opts.latency ?? 120));

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);

  return {
    async list({ search = '', page = 1, pageSize = 20 } = {}) {
      await wait();
      const q = search.trim().toLowerCase();
      const filtered = q
        ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q))
        : rows;
      const start = (page - 1) * pageSize;
      return {
        items: structuredClone(filtered.slice(start, start + pageSize)),
        total: filtered.length,
        page,
        pageSize,
      };
    },

    async get(id) {
      await wait();
      const found = rows.find((r) => opts.idOf(r) === id);
      return found ? (structuredClone(found) as T) : null;
    },

    async create(draft) {
      await wait();
      const id = opts.makeId
        ? opts.makeId(draft as Omit<T, 'id'>)
        : `c_${++counter}`;
      const withId = { ...draft, id } as T;
      if ('slug' in (draft as object) && !(draft as { slug?: string }).slug) {
        (withId as { slug?: string }).slug = opts.makeSlug
          ? opts.makeSlug(draft as Omit<T, 'id' | 'slug'>)
          : slugify((draft as { title?: string }).title ?? id);
      }
      rows = [withId, ...rows];
      return structuredClone(withId);
    },

    async update(id, patch) {
      await wait();
      const i = rows.findIndex((r) => opts.idOf(r) === id);
      if (i === -1) throw new Error(`Not found: ${id}`);
      rows[i] = { ...rows[i], ...patch, id: opts.idOf(rows[i]) } as T;
      return structuredClone(rows[i]);
    },

    async remove(id) {
      await wait();
      rows = rows.filter((r) => opts.idOf(r) !== id);
    },
  };
}

/* ============================================================
 * HTTP ADAPTER — produksi. Memanggil Worker lewat http.ts.
 * Kontrak CollectionAdapter<T> identik, jadi seluruh view tetap utuh.
 * Endpoint: /content/:entity  (GET list, POST create, PATCH/PUT item).
 * ============================================================ */

import { api } from './http';

export interface HttpAdapterOptions {
  /** Nama koleksi di URL, mis. "documentary". */
  entity: string;
}

export function createHttpAdapter<T extends { id?: string; slug?: string }>(
  opts: HttpAdapterOptions
): CollectionAdapter<T> {
  const base = `/content/${opts.entity}`;

  return {
    async list({ search = '', page = 1, pageSize = 20 } = {}) {
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (search) qs.set('search', search);
      const out = await api<Partial<ListResult<T>>>(`${base}?${qs}`);
      const items = (out.items ?? []) as T[];
      return {
        items,
        total: out.total ?? items.length,
        page: out.page ?? page,
        pageSize: out.pageSize ?? pageSize,
      };
    },

    async get(id) {
      return api<T | null>(`${base}/${encodeURIComponent(id)}`);
    },

    async create(draft) {
      return api<T>(base, { method: 'POST', body: draft });
    },

    async update(id, patch) {
      return api<T>(`${base}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: patch,
      });
    },

    async remove(id) {
      await api<void>(`${base}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
}

/** Satu adapter HTTP untuk objek tunggal (Site). */
export function createHttpSettingsAdapter(): SettingsAdapter {
  return {
    get: () => api<Site>('/content/site'),
    save: (patch) => api<Site>('/content/site', { method: 'PATCH', body: patch }),
  };
}


/* ============================================================
 * INSTANCE per entitas konten situs.
 * Semua lewat HTTP ke Worker (lihat createHttpAdapter di atas).
 * Sumber kebenaran bentuk data tetap @data/types.
 * ============================================================ */

export const documentaryAdapter = createHttpAdapter<Documentary>({
  entity: 'documentary',
});

export const photographyAdapter = createHttpAdapter<PhotographyItem>({
  entity: 'photography',
});

export const reelAdapter = createHttpAdapter<Reel>({ entity: 'reels' });

/**
 * Graphic design tidak memakai satu koleksi datar: data terbagi tiga bucket
 * (logos/posters/socialMedia) + metadata. Kerangka ini menyediakan satu
 * adapter "items" untuk item per-kategori.
 * TODO(backend): pecah per-bucket atau sediakan endpoint terstruktur.
 */
export const graphicItemAdapter = createHttpAdapter<
  GraphicDesignData['logos'][number]
>({
  entity: 'graphic-design',
});

/**
 * Site (kontak, nav, footer) bukan koleksi — objek tunggal. Tetap async agar
 * seragam dengan koleksi lain saat backend masuk.
 */
export interface SettingsAdapter {
  get(): Promise<Site>;
  save(patch: Partial<Site>): Promise<Site>;
}

export const settingsAdapter: SettingsAdapter = createHttpSettingsAdapter();

/* ============================================================
 * REGISTRY — dipakai router/UI untuk membangun daftar entitas otomatis.
 * Menambah entitas baru = tambah satu entri di sini; view generik ikut siap.
 * ============================================================ */

export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'url' | 'select' | 'image' | 'array' | 'credits';
  /** Untuk type 'select': daftar pilihan. */
  options?: string[];
  /** Untuk type 'array'/'credits': bentuk tiap baris. */
  itemFields?: { key: string; label: string; type?: 'text' | 'textarea' | 'image' }[];
  /** Petunjuk kecil di bawah field. */
  hint?: string;
}

export interface EntityDef<T = any> {
  key: string;
  label: string;
  /** Path URL admin, mis. /documentary. */
  route: string;
  adapter: CollectionAdapter<T>;
  /** Kolom yang ditampilkan pada tabel daftar. */
  columns: { key: string; label: string }[];
  /** Field yang muncul di form editor (urutan render). */
  fields: FieldDef[];
  /** Key gambar utama untuk pratinjau di tabel (opsional). */
  thumbKey?: string;
}

export const entities: EntityDef[] = [
  {
    key: 'documentary',
    label: 'Documentary',
    route: '/documentary',
    adapter: documentaryAdapter as CollectionAdapter<any>,
    columns: [
      { key: 'title', label: 'Judul' },
      { key: 'slug', label: 'Slug' },
      { key: 'location', label: 'Lokasi' },
    ],
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'slug', label: 'Slug', type: 'text', hint: 'Dipakai di URL halaman.' },
      { key: 'location', label: 'Lokasi', type: 'text' },
      { key: 'year', label: 'Tahun', type: 'text' },
      { key: 'description', label: 'Deskripsi', type: 'textarea' },
      {
        key: 'hero',
        label: 'Hero (poster & video)',
        type: 'array',
        itemFields: [
          { key: 'poster', label: 'Poster', type: 'image' },
          { key: 'video', label: 'URL video' },
        ],
        hint: 'Poster tampil sebelum video diputar.',
      },
      {
        key: 'roles',
        label: 'Peran',
        type: 'text',
        hint: 'Pisahkan dengan koma, mis. "Director, Editor".',
      },
      {
        key: 'credits',
        label: 'Kredit (3 baris sesuai layout)',
        type: 'credits',
        itemFields: [
          { key: 'role', label: 'Peran' },
          { key: 'name', label: 'Nama' },
        ],
        hint: 'Jumlah baris tetap mengikuti layout depan; ubah isinya saja.',
      },
      {
        key: 'gallery',
        label: 'Galeri',
        type: 'array',
        itemFields: [
          { key: 'src', label: 'Gambar', type: 'image' },
          { key: 'alt', label: 'Teks alternatif' },
        ],
        hint: 'Jumlah bebas — layout galeri menyesuaikan otomatis.',
      },
    ],
    thumbKey: 'hero.poster',
  },
  {
    key: 'photography',
    label: 'Photography',
    route: '/photography',
    adapter: photographyAdapter as CollectionAdapter<any>,
    columns: [
      { key: 'title', label: 'Judul' },
      { key: 'year', label: 'Tahun' },
      { key: 'location', label: 'Lokasi' },
    ],
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'slug', label: 'Slug', type: 'text', hint: 'Dipakai di URL halaman.' },
      { key: 'year', label: 'Tahun', type: 'text' },
      { key: 'location', label: 'Lokasi', type: 'text' },
      { key: 'image', label: 'Sampul', type: 'image' },
      { key: 'caption', label: 'Caption', type: 'textarea' },
      { key: 'description', label: 'Deskripsi', type: 'textarea' },
      {
        key: 'gallery',
        label: 'Galeri',
        type: 'array',
        itemFields: [
          { key: 'src', label: 'Gambar', type: 'image' },
          { key: 'alt', label: 'Teks alternatif' },
        ],
        hint: 'Jumlah bebas — layout galeri menyesuaikan otomatis.',
      },
    ],
    thumbKey: 'image',
  },
  {
    key: 'reels',
    label: 'Reels',
    route: '/reels',
    adapter: reelAdapter as CollectionAdapter<any>,
    columns: [
      { key: 'title', label: 'Judul' },
      { key: 'year', label: 'Tahun' },
      { key: 'slug', label: 'Slug' },
    ],
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'slug', label: 'Slug', type: 'text' },
      { key: 'year', label: 'Tahun', type: 'text' },
      { key: 'thumbnail', label: 'Thumbnail (URL)', type: 'url' },
      { key: 'caption', label: 'Caption', type: 'textarea' },
      { key: 'description', label: 'Deskripsi', type: 'textarea' },
    ],
  },
  {
    key: 'graphic-design',
    label: 'Graphic Design',
    route: '/graphic-design',
    adapter: graphicItemAdapter as CollectionAdapter<any>,
    columns: [
      { key: 'title', label: 'Judul' },
      { key: 'year', label: 'Tahun' },
      { key: 'role', label: 'Peran' },
    ],
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'year', label: 'Tahun', type: 'text' },
      { key: 'role', label: 'Peran', type: 'text' },
      { key: 'image', label: 'Gambar (URL)', type: 'url' },
      { key: 'description', label: 'Deskripsi', type: 'textarea' },
    ],
  },
];

export { settingsAdapter as siteSettings };
