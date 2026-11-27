# MEKANISME ADMIN DASHBOARD — Frontend & Backend

> Dokumen ini menjelaskan **cara kerja sistem yang sudah dibangun dan teruji**,
> sebagai bahan penyusunan PRD. Ditulis sesuai kode nyata, bukan rencana.

---

## 1. RINGKASAN SATU PARAGRAF

Admin Dashboard adalah halaman web untuk **mengurasi** konten portofolio. Konten aslinya (foto/video/desain) disimpan di **Google Drive**; halaman ini **tidak menyimpan file-nya**, hanya menampilkan (via Worker) dan menyimpan **keputusan kurasi** (rating, urutan, sampul) di database **Cloudflare D1**. Frontend adalah halaman statis (HTML+JS) yang **disajikan oleh Worker yang sama**, sehingga dashboard dan API berbagi **satu alamat** — tidak ada konfigurasi manual.

---

## 2. ARSITEKTUR (GAMBARAN BESAR)

```
   HP / Laptop (Admin)
        │  buka http://<alamat>
        ▼
 ┌──────────────────────────────────────────────┐
 │  CLOUDFLARE WORKER (= satu alamat, satu app)  │
 │                                               │
 │  [1] Menyajikan dashboard (HTML/CSS/JS)       │ ← dari /dashboard/public
 │  [2] API (/config /list /asset /login /curation) │
 └───────────┬───────────────────────┬───────────┘
             │                       │
             ▼                       ▼
   ┌─────────────────┐     ┌──────────────────┐
   │  Google Drive    │     │  Cloudflare D1   │
   │  (file konten)   │     │  (keputusan      │
   │                  │     │   kurasi)        │
   └─────────────────┘     └──────────────────┘
```

**Prinsip kunci:**
- Worker = "petugas" yang menyajikan halaman **dan** melayani permintaan data.
- Drive = gudang file (sumber konten).
- D1 = buku catatan keputusan admin.
- Browser tidak pernah memegang kredensial Google — semua akses Drive lewat Worker.

---

## 3. KOMPONEN

### 3.1 Frontend (di `admin/dashboard/public/`)
| File | Peran |
|---|---|
| `index.html` | Kerangka halaman: layar login + layar dashboard |
| `style.css` | Tampilan mobile-first (tema gelap, target sentuh ≥44px) |
| `app.js` | Seluruh logika: login, ambil data, render kartu, simpan kurasi |

**Teknologi:** HTML + CSS + vanilla JavaScript. **Tanpa build, tanpa framework.**

### 3.2 Backend (Cloudflare Worker, di `admin/worker/`)
| Bagian | Peran |
|---|---|
| `src/index.ts` | Semua logika server: auth Google, rute API, akses D1 |
| `wrangler.toml` | Konfigurasi: binding D1, binding aset, variabel, IP dev |
| `migrations/0001_init.sql` | Skema tabel `curation` |

**Teknologi:** Cloudflare Workers (TypeScript), D1 (SQLite terkelola).

---

## 4. ALUR KERJA FRONTEND

```
1. Buka halaman
   └─ ada token di localStorage?
       ├─ YA  → tampilkan dashboard → muat data (mulai langkah 3)
       └─ TIDAK → tampilkan layar login

2. Login
   └─ kirim password → dapat token → simpan di localStorage → muat data

3. Muat data (paralel)
   ├─ GET /config    → folder root ID
   └─ GET /curation  → semua keputusan kurasi (butuh token)

4. Bangun tab kategori
   └─ GET /list (folder root) → daftar subfolder
       └─ cocokkan NAMA subfolder dengan pola kategori → buat tab

5. Klik tab → GET /list (folder kategori) → daftar file
   └─ render kartu sesuai MODE kategori:
       rating  → 10 bintang
       order   → tombol ↑ ↓
       cover   → tombol "Jadikan Sampul"

6. Aksi admin (klik bintang / ↑↓ / sampul)
   └─ update tampilan lokal dulu (responsif)
   └─ POST /curation → simpan ke D1
```

### 4.1 Pemetaan nama folder → kategori
Dashboard mencocokkan **nama subfolder** (huruf kecil, kecocokan sebagian):

