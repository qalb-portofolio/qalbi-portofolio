# RENCANA ADMIN PANEL — Konten Portfolio Berbasis Google Drive

> **Status: semua keputusan sudah TERKUNCI. Belum ada kode yang ditulis.**
> Dokumen ini merangkum seluruh keputusan hasil diskusi, termasuk mekanisme
> kurasi final (bagian 4). Pembangunan dimulai dari Tahap 0 (bagian 12).

---

## 1. Ringkasan satu paragraf

Admin panel adalah aplikasi **terpisah** dari website (folder `admin/`), berbasis
**mobile-first** (dirancang untuk HP lebih dulu). Sumber media adalah **Google
Drive** dengan struktur folder tetap. Admin menentukan karya mana yang tampil di
halaman **Work** (memakai nilai / urutan manual / tombol sampul — lihat bagian 4);
sisanya tetap tampil di galeri. Teks konten (judul/deskripsi) disimpan di
**Cloudflare D1**. Website (Astro) **tidak diubah strukturnya** — hanya sumber
datanya bergeser.

---

## 2. Prinsip inti

**Satu aturan tunggal:**

> **File di folder admin → tampil di galeri. Dipilih/dinilai → tampil di Work.
> File di luar folder admin → tidak tampil sama sekali.**

Turunannya:

| Lokasi file | Tampil di galeri? | Tampil di Work? |
| ----------- | ----------------- | --------------- |
| Di luar folder admin | ❌ | ❌ |
| Di folder admin, belum dipilih/dinilai | ✅ | ❌ |
| Di folder admin, dipilih/dinilai | ✅ | ✅ (sesuai batas) |

**"Dipilih/dinilai"** bergantung pada konten — lihat bagian 4:

- **Documentary / Reels** → diberi **nilai 1-10**.
- **Photography** → diberi **urutan manual**.
- **Graphic Design** → ditekan **"Jadikan Sampul"**.

---

## 3. Struktur Google Drive

```
GOOGLE DRIVE
├── (arsip pribadi — di luar folder admin)   → TIDAK tampil
│     raw video, backup, screenshot, dokumen pribadi, …
│
└── Portfolio Admin (folder tetap)            → dashboard BACA ini
      ├── Documentary/     → galeri lengkap; urutkan → Work (maks 10)
      ├── Photography/     → galeri lengkap; urutkan → Work (maks 10)
      ├── Reels/           → galeri lengkap; urutkan → Work (maks 10)
      └── Graphic Design/
            ├── Logos/         → galeri; urutkan → cover Work (1)
            ├── Posters/       → galeri; urutkan → cover Work (1)
            └── Social Media/  → galeri; urutkan → cover Work (1)
```

**Cara upload:** langsung lewat aplikasi Google Drive di HP. Dashboard **tidak
menyediakan fitur upload** — ia hanya membaca folder.

**Izin:** folder `Portfolio Admin` dibagikan ke **alamat service account**
(Google Cloud). Folder **tidak publik**. Worker mengaksesnya dengan kredensial
service account (disimpan sebagai secret, tidak pernah dikirim ke browser).


---

## 4. Aturan kurasi — FINAL (tiga mekanisme)

Setiap konten punya **satu** mekanisme yang jelas. **Sistem bintang DIHAPUS**
(dianggap usang) — tidak dipakai di mana pun.

| Konten | Yang tampil di Work | Mekanisme | Batas |
| ------ | ------------------- | --------- | ----- |
| Documentary | 10 teratas | **Nilai angka 1-10** | 10 |
| Reels | 10 teratas | **Nilai angka 1-10** | 10 |
| Photography | Semua yang diurutkan admin | **Urutan manual** (admin) | tak terbatas |
| Logos / Posters / Social Media | **1 cover** | **Tombol "Jadikan Sampul"** | 1 per kategori |

### Rincian tiap mekanisme

**Documentary & Reels — nilai 1-10, maks 10 karya**

