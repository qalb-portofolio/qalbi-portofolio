# PRD — ADMIN DASHBOARD PORTOFOLIO

| Item | Keterangan |
|---|---|
| **Nama Produk** | Admin Dashboard Portofolio |
| **Versi** | 1.0 |
| **Status** | Sudah dibangun & teruji (as-built) |
| **Pemilik** | Pemilik portofolio (admin tunggal) |
| **Platform** | Web (mobile-first), disajikan Cloudflare Worker |

---

## 1. LATAR BELAKANG

Portofolio memuat karya dalam berbagai bentuk (fotografi, dokumenter, reels, desain logo, poster, konten media sosial). Karya aslinya disimpan di **Google Drive** agar mudah dikelola, tetapi Drive **tidak bisa** menampilkan rating, urutan, atau memilih sampul untuk keperluan tampilan portofolio.

Sebelumnya tidak ada cara terpusat untuk **mengurasi** karya: menentukan mana yang terbaik (rating), urutan tampil, dan gambar sampul. Dibutuhkan satu halaman khusus yang bisa dipakai dari HP, terhubung ke Drive, dan menyimpan keputusan kurasi.

## 2. TUJUAN

| # | Tujuan | Ukuran keberhasilan |
|---|---|---|
| G1 | Mengurasi karya tanpa menyentuh Drive | Admin bisa rating/urutkan/sampul dari 1 halaman |
| G2 | Bisa dipakai dari HP | Tata letak mobile-first, target sentuh ≥44px |
| G3 | Satu alamat, tanpa konfigurasi | Dashboard & API satu domain Worker |
| G4 | Keputusan tersimpan permanen | Data di D1, tahan refresh/restart |
| G5 | Kredensial Google aman | Tidak pernah sampai ke browser |

## 3. RUANG LINGKUP

### 3.1 Termasuk
- Login admin (password tunggal).
- Tab kategori otomatis dari subfolder Drive.
- Kurasi: **rating (1–10)**, **urutan manual**, **sampul tunggal**.
- Thumbnail gambar, penyimpanan ke D1.

### 3.2 Tidak Termasuk (versi ini)
- Multi-admin / manajemen pengguna & peran.
- Unggah/hapus file ke Drive.
- Resize/cache gambar, pemutaran video, pagination lanjutan.
- Penyuntingan teks/konten portofolio utama.

---

## 4. PENGGUNA & USER STORY

**Persona:** Admin tunggal (pemilik portofolio), mengakses dari HP.

| ID | User Story | Prioritas |
|---|---|---|
| US-1 | Sebagai admin, saya ingin login dengan password agar hanya saya yang bisa mengurasi. | Wajib |
| US-2 | Sebagai admin, saya ingin melihat kategori otomatis dari folder Drive agar tidak mengatur manual. | Wajib |
| US-3 | Sebagai admin, saya ingin memberi **rating 1–10** pada karya dokumenter & reels. | Wajib |
| US-4 | Sebagai admin, saya ingin mengatur **urutan** karya fotografi. | Wajib |
| US-5 | Sebagai admin, saya ingin memilih **satu sampul** per kategori grafis. | Wajib |
| US-6 | Sebagai admin, saya ingin keputusan tersimpan otomatis agar tidak hilang. | Wajib |
| US-7 | Sebagai admin, saya ingin dashboard terbuka tanpa konfigurasi rumit. | Sebaiknya |

---

## 5. ARSITEKTUR

```
   HP / Laptop (Admin)
        │  buka http://<alamat>
        ▼
 ┌──────────────────────────────────────────────┐
 │  CLOUDFLARE WORKER (= satu alamat, satu app)  │
 │  [1] Menyajikan dashboard (HTML/CSS/JS)       │
 │  [2] API (/config /list /asset /login /curation) │
 └───────────┬───────────────────────┬───────────┘
             ▼                       ▼
   ┌─────────────────┐     ┌──────────────────┐
   │  Google Drive    │     │  Cloudflare D1   │
   │  (file konten)   │     │  (keputusan      │
   │                  │     │   kurasi)        │
   └─────────────────┘     └──────────────────┘
```