| Pola nama yang dikenali | Kategori | Mode kurasi |
|---|---|---|
| documentary, dokumenter | 🎬 Dokumenter | rating |
| reels, reel | 📱 Reels | rating |
| photography, photo(s), foto, fotografi | 📷 Fotografi | order |
| logos, logo | 🔷 Logo | cover |
| posters, poster | 🖼️ Poster | cover |
| social-media, social, socmed, socialmedia | 📣 Media Sosial | cover |

Subfolder yang tidak cocok → diabaikan (tidak muncul tab).

---

## 5. ALUR KERJA BACKEND

### 5.1 Cara Worker mengakses Google Drive
```
Worker
 └─ punya kredensial "service account" (JSON) sebagai SECRET
     └─ tukar jadi access token:
         buat JWT (header+claim) → tanda tangani private key (RS256)
         → kirim ke oauth2.googleapis.com/token → dapat token
         └─ token di-cache ~1 jam di memori (tidak minta tiap request)
     └─ pakai token untuk baca Drive (scope: drive.readonly)
```
Service account juga harus di-**share** akses ke folder Drive (lihat PANDUAN-1).

### 5.2 Tabel data (D1)
```
Tabel: curation
┌────────────┬──────────┬──────────┬────────┬──────────────┐
│ category   │ file_id  │ kind     │ value  │ updated_at   │
├────────────┼──────────┼──────────┼────────┼──────────────┤
│ photography│ 1AbC...  │ rating   │ 8      │ 2026-...     │
│ photography│ 1XyZ...  │ order    │ 1      │ 2026-...     │
│ logos      │ 1QqW...  │ cover    │ 1      │ 2026-...     │
└────────────┴──────────┴──────────┴────────┴──────────────┘
Kunci unik: (category, file_id, kind) → satu nilai per kombinasi.
kind: 'rating' (1–10) | 'order' (posisi) | 'cover' (1 = sampul)
```

### 5.3 Daftar endpoint API
| Method | Rute | Butuh login | Fungsi |
|---|---|---|---|
| GET | `/` | tidak | Menyajikan file dashboard (index.html) |
| GET | `/style.css`, `/app.js` | tidak | File statis dashboard |
| GET | `/config` | tidak | `{ rootFolderId }` — konfigurasi publik |
| GET | `/info` | tidak | Status Worker + daftar endpoint |
| GET | `/list?folderId=...` | tidak | Daftar file di folder Drive |
| GET | `/asset?fileId=...` | tidak | Alirkan isi file (untuk `<img>`) |
| POST | `/login` | tidak | Body `{password}` → `{token}` |
| GET | `/curation` | **ya** | Semua keputusan kurasi |
| POST | `/curation` | **ya** | Simpan 1 keputusan |

### 5.4 Bentuk data

**`GET /list`** →
```json
{ "files": [
  { "id": "1AbC...", "name": "foto1.jpg", "mimeType": "image/jpeg", "size": "12345", "createdTime": "..." }
]}
```

**`GET /curation`** →
```json
{ "ok": true, "data": {
  "photography": { "1AbC...": { "rating": 8, "order": 1 } },
  "logos": { "1QqW...": { "cover": 1 } }
}}
```

**`POST /curation`** (body) →
```json
{ "category": "photography", "fileId": "1AbC...", "kind": "rating", "value": 8 }
```

### 5.5 Aturan bisnis di backend
- **Cover unik:** saat `kind='cover'` & `value=1` disimpan, Worker **hapus sampul lain** di kategori itu → hanya 1 sampul per kategori.
- **Un-cover:** `cover` dengan `value=0` → baris cover file itu dihapus.
- **Upsert:** menyimpan nilai yang sama → diperbarui, bukan ganda.
- **Validasi:** `kind` harus salah satu dari `rating|order|cover`, `category`/`fileId` wajib ada.

---

## 6. OTENTIKASI & KEAMANAN