- Nilai **10 = urutan #1** (teratas). Nilai lebih kecil = urutan bawah.
- **Dua batas berlaku bersamaan:** nilai dibatasi **1-10**, dan maksimal
  **10 karya** boleh dinilai. Karya ke-11 tidak bisa diberi nilai.
- **Seri** (dua karya nilai sama) → yang **lebih dulu** ditambahkan tampil
  lebih atas. (Jarang terjadi karena nilai 1-10 sudah presisi.)
- Dashboard menampilkan indikator "x/10 dinilai".

**Photography — urutan manual, tak terbatas**

- Admin menentukan urutan sendiri, **bebas, tanpa batas jumlah**.
- Tidak ada nilai. Admin leluasa memilih foto terbaik, kedua, dst.
- Semua foto yang diurutkan admin tampil di Work.

**Graphic Design — 1 cover per kategori**

- Hanya **satu** item per kategori (Logos/Posters/Social Media) jadi **cover**.
- Cara memilih: tombol **"Jadikan Sampul"** pada item yang diinginkan.
- **Ganti sampul = otomatis:** menekan "Jadikan Sampul" pada item baru
  **melepas** sampul lama. Sampul lama **tetap ada di galeri kategori**.
- Item tanpa status sampul → tidak jadi cover, **tetap tampil di galeri
  kategori**.

### Dua tingkat peran (tetap berlaku)

- **Galeri / halaman detail** = arsip lengkap. Menampilkan **SEMUA** isi folder.
  Documentary & Photography punya halaman `[slug]` per item; Reels tidak punya
  halaman detail; Graphic Design punya galeri kategori.
- **Halaman Work** = etalase. Hanya item terpilih, dibatasi seperti tabel di atas.

---

## 5. Perbedaan tiap konten (dari kode frontend yang ada)

| Konten | Halaman detail sendiri | Bisa berisi | Catatan |
| ------ | ---------------------- | ----------- | ------- |
| Documentary | ✅ `work/documentary/[slug]` | foto + video (link) | video via YouTube |
| Photography | ✅ `work/photography/[slug]` | foto | |
| Reels | ❌ tidak ada | video (link) | video via Drive/Instagram |
| Graphic Design | ✅ `work/graphic-design/[slug]/[project]` | gambar | 3 sub-kategori |

**Penting — Reels tidak punya tingkat galeri.** Jadi batas 10 untuk Reels
adalah **total**: tidak ada tempat "menunggu" selain Drive. Ini konsisten
dengan frontend (memang tidak ada rute Reels).

---

## 6. Sumber video (tidak di-upload)

Video **tidak** diupload lewat dashboard. Admin **menempelkan link**.

| Konten | Sumber default | Kolom |
| ------ | -------------- | ----- |
| Documentary | YouTube | `hero.video` (URL) |
| Reels | Google Drive **atau** Instagram | `source.type` + `source.url` |

Alasan: video besar (GB) menabrak batas ukuran serverless. Video di-host di
layanan video (YouTube/IG), situs hanya menanam (embed) link-nya.

---

## 7. Arsitektur

```
┌──────────────────────┐
│ DASHBOARD (admin/)   │  mobile-first, desain terpisah dari situs
│ HTML+CSS+TS (Vite)   │
└──────────┬───────────┘
           │ fetch() ke API
           ▼
┌──────────────────────┐
│ CLOUDFLARE WORKER    │  ← backend tipis
│  • baca Google Drive │     kredensial service account di sini (aman)
│  • baca/tulis D1     │     urutan, teks, metadata
└─────┬──────────┬─────┘
      │          │
      ▼          ▼
┌──────────┐ ┌───────────┐
│ GDRIVE   │ │C. D1(data)│
│ (media)  │ │           │
└────┬─────┘ └─────┬─────┘
     └──────┬──────┘
            ▼
┌──────────────────────┐
│ WEBSITE (Astro)      │  struktur TIDAK diubah
│ baca data → render   │  sumber data bergeser ke Worker/D1
└──────────────────────┘
```