**Prinsip:** Worker menyajikan halaman **dan** melayani API. Drive = gudang file. D1 = catatan keputusan. Browser tidak pernah memegang kredensial Google.

### 5.1 Keputusan Teknologi (ADR ringkas)

| Aspek | Dipilih | Alasan | Ditolak |
|---|---|---|---|
| Frontend | HTML + vanilla JS | Tanpa build, cepat, mudah dirawat | Vite + TypeScript (terlalu berat untuk 1 halaman) |
| Penyajian | Worker `[assets]` | Dashboard & API satu alamat | Hosting statis terpisah (perlu konfigurasi CORS/URL) |
| Penyimpanan kurasi | Cloudflare D1 | Terintegrasi, tanpa server lain | File JSON di Drive (rawan bentrok) |
| Bahasa backend | TypeScript | Aman tipe, sesuai ekosistem Workers | JavaScript polos |

---

## 6. ALUR PENGGUNA

```
1. Buka halaman
   └─ ada token? ─ YA  → dashboard (langkah 3)
                  └ TIDAK → layar login
2. Login → dapat token → simpan → muat data
3. Muat data: GET /config + GET /curation
4. Bangun tab: GET /list (root) → cocokkan nama subfolder → tab
5. Klik tab → GET /list (kategori) → render kartu per mode:
      rating → 10 bintang | order → tombol ↑↓ | cover → tombol "Jadikan Sampul"
6. Aksi → update tampilan dulu → POST /curation → tersimpan di D1
```

### 6.1 Pemetaan folder → kategori

| Pola nama subfolder | Kategori | Mode |
|---|---|---|
| documentary, dokumenter | 🎬 Dokumenter | rating |
| reels, reel | 📱 Reels | rating |
| photography, photo(s), foto, fotografi | 📷 Fotografi | order |
| logos, logo | 🔷 Logo | cover |
| posters, poster | 🖼️ Poster | cover |
| social-media, social, socmed, socialmedia | 📣 Media Sosial | cover |

Subfolder tak dikenal → diabaikan.

---

## 7. SPESIFIKASI API

| Method | Rute | Login | Fungsi |
|---|---|---|---|
| GET | `/` | tidak | Halaman dashboard (index.html) |
| GET | `/style.css`, `/app.js` | tidak | Aset statis dashboard |
| GET | `/config` | tidak | `{ rootFolderId }` |
| GET | `/info` | tidak | Status Worker + daftar endpoint |
| GET | `/list?folderId=` | tidak | Daftar file folder Drive |
| GET | `/asset?fileId=` | tidak | Alirkan isi file (untuk `<img>`) |
| POST | `/login` | tidak | `{password}` → `{token}` |
| GET | `/curation` | **ya** | Semua keputusan kurasi |
| POST | `/curation` | **ya** | Simpan 1 keputusan |

**Format data:**

```json
// GET /list
{ "files": [ { "id": "...", "name": "foto1.jpg", "mimeType": "image/jpeg",
               "size": "12345", "createdTime": "..." } ] }

// GET /curation
{ "ok": true, "data": {
    "photography": { "1AbC...": { "rating": 8, "order": 1 } },
    "logos": { "1QqW...": { "cover": 1 } } } }

// POST /curation (body)
{ "category": "photography", "fileId": "1AbC...", "kind": "rating", "value": 8 }
```

### 7.1 Aturan bisnis
1. **Sampul unik** — menyimpan `cover=1` menghapus sampul lain di kategori itu.
2. **Un-cover** — `cover=0` menghapus baris cover file tersebut.
3. **Upsert** — nilai sama diperbarui, bukan ganda.
4. **Validasi** — `kind` ∈ {rating, order, cover}; `category` & `fileId` wajib.

---

## 8. MODEL DATA (D1)

```
Tabel: curation
┌────────────┬──────────┬──────────┬────────┬──────────────┐
│ category   │ file_id  │ kind     │ value  │ updated_at   │
├────────────┼──────────┼──────────┼────────┼──────────────┤
│ photography│ 1AbC...  │ rating   │ 8      │ 2026-...     │
│ photography│ 1XyZ...  │ order    │ 1      │ 2026-...     │
│ logos      │ 1QqW...  │ cover    │ 1      │ 2026-...     │
└────────────┴──────────┴──────────┴────────┴──────────────┘
Kunci unik: (category, file_id, kind)
kind: rating (1–10) | order (posisi) | cover (1 = sampul)
```

