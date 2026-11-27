# Admin Panel — Portfolio Qalbi Qadrianto

Kerangka (scaffold) **frontend admin panel** untuk mengelola konten situs
portfolio. Berdiri sendiri di folder `admin/`, namun **memakai tipe data yang
sama** dengan situs utama (`../src/data/types.ts`) sehingga bentuk datanya
dijamin konsisten.

> Status: **scaffold / desain**. Belum ada backend dan belum ada persistensi.
> Semua perubahan data bersifat *in-memory* dan hilang saat halaman di-reload.
> Tujuannya: menyediakan kerangka UI + kontrak data yang siap disambungkan ke
> backend nyata tanpa membongkar tampilan.

---

## 1. Cara menjalankan

```bash
cd admin
npm install        # sekali saja
npm run dev        # buka http://localhost:5173
```

Perintah lain:

| Perintah            | Fungsi                                          |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Server pengembangan (Vite, hot reload)          |
| `npm run check`     | Type-check saja (`tsc --noEmit`)                |
| `npm run build`     | Type-check + build produksi ke `admin/dist/`    |
| `npm run preview`   | Menyajikan hasil build untuk dicek              |

Tidak mengganggu situs utama: `admin/` punya `package.json` sendiri dan
**tidak** ikut pada `npm run build` di root.

---

## 2. Mengapa project terpisah?

Situs utama (Astro) menghasilkan **HTML statis** yang di-deploy ke GitHub Pages.
Admin panel adalah **aplikasi interaktif** dengan state, form, dan (nantinya)
autentikasi — karakter yang berbeda. Memisahkannya berarti:

- Bundle publik tetap ringan; kode admin tidak pernah dikirim ke pengunjung.
- Build publik tidak bisa gagal karena masalah di admin (dan sebaliknya).
- Admin bisa di-deploy ke host lain / dijalankan lokal dengan mudah.

Yang **tetap disatukan** justru yang paling penting: **kontrak tipe data**
(lihat bagian 3).


---

## 3. Arsitektur

Prinsip inti diwarisi persis dari `src/data/types.ts` §6:

> **UI tidak boleh menulis/membaca data secara langsung. Semua lewat data
> adapter**, supaya admin bisa diedit tanpa mengubah layout — dan sebaliknya.

### 3.1 Lapisan (layers)

```
admin/
├─ index.html              # shell HTML; memuat main.ts + admin.css
├─ src/
│  ├─ main.ts              # ENTRY: rakit shell + router + daftar route
│  ├─ lib/
│  │  ├─ adapters.ts       # ── PINTU DATA (satu-satunya) ──
│  │  ├─ router.ts         # hash-router minimal
│  │  ├─ shell.ts          # sidebar + area konten
│  │  └─ dom.ts            # helper DOM (anti-XSS)
│  ├─ views/
│  │  ├─ dashboard.ts      # ringkasan jumlah item
│  │  ├─ list.ts           # daftar generik (tabel + cari + hapus)
│  │  ├─ editor.ts         # form generik (buat/ubah)
│  │  └─ settings.ts       # editor objek tunggal (kontak situs)
│  └─ styles/
│     └─ admin.css         # token + komponen (tanpa framework)
└─ package.json / tsconfig.json
```

Aliran data **satu arah**: `view → adapter → (nanti) backend`.
View tidak pernah tahu dari mana data berasal; adapter tidak pernah tahu
bagaimana data ditampilkan. Keduanya hanya bertemu di tipe data bersama.

### 3.2 Data adapter — satu pintu

`src/lib/adapters.ts` adalah **satu-satunya** jembatan ke sumber konten. Ia:

1. Meng-import **tipe** dari situs utama (`@data/types`) → bentuk data identik.
2. Mengekspor kontrak seragam untuk setiap koleksi:

```ts
interface CollectionAdapter<T> {
  list(query):  Promise<{ items: T[]; total: number; page; pageSize }>;
  get(id):      Promise<T | null>;
  create(draft):Promise<T>;
  update(id, patch): Promise<T>;
  remove(id):   Promise<void>;
}
```

3. Menyediakan **implementasi in-memory** (`createInMemoryAdapter`) sebagai
   default, sehingga seluruh UI sudah bisa berjalan sekarang tanpa server.

**Saat backend siap**, yang berubah HANYA isi adapter: ganti tubuh fungsi
in-memory dengan `fetch()` ke API, lalu map respons ke tipe yang sama. Nama,

### 3.3 Registry entitas — satu sumber kebenaran untuk UI

Agar menambah entitas **tidak** berarti menambah view baru, entitas
dideklarasikan sebagai data di `entities[]` (dalam `adapters.ts`):

```ts
{
  key: 'documentary', label: 'Documentary', route: '/documentary',
  adapter: documentaryAdapter,
  columns: [{ key:'title', label:'Judul' }, …],   // kolom tabel
  fields:  [{ key:'title', label:'Judul', type:'text' }, …], // form
}
```

Dari satu deklarasi ini, semua ini terbentuk **otomatis**:

- Menu pada sidebar (`shell.ts` memetakan `entities`).
- Route daftar & editor (`main.ts` melakukan loop atas `entities`).
- Tabel daftar (`list.ts` memakai `columns`).
- Form editor (`editor.ts` memakai `fields`).
- Kartu dashboard (`dashboard.ts` melakukan loop atas `entities`).