**Mengapa Worker, bukan frontend langsung:** kredensial service account Drive
**tidak boleh** ada di browser. Worker menyimpannya sebagai secret dan menjadi

---

## 8. Model data (D1) — FINAL

Drive menyimpan **file**. D1 menyimpan **keputusan admin** + teks. Yang penting:
D1 **tidak** menyalin file, hanya menyimpan **ID file Drive** + datanya.

### Tabel `items`
Satu baris = satu karya (foto/video) yang ada di folder Drive.

| Kolom | Tipe | Keterangan |
| ----- | ---- | ---------- |
| `id` | TEXT PK | id internal |
| `category` | TEXT | `documentary` \| `photography` \| `reels` \| `logos` \| `posters` \| `socialMedia` |
| `drive_file_id` | TEXT | ID file di Google Drive |
| `title` | TEXT | opsional |
| `subtitle` | TEXT | opsional |
| `description` | TEXT | opsional |
| `year` | TEXT | opsional |
| `location` | TEXT | opsional |
| `role` | TEXT | opsional |
| `video_source` | TEXT | `youtube` \| `google-drive` \| `instagram` \| `none` |
| `video_url` | TEXT | link video (bila ada) |
| `rating` | INTEGER | **nilai 1-10** — Documentary/Reels. NULL = belum dinilai |
| `manual_order` | INTEGER | **urutan manual** — Photography. NULL = belum diurutkan |
| `is_cover` | INTEGER | **1 = sampul** — Graphic Design. 0/NULL = bukan sampul |
| `created_at` | TEXT | ISO |
| `updated_at` | TEXT | ISO |

**Kunci kurasi berbeda per konten:**

| Konten | Kolom penentu | Arti |
| ------ | ------------- | ---- |
| Documentary / Reels | `rating` | 10 = #1; NULL = tidak tampil di Work |
| Photography | `manual_order` | 1,2,3… urutan admin; NULL = tidak tampil di Work |
| Logos/Posters/Social Media | `is_cover` | 1 = jadi cover Work; 0/NULL = hanya galeri |

**Hanya satu kolom yang dipakai per baris**, sesuai kategori baris itu.

### Tabel `site_meta`
Untuk teks situs (kontak, intro halaman) — awalnya dari `src/data/site.ts`.

| Kolom | Tipe | Keterangan |
| ----- | ---- | ---------- |
| `key` | TEXT PK | mis. `contacts.email` |
| `value` | TEXT | nilainya |

### Aturan yang DITEGAKKAN Worker (bukan hanya di UI)

- `rating` ∈ **1-10**; maks **10 karya** ber-`rating` per kategori
  (Documentary/Reels).
- `manual_order` **tak terbatas** jumlahnya; unik per kategori (Photography).
- `is_cover = 1` **maks 1 baris** per kategori (Logos/Posters/Social Media).
  Menyetel sampul baru otomatis melepas sampul lama.
- Baris tanpa `rating`/`manual_order`/`is_cover` tetap valid (tampil di galeri).

---

## 9. Struktur folder dashboard (`admin/`)

```
admin/
├── RENCANA.md           ← dokumen ini
├── README.md
├── index.html
├── src/
│   ├── main.ts           entry: shell + router + route
│   ├── lib/
│   │   ├── api.ts        pemanggil API (→ Worker)  [BARU]
│   │   ├── adapters.ts   pintu data (abstraksi)
│   │   ├── router.ts     hash-router
│   │   ├── shell.ts      layout mobile-first: bottom-nav + drawer  [UBAH]
│   │   └── dom.ts        helper DOM
│   ├── views/
│   │   ├── dashboard.ts  ringkasan + status batas (7/10)
│   │   ├── content.ts    daftar + kurasi (nilai/urutan/sampul) per kategori  [BARU]
│   │   ├── editor.ts     form field per item
│   │   └── settings.ts   kontak/teks situs
│   └── styles/
│       └── admin.css     mobile-first (basis HP)
```