---

## 9. KEBUTUHAN NON-FUNGSIONAL

| Kategori | Kebutuhan | Status |
|---|---|---|
| Tampilan | Mobile-first, target sentuh ≥44px, tema gelap | ✅ |
| Performa | Muat cepat; thumbnail via `/asset`; token Google di-cache ~1 jam | ✅ |
| Keandalan | Kurasi tersimpan di D1 (bukan memori) | ✅ |
| Keamanan | Kredensial Google hanya di Worker | ✅ |
| Keamanan | Token bertanda tangan (HMAC) / Cloudflare Access | ⚠️ Belum |
| Keamanan | Password di-hash, rate-limit login | ⚠️ Belum |
| Biaya | Dalam kuota gratis Workers + D1 untuk 1 admin | ✅ |

### 9.1 Status keamanan terkini (jujur)

| Aspek | Status |
|---|---|
| Kredensial Google | ✅ Aman (secret Worker) |
| `ADMIN_PASSWORD` | ⚠️ Masih di `[vars]` → pindahkan ke secret |
| Token | ⚠️ base64(password:waktu), berlaku 7 hari, belum bertanda tangan |
| Error 500 | ⚠️ Kirim `detail` (stack sudah dihapus) |

---

## 10. KRITERIA DITERIMA (sudah terbukti)

| # | Kriteria | Bukti |
|---|---|---|
| AC-1 | Halaman `/` menyajikan dashboard | ✅ 200 + HTML |
| AC-2 | `GET /config` mengembalikan `rootFolderId` | ✅ terisi |
| AC-3 | Login benar → dapat token | ✅ token didapat |
| AC-4 | `GET /curation` tanpa token → ditolak | ✅ terlindungi |
| AC-5 | Simpan rating → terbaca ulang | ✅ `{"photography":{"TEST123":{"rating":8}}}` |
| AC-6 | Sampul unik per kategori | ✅ dihapus otomatis |
| AC-7 | Build tanpa error | ✅ `tsc` & dry-run lolos |

---

## 11. BATASAN & RISIKO

| Batasan | Dampak | Mitigasi |
|---|---|---|
| D1 masih **lokal** | Data hilang bila state dibersihkan | Buat D1 cloud sebelum deploy |
| Belum ada pagination | Folder >100 file belum penuh | `pageSize=100` saat ini |
| Thumbnail dari file asli | Kuota boros untuk foto besar | Tambah resize/cache |
| Belum ada video embed | Video tampil ikon 🎬 | Kembangkan bila perlu |
| Login 1 password | Tidak untuk banyak pengguna | Perkuat bila multi-admin |

---

## 12. ROADMAP

| Fase | Isi |
|---|---|
| **Selesai (v1.0)** | Login, tab kategori, rating, urutan, sampul, D1 lokal |
| **v1.1 — Produksi** | D1 cloud, secret untuk password & kunci Google, sanitasi error, deploy |
| **v1.2 — Keamanan** | Hash password, token bertanda tangan, rate-limit, Cloudflare Access |
| **v1.3 — Pengalaman** | Resize/cache thumbnail, preview video/PDF, pagination |
| **v2.0 — Multi-admin** | Peran pengguna, riwayat kurasi, audit log |

---

## 13. LAMPIRAN & RUJUKAN

| Dokumen | Isi |
|---|---|
| `MEKANISME-SISTEM.md` | Detail teknis mekanisme frontend & backend |
| `KEPUTUSAN-DASHBOARD.md` | Alasan pilihan teknologi (ADR) |
| `SELESAI.md` | Status akhir & langkah deploy |
| `worker/wrangler.toml` | Konfigurasi binding D1/aset/variabel |
| `worker/migrations/0001_init.sql` | Skema tabel `curation` |
| `dashboard/public/` | `index.html`, `style.css`, `app.js` |

---

*PRD v1.0 — menggambarkan sistem apa adanya (as-built). Bagian §9 keamanan lanjutan,
§11, dan §12 adalah usulan pengembangan.*