**Menambah entitas baru = menambah satu entri `entities[]`.** Tidak ada view
yang perlu dibuat atau disentuh. Inilah payoff dari pendekatan generik.

### 3.4 Router

Router berbasis **hash** (`#/documentary/d1`) — dipilih karena admin murni
statis dan harus bisa disajikan dari host statis/file lokal **tanpa** aturan
rewrite server, serta tidak bentrok dengan routing situs utama.

| Pola route          | View                        |
| ------------------- | --------------------------- |
| `#/`                | Dashboard                   |
| `#/settings`        | Settings (kontak situs)     |
| `#/<entity>`        | Daftar entitas (generik)    |
| `#/<entity>/new`    | Editor: buat baru (generik) |
| `#/<entity>/<id>`   | Editor: ubah (generik)      |

### 3.5 Keamanan & kualitas

- **Anti-XSS:** semua teks konten lewat `textContent`, bukan `innerHTML`.
  `innerHTML` hanya dipakai untuk markup statis yang ditulis developer
  (mis. tombol 404) — tanpa interpolasi data pengguna.
- **Type-check ketat:** `tsconfig.json` memakai `strict` + `verbatimModuleSyntax`.
  `npm run check` harus bersih sebelum build.
- **`noindex, nofollow`** pada `index.html` — admin tidak boleh terindeks mesin
  pencari saat nanti di-hosting.

---

## 4. Pemetaan ke data situs utama

Tipe diambil langsung dari `../src/data/types.ts`, jadi admin dan situs selalu
sepakat soal bentuk data:

| Entitas admin    | Tipe sumber              | Modul situs              |
| ---------------- | ------------------------ | ------------------------ |
| Documentary      | `Documentary`            | `data/documentaries.ts`  |
| Photography      | `PhotographyItem`        | `data/photography.ts`    |
| Reels            | `Reel`                   | `data/reels.ts`          |
| Graphic Design   | `GraphicDesignData[*]`   | `data/graphicDesign.ts`  |
| Settings (site)  | `Site`                   | `data/site.ts`           |

Catatan khusus **Graphic Design**: data situs tidak berupa satu koleksi datar,
melainkan tiga bucket (`logos` / `posters` / `socialMedia`) plus metadata
(`sections`, `categoryCards`). Scaffold ini menyediakan satu adapter `items`
untuk item per-kategori; pemecahan per-bucket ditandai `TODO(backend)`.

---

## 5. Jalan menuju backend

Adapter dirancang supaya migrasi bertahap mungkin. Urutan yang disarankan:

1. **Pilih backend** — REST/GraphQL API, atau CMS berbasis Git (mis. Decap/
   Sveltia) yang meng-commit JSON ke repo. Catat: situs utama mengonsumsi file
   TypeScript, jadi backend perlu menghasilkan JSON dengan bentuk sama.
2. **Tulis adapter HTTP** yang mengimplementasikan `CollectionAdapter<T>`
   dengan `fetch()`. Bentuk respons dipetakan ke tipe `@data/types`.
3. **Tukar instance** di `entities[]` dari `createInMemoryAdapter(...)` ke
   adapter HTTP. View tidak berubah sama sekali.
4. **Autentikasi** — tambahkan gerbang login sebelum shell dirender
   (`main.ts`) dan sertakan token pada pemanggilan adapter.
5. **Sinkronisasi ke situs** — cara paling aman: backend menulis JSON yang
   lalu dibaca situs utama (Astro) sebagai sumber data, sehingga konten yang
   diedit di admin benar-benar tampil di situs.

---

## 6. Yang sengaja BELUM ada (batasan scaffold)

Dituliskan eksplisit agar tidak menimbulkan harapan keliru:

- **Tanpa autentikasi.** Siapa pun yang membuka halaman bisa mengakses UI.
  Jangan di-deploy publik apa adanya.
- **Tanpa persistensi.** Data in-memory; reload = kembali ke seed.
- **Upload media belum ada.** Field gambar berupa input URL teks.
- **Field kompleks belum ada.** Tipe field baru: `text`, `url`, `textarea`.
  Array (mis. `gallery`, `credits`, `roles`) belum punya editor khusus;
  ditandai sebagai pekerjaan lanjutan saat backend tiba.

---

## 7. Ringkasan berkas

| Berkas                    | Peran                                                    |
| ------------------------- | -------------------------------------------------------- |
| `src/lib/adapters.ts`     | Pintu data; kontrak, store in-memory, registry entitas   |
| `src/lib/router.ts`       | Hash-router minimal                                      |
| `src/lib/shell.ts`        | Sidebar (dibangun dari registry) + area konten           |
| `src/lib/dom.ts`          | Helper element/link/panel/toast (anti-XSS)               |
| `src/views/dashboard.ts`  | Kartu ringkasan per entitas                              |
| `src/views/list.ts`       | Tabel daftar generik (cari, hapus, tautan edit)          |
| `src/views/editor.ts`     | Form buat/ubah generik dari `fields`                     |
| `src/views/settings.ts`   | Editor objek `Site` tunggal                              |
| `src/styles/admin.css`    | Token desain + komponen (tanpa framework)                |
| `src/main.ts`             | Entry: shell + router + registrasi route                 |


argumen, dan nilai balik fungsi tidak berubah → **seluruh view tetap utuh.**