---

## 10. Desain mobile-first (keputusan tampilan)

- **Navigasi bawah (bottom-nav)** untuk aksi utama di HP; menu lengkap di drawer.
- **Daftar = kartu bertumpuk**, bukan tabel (tabel tak muat di HP).
- **Kurasi sesuai konten:** Documentary/Reels beri **nilai 1-10**; Photography
  geser **urutan**; Graphic Design tekan **"Jadikan Sampul"**. Semua kontrol
  dirancang untuk jempol (tombol besar, bukan drag).
- **Aksi Simpan sticky di bawah** — selalu terjangkau jempol.
- **Indikator batas** jelas: "7/10 terisi" / "10/10 penuh".
- Desain **terpisah total** dari gaya website (Anda minta admin beda dari situs).

---

## 11. Batasan yang diakui (jujur)

- **Butuh server tipis + akun Google khusus.** Tidak bisa dihindari.
- **Drive bukan CDN.** Perlu perantara/cache di Worker. Gambar besar sebaiknya
  di-resize / pakai thumbnail untuk daftar.
- **Kalau Drive lambat/limit**, situs ikut terdampak → cache wajib.
- **Autentikasi belum dirancang detail** (perlu sebelum di-hosting publik).
- **Urutan via Drive:** mengubah nama/urutan file di Drive **tidak** mengubah
  urutan di situs — urutan hanya lewat dashboard (di D1).

---

## 12. Urutan pengerjaan (bertahap)

**Tahap 0 — validasi (kecil, WAJIB dulu)**
Buktikan satu file dari folder Drive bisa tampil di website lewat Worker.
Kalau ini gagal, seluruh rencana perlu ditinjau. **Jangan bangun apa pun
sebelum langkah ini terbukti.**

**Tahap 1 — dashboard mobile-first + daftar**
Layout mobile-first baru, bottom-nav, daftar kartu per kategori (baca Drive).

**Tahap 2 — kurasi (tiga mekanisme)**
Nilai 1-10 (Documentary/Reels), urutan manual (Photography), tombol "Jadikan
Sampul" (Graphic Design). Simpan ke D1; indikator "x/10" & penegakan batas.

**Tahap 3 — editor teks**
Form field per item (judul, deskripsi, tahun, lokasi, peran, link video).

**Tahap 4 — sambung ke website**
Website membaca Worker/D1 alih-alih file `.ts` — **tanpa mengubah struktur
halaman.** (Titik paling sensitif; dikerjakan hati-hati & bisa dicek.)

**Tahap 5 — (opsional)**
Autentikasi, cache gambar, halaman Pages/Settings lengkap.

---

## 13. Yang sudah TERKUNCI (ringkasan keputusan)

1. Dashboard terpisah, **mobile-first**.
2. Media di **Google Drive**, folder tetap + sub-folder kategori.
3. Izin: folder dibagikan ke **service account** (privat).
4. Backend: **Cloudflare Worker + D1**.
5. Video via **link** (bukan upload).
6. Kurasi = **tiga mekanisme** (bagian 4): nilai 1-10 (Doc/Reels), urutan manual
   (Photography), tombol "Jadikan Sampul" (Graphic Design).
7. **Sistem bintang DIHAPUS.**
8. Batas Work: Doc/Reels = 10; Photography = tak terbatas; GD = 1 cover/kategori.
9. Galeri menampilkan semua isi folder (kecuali di luar folder admin).
10. **Frontend TIDAK diubah strukturnya.**

## 14. Langkah berikutnya

Pembangunan dimulai dari **Tahap 0** (bagian 12): buktikan satu file Drive bisa
tampil di website lewat Worker. **Kalau Tahap 0 gagal, rencana ditinjau ulang**
sebelum lanjut.

Setelah Anda setujui, saya mulai dari **Tahap 0**.

satu-satunya yang bicara ke Drive. Ini juga perantara gambar (Drive bukan CDN).
