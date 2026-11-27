# Keputusan Teknologi Dashboard

**Tanggal:** Tahap 1
**Keputusan:** Dashboard memakai **HTML + CSS + JavaScript polos** (tanpa build, tanpa framework).

## Kenapa

- Tujuan: alat kurasi internal untuk **1 admin** (mobile-first) — bukan produk publik.
- Tugasnya sederhana: daftar konten + aksi kurasi (rating/urutan/sampul).
- Prioritas: **cepat berfungsi** dan ringan di HP, tanpa tersandung setup build.
- Migrasi ke TypeScript **nanti tetap mudah** (logika `app.js` tinggal dipindah) bila data kurasi makin kompleks.

## Konsekuensi

- Tidak ada langkah `npm build` untuk dashboard; file ditulis → langsung jalan.
- Dashboard **disajikan oleh Worker** (`[assets]` di `wrangler.toml`), jadi alamat API = alamat halaman (tidak ada konfigurasi manual).
- **Komitmen:** kode `app.js` ditulis **rapi & terstruktur** agar migrasi ke TS murah bila perlu.

## Catatan

- RENCANA.md semula menulis "HTML+CSS+TS (Vite)". Keputusan ini **menggantikan** bagian TS/Vite-nya; sisanya (mobile-first, disajikan Worker) tetap sama.
- Jika di masa depan data kurasi menjadi rumit dan butuh keamanan tipe, buka kembali diskusi ini dan pertimbangkan TypeScript.