### 6.1 Login saat ini
```
1. Admin kirim password (POST /login)
2. Worker bandingkan dengan ADMIN_PASSWORD
3. Cocok → Worker buat token = base64(password + ':' + waktu)
4. Frontend simpan token di localStorage, kirim tiap request:
   Authorization: Bearer <token>
5. Worker cek token: password benar & umur < 7 hari
```

### 6.2 Status keamanan (PENTING untuk PRD)
| Aspek | Status | Catatan |
|---|---|---|
| Kredensial Google | ✅ Aman | Hanya di Worker (secret), tidak ke browser |
| Endpoint `/curation` | ⚠️ Dilindungi token | Token berbasis password polos (bukan hash) |
| Token | ⚠️ Sederhana | Belum ada tanda tangan kripto; cukup untuk 1 admin lokal |
| Password | ⚠️ Di `[vars]` | Untuk produksi → pindah ke `wrangler secret` |
| `detail` error 500 | ⚠️ Terbuka | Hanya pesan; `stack` sudah dihapus |

### 6.3 Yang perlu diperkuat sebelum produksi (usulan PRD)
1. Token bertanda tangan (HMAC) atau sesi Cloudflare Access.
2. Password disimpan sebagai **hash**, bukan polos.
3. Rate-limit percobaan login.
4. Naikkan `ADMIN_PASSWORD` & kunci Google ke secret.
5. Pertimbangkan Cloudflare Access untuk dashboard.

---

## 7. KONFIGURASI (di `wrangler.toml`)

| Bagian | Isi | Fungsi |
|---|---|---|
| `[assets]` | `directory = "../dashboard/public"`, `binding = "ASSETS"` | Worker menyajikan dashboard |
| `[[d1_databases]]` | `binding = "DB"` | Akses database kurasi |
| `[dev]` | `ip = "0.0.0.0"` | Bisa diakses dari HP di Wi-Fi sama |
| `[vars]` | `DRIVE_ROOT_FOLDER_ID`, `ADMIN_PASSWORD` | Konfigurasi non-rahasia (lokal) |
| secret | `GOOGLE_SERVICE_ACCOUNT_JSON` | Kunci Google (rahasia) |

---

## 8. YANG SUDAH TERUJI (bukti)

| Uji | Hasil |
|---|---|
| Worker menyajikan halaman `/` | ✅ 200 + HTML |
| `GET /config` | ✅ `{ rootFolderId }` terisi |
| `POST /login` dengan password benar | ✅ token didapat |
| `GET /curation` | ✅ `ok: true` |
| `POST /curation` lalu baca ulang | ✅ tersimpan: `{"photography":{"TEST123":{"rating":8}}}` |
| Build Worker (`tsc`, dry-run) | ✅ tanpa error |

---

## 9. TITIK EKSTENSI (untuk Tahap Berikut)

Sistem ini dirancang agar mudah ditambah:
- **Kategori baru** → cukup tambah entri di array `CATEGORIES` (frontend) — tanpa ubah backend.
- **Jenis kurasi baru** → tambah nilai baru di kolom `kind` + aturan di Worker.
- **Preview video/PDF** → kembangkan `/asset` (sudah mengalirkan file apa pun).
- **Cache/resize gambar** → tambahkan di sekitar `/asset`.
- **Multi-admin** → ganti login jadi per-user dengan peran & token bertanda tangan.

---

## 10. BATASAN SAAT INI (jujur)

| Batasan | Dampak | Rencana |
|---|---|---|
| D1 masih **lokal** (belum cloud) | Data hilang jika state dibersihkan | Buat D1 cloud sebelum deploy |
| Login sederhana (1 password) | Cocok 1 admin, bukan banyak pengguna | Perkuat sebelum publik |
| Belum ada pagination | Folder >100 file belum tertangani penuh | `pageSize=100` saat ini |
| Belum ada embed video | Video tampil sebagai ikon 🎬 | Kembangkan bila diperlukan |
| Thumbnail ambil file asli | Boros kuota untuk foto besar | Tambah resize/cache |

---

*Dokumen ini menggambarkan sistem apa adanya (as-built). Gunakan sebagai dasar PRD;
bagian §6.3 dan §10 adalah rekomendasi pengembangan ke depan.*



