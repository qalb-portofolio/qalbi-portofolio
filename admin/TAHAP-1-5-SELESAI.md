# ✅ Tahap 1–5 Selesai — Panel Admin Berbasis Konten

Dokumen ini menggantikan `SELESAI.md` (panel lama sudah dihapus).

## Ringkasan

Panel admin lama (`admin/dashboard/` — HTML/CSS/JS buatan tangan) digantikan
oleh panel Vite + TypeScript yang **mengelola konten situs**, dengan backend
Worker + D1. Editor dibangun otomatis dari registry entitas, sehingga menambah
entitas tidak menyentuh view.

## Per tahap

| Tahap | Isi | Bukti uji |
|---|---|---|
| 1 | Hapus `admin/dashboard/`; aset panel dilayani Worker | `/` → 200 (HTML) |
| 2 | Adapter HTTP + gerbang login (`lib/http.ts`, `views/login.ts`) | login 200, tanpa token → 401 |
| 3 | Backend `/content/*` + D1 (`worker/src/content.ts`, `0002_content.sql`) | CRUD 12/12 lulus |
| 4 | Editor lanjutan (array, credits, gambar) + unggah | konten kompleks pulang-pergi utuh |
| 5 | Terbit D1 → `src/data/*.ts` (`scripts/terbitkan.mjs`) | tulis nyata, situs `tsc` = 0 |

## Arsitektur

```
admin/                      Panel (Vite + TS)
  index.html                Titik masuk
  src/main.ts               Gerbang login → shell → router
  src/lib/http.ts           Transport + token + 401 terpusat
  src/lib/adapters.ts       Registry entitas + HTTP adapter
  src/views/editor.ts       Editor generik (dari registry)
  scripts/terbitkan.mjs     D1 → src/data/*.ts (atomik)
  worker/                   API Worker (Cloudflare) + D1
    src/index.ts            Rute: /login /content/* /aset statis
    src/content.ts          CRUD konten
    migrations/0002_content.sql
    www/                    Hasil build panel (disajikan Worker)
```

## Cara pakai (dev)

```powershell
# 1) Terminal A — API + panel (satu alamat http://127.0.0.1:8787)
cd admin
npm run build            # build panel → worker/www
cd worker; npx wrangler d1 migrations apply portfolio-admin-db --local
npx wrangler dev

# 2) Hanya panel (Vite :5173, proxy ke Worker :8787)
cd admin
npm run dev

# 3) Terbitkan konten D1 → sumber situs
node admin/scripts/terbitkan.mjs --password admin123
node admin/scripts/terbitkan.mjs --password admin123 --dry-run   # pratinjau saja
```

## Jebakan yang sudah ditangani

- **Folder `[assets]` tidak boleh bernama `public`.** Wrangler mengabaikannya
  sebagai folder aset default → semua rute 404. Dipakai `worker/www/`.
- **Bentuk data = sumber kebenaran `src/data/types.ts`.** Contoh yang menyimpang
  (`credits` sebagai `{label,value}`, `gallery` sebagai `{image,caption}`)
  tertangkap `tsc` dan sudah dikoreksi ke `{role,name}` dan `{src,alt}`.
- **Penulisan sumber atomik.** `terbitkan.mjs` menulis ke `.tmp`, validasi,
  baru `rename` — file asli tak rusak bila gagal.
