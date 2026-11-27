# PETA PENYATUAN SISTEM ADMIN

> **Status:** RANCANGAN — menunggu persetujuan.
> Tujuan: menyatukan `admin/src/` (arsitektur bagus, kosong) dengan
> `admin/worker/` + `dashboard/` (berfungsi, tanpa arsitektur).
> **Tidak membuat sistem ketiga.**

---

## 1. SITUASI SEKARANG

| | `admin/src/` | `admin/worker/` + `dashboard/` |
|---|---|---|
| Teknologi | Vite + TypeScript | Worker (TS) + HTML/JS statis |
| Routing | Hash-router sendiri | Halaman tunggal |
| Data | In-memory (hilang saat reload) | **D1 permanen** |
| Backend | ❌ tidak ada | ✅ ada (9 endpoint) |
| Auth | ❌ tidak ada | ✅ login + token |
| Registry entitas | ✅ ada (`entities[]`) | ❌ tidak ada |
| Editor array (gallery/credits) | ❌ belum | ❌ belum |
| Status | Scaffold, pernah di-build | Jalan & teruji |

**Titik temu yang sudah dirancang:** `adapters.ts` dirancang agar **hanya isinya**
yang diganti saat backend masuk. View **tidak pernah** berubah.

---

## 2. KEPUTUSAN: SATUKAN KE `admin/src/` (Opsi A/C)

**Alasan:**
1. Arsitektur `src/` sudah benar — registry, adapter tunggal, anti-XSS.
2. Janji desainnya persis kebutuhan kita: *"ganti isi adapter, view tetap utuh"*.
3. `dashboard/` ditulis cepat (HTML+JS) tanpa struktur entitas — sulit ditumbuhkan.
4. Menyatukan = **tidak ada duplikasi**, satu rumah untuk selamanya.

**Yang dipertahankan dari masing-masing:**

| Dari | Yang diambil |
|---|---|
| `admin/src/` | Seluruh kerangka (shell, router, registry, views, dom, css) |
| `admin/worker/` | Auth (login/token), akses Google Drive, binding aset |
| `admin/worker/` | Skema & migrasi D1 |
| `admin/dashboard/` | Ide panel upload (sudah jadi prototipe) → dipindah ke `src/` |

---

## 3. ARSITEKTUR TARGET

```
┌──────────────────────────────────────────────┐
│  ADMIN PANEL (dari admin/src/, Vite)          │
│   views → adapters.ts → [ADAPTER HTTP]        │
└───────────────────┬──────────────────────────┘
                    │  fetch + Bearer token
                    ▼
┌──────────────────────────────────────────────┐
│  WORKER (admin/worker/)                       │
│   /login  /list  /asset  /curation            │
│   + BARU: /content/* (baca/tulis konten)      │
└───────┬──────────────────────────┬───────────┘
        ▼                          ▼
  Google Drive              D1 (konten + kurasi)
```

**Perubahan kunci:** `adapters.ts` yang tadinya `createInMemoryAdapter` →
**`createHttpAdapter`** yang memanggil Worker. View **tidak disentuh**.

---

## 4. TAHAPAN (disarankan berurutan)

### Tahap 1 — Bersihkan & fondasi
- Pindahkan `dashboard/public/*` → `src/` (panel upload jadi bagian `src/`).
- Hapus `dashboard/` setelah dipindah (hindari dua UI).
- Pastikan `npm run check` di `admin/` bersih.

**Hasil:** satu kerangka UI. *Belum ada data nyata.*

### Tahap 2 — Adapter HTTP + auth
- Tulis `createHttpAdapter()` di `adapters.ts` (panggil Worker).
- Tukar instance di `entities[]`: in-memory → HTTP.
- Tambah gerbang login di `main.ts` (pakai `/login` Worker).

**Hasil:** UI admin membaca/menulis data via Worker. **View tidak berubah.**

### Tahap 3 — Backend konten
- Tambah endpoint Worker: `/content/:entity` (GET/PUT/POST/DELETE).
- Simpan konten di D1 (skema lihat `RANCANGAN-CMS.md` §3, disesuaikan).
- Terapkan keputusan **P2/P3/P4** (gallery bebas, duration dihapus, credits tetap).

**Hasil:** konten benar-benar tersimpan & bisa diubah.

### Tahap 4 — Editor field kompleks
- Editor untuk array: `gallery[]`, `credits[]`, `roles[]` (belum ada di `src/`).
- Upload media (Opsi A → Drive).

**Hasil:** semua field permintaan Anda bisa diedit.

### Tahap 5 — Sinkronisasi ke situs
- `src/data/*.ts` situs utama jadi **adapter** yang membaca hasil CMS.
- Jalur A: Worker menulis file `.ts` → build ulang.
- Tombol "Terbitkan" (opsional) memicu build.

**Hasil:** konten tampil di situs. Selesai.

---

## 5. PERUBAHAN FILE YANG DIBUTUHKAN

| File | Tahap | Perubahan |
|---|---|---|
| `admin/src/lib/adapters.ts` | 2 | + adapter HTTP; tukar instance |
| `admin/src/main.ts` | 2 | + gerbang login |
| `admin/src/lib/auth.ts` | 2 | **baru** — simpan token, cek login |
| `admin/src/views/editor.ts` | 4 | dukung field array |
| `admin/src/lib/fields.ts` | 4 | **baru** — definisi field termasuk array |
| `admin/worker/src/index.ts` | 3 | + endpoint `/content/*` |
| `admin/worker/migrations/0002_*.sql` | 3 | **baru** — tabel konten |
| `src/data/*.ts` (situs) | 5 | jadi adapter baca hasil CMS |
| `src/data/types.ts` | 3 | hapus `duration`; gallery bebas |
| `src/components/*Gallery*` | 3 | grid fleksibel (P2) |
| Komponen/layout lain | — | **tidak berubah** |

---

## 6. RISIKO & CARA MENGHINDARINYA

| Risiko | Kemungkinan | Pencegahan |
|---|---|---|
| View rusak saat ganti adapter | Rendah | Kontrak `CollectionAdapter` **tidak diubah** |
| Dua UI tersisa | Sedang | Hapus `dashboard/` di Tahap 1 |
| Jalur A tulis file rusak | **Tinggi** | Validasi tipe sebelum tulis; uji di git |
| Lupa build ulang | Sedang | Tombol "Terbitkan" (Tahap 5) |
| Kehilangan konten | Sedang | Commit git sebelum tulis file |

---

## 7. YANG TIDAK DIKERJAKAN

- ❌ Sistem ketiga — dilarang.
- ❌ Mengubah komponen/layout (kecuali galeri P2).
- ❌ Framework baru (tetap vanilla TS + Worker).

---

## 8. PERTANYAAN SEBELUM MULAI

| # | Pertanyaan |
|---|---|
| Q1 | Setuju Tahap 1–5 berurutan, atau mau loncat ke yang paling Anda butuhkan? |
| Q2 | `admin/src/` pakai Vite (port 5173) — boleh, atau harus disajikan Worker seperti dashboard sekarang? |
| Q3 | Tahap 5: Worker menulis file `.ts` **di lokal** saja, atau sampai commit ke git otomatis? |

---

*Rancangan ini menunggu persetujuan. Setelah disetujui, mulai dari Tahap 1.*
