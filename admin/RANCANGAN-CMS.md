# SKEMA CMS — RANCANGAN UNTUK DISETUJUI

> **Status:** RANCANGAN — belum ada kode yang ditulis.
> Menunggu persetujuan Anda sebelum implementasi.

---

## 0. TEMUAN PENTING (mengubah rencana awal)

Frontend ternyata **Astro**, dan konten **sudah terpisah** dari layout di `src/data/*.ts`:

```
src/data/
├── site.ts             → identitas, kontak, footer, About (bio, experience, tools…)
├── workCategories.ts   → judul & caption 4 kategori
├── documentaries.ts    → data dokumenter
├── photography.ts      → data fotografi
├── graphicDesign.ts    → data desain grafis
├── reels.ts            → data reels
├── chapters.ts
└── types.ts            → definisi tipe
```

**Konsekuensi besar:** `types.ts` baris 1–8 sudah menyatakan niat desain ini:
> *"UI tidak boleh menulis data langsung di komponen. Semua lewat data adapter ini, supaya admin nanti bisa mengedit konten tanpa mengubah layout."*

**Artinya: layout & komponen TIDAK perlu disentuh.** Yang berubah hanya **dari mana data dibaca**.

---

## 1. SATU KEPUTUSAN YANG HARUS ANDA AMBIL

Astro adalah *static site generator* — halaman dirakit saat **build**. Jadi ada dua cara
admin menyunting konten:

| | **Jalur A — Tulis ke file** | **Jalur B — Simpan di D1** |
|---|---|---|
| Admin simpan | Dashboard menulis `src/data/*.ts` | Dashboard menulis tabel D1 |
| Halaman dibaca | Saat build | Saat halaman dibuka (API) |
| Perlu build ulang | **Ya**, tiap simpan | Tidak |
| Kecepatan situs | ⚡ Sangat cepat (statis) | Sedang |
| Kerumitan | Sedang (tulis+format file) | **Tinggi** (ubah semua komponen jadi dinamis) |
| Cocok untuk | Konten jarang berubah | Konten sering berubah |
| Perlu deploy ulang | Ya | Tidak |

**Rekomendasi saya: Jalur A.**
Alasan: frontend Anda sekarang **sudah cepat dan statis** — itu keunggulan yang sayang dibuang.
Konten portofolio **jarang berubah** (beberapa kali sebulan, bukan per menit).
Dan Jalur A **tidak menyentuh komponen sama sekali** — risikonya paling kecil.

> ⚠️ Sisi jujurnya: Jalur A butuh **build ulang** tiap kali Anda menyimpan.
> Bisa dibuat otomatis (tombol "Terbitkan" yang memicu build), tapi perlu CI/hook.

**Alternatif Jalur B** dipilih hanya bila Anda ingin **sunting → langsung tayang tanpa build**.
Konsekuensinya: **semua** komponen harus diubah membaca dari API → pekerjaan jauh lebih besar
dan situs jadi lebih lambat.

---

## 2. PETA HALAMAN → SUMBER DATA

| Halaman yang Anda sebut | Sumber data sekarang | Field yang bisa diedit |
|---|---|---|
| Cover **About Me** | `site.ts` → `aboutBio`, `experience`, `tools`, `capabilities`, `education`, `languages` | bio, pengalaman, alat, keahlian, pendidikan, bahasa |
| Cover **Work** | `workCategories.ts` | `navLabel`, `pageTitle`, `caption` per kategori |
| Cover **Contact Me** | `site.ts` → `contacts`, `footer` | email, IG, LinkedIn, WhatsApp, CV, intro footer, foto footer |
| **Detail Documentary** | `documentaries.ts` | judul, subtitle, deskripsi, lokasi, duration, roles, fieldNotes, focus, **credits**, **gallery (6 foto)** |
| **Detail Photography** | `photography.ts` | judul, tahun, role, lokasi, image, caption, deskripsi |

### 2.1 Catatan: permintaan Anda vs data yang ada

| Anda minta | Sudah ada di data? |
|---|---|
| Documentary: judul, deskripsi, lokasi, role | ✅ `title`, `description`, `location`, `roles` |
| Documentary: **director, editor, production partner** | ✅ lewat `credits[]` (role+name) |
| Documentary: **foto pendukung** | ✅ `gallery[]` — saat ini **dikunci 6 foto** |
| Photography: judul, tanggal, role, lokasi, deskripsi | ✅ `title`, `year`, `role`, `location`, `description` |
| "semua teks bisa diganti" | ✅ hampir semua ada di `src/data/` |

**Satu hal perlu keputusan Anda:** dokumenter `duration` dihitung otomatis dari video (*"Spec §5.4"*).
Apakah Anda mau mengisinya manual, atau tetap otomatis?

---

## 3. RANCANGAN SKEMA (Jalur A)

Struktur di bawah **mengikuti persis** `types.ts` yang sudah ada — jadi tidak ada
penerjemahan ulang dan tidak ada risiko field meleset.

### 3.1 `site` — identitas & halaman About/Contact
```
site (kunci-nilai, satu baris per field)
┌──────────────┬────────────────────────────────────────────┐
│ key          │ value (JSON)                                │
├──────────────┼────────────────────────────────────────────┤
│ identity     │ { name, role, location }                    │
│ contacts     │ { email, instagram, instagramUrl,           │
│              │   linkedin, linkedinUrl, whatsapp }         │
│ cv           │ { label, url }                              │
│ footer       │ { intro, photo: {src, alt} }                │
│ nav          │ [ {label, href} ]                           │
│ aboutBio     │ "..."                                       │
│ experience   │ [ [periode, organisasi, peran] ]            │
│ tools        │ [ "Adobe Premiere Pro", ... ]               │
│ capabilities │ [ "Documentary Filmmaking", ... ]           │
│ education    │ "2022 – 2025 · ..."                         │
│ languages    │ [ ["Indonesia","Native"], ... ]             │
└──────────────┴────────────────────────────────────────────┘
```

### 3.2 `documentary` (per film)
```
documentary
┌──────────────────────┬─────────────────────────────────────────┐
│ id / slug            │ kunci unik                              │
│ title                │ judul                                   │
│ subtitle             │ subjudul                                │
│ heroVideo            │ URL YouTube (boleh kosong)              │
│ heroPoster           │ gambar sampul                           │
│ description          │ deskripsi                               │
│ location             │ lokasi                                  │
│ duration             │ durasi (lihat §2.1)                     │
│ roles                │ peran                                   │
│ fieldNotes           │ catatan lapangan                        │
│ documentationFocus   │ [ "fokus 1", "fokus 2", ... ]           │
│ credits              │ [ {role, name} ]  ← director/editor/    │
│                      │   production partner, dst.              │
│ gallery              │ [ {src, alt} ]    ← foto pendukung      │
└──────────────────────┴─────────────────────────────────────────┘
```

### 3.3 `photography` (per karya)
```
photography
┌──────────────┬────────────────────────────────────────────┐
│ id / slug    │ kunci unik                                 │
│ title        │ judul                                      │
│ year         │ tanggal/tahun                              │
│ role         │ peran                                      │
│ location     │ lokasi                                     │
│ image        │ foto utama                                 │
│ caption      │ keterangan singkat                         │
│ description  │ deskripsi                                  │
└──────────────┴────────────────────────────────────────────┘
```

### 3.4 `workCategory` (4 kategori)
```
workCategory
┌──────────────────┬──────────────┐
│ id               │ documentary… │
│ navLabel         │ "Documentary"│
│ pageTitle        │ "Documentary"│
│ href             │ "#documentary"│
│ caption          │ "..."        │
└──────────────────┴──────────────┘
```

### 3.5 `graphicDesign` & `reels` (menyusul)
Mengikuti `GraphicDesignItem` dan `Reel` di `types.ts`. Bisa dikerjakan setelah
dua di atas terbukti berjalan.

---

## 4. DAMPAK KE FILE (Jalur A)

| File | Perubahan |
|---|---|
| `src/data/site.ts` | Jadi *adapter*: baca dari sumber yang bisa ditulis admin |
| `src/data/documentaries.ts` | idem |
| `src/data/photography.ts` | idem |
| `src/data/workCategories.ts` | idem |
| `src/data/types.ts` | **Tidak berubah** (tipe tetap sama) |
| `src/components/**` | **Tidak berubah** ← sesuai permintaan Anda |
| `src/pages/**` | **Tidak berubah** |
| `src/layouts/**` | **Tidak berubah** |
| `src/styles/**` | **Tidak berubah** |
| `admin/**` | + layar baru: About, Work, Contact, Detail Doc, Detail Photo |

**Yang penting:** karena tipe tetap sama, semua komponen tetap kompilasi tanpa diubah.
Ini kunci agar "layout frontend tetap" benar-benar terwujud.

---

## 5. CENTANG KESESUAIAN PERMINTAAN

| Permintaan Anda | Direncanakan? |
|---|---|
| Atur foto cover About/Work/Contact | ✅ §3.1 (`footer.photo`, `aboutBio` + gambar), §3.4 |
| Detail Documentary: judul, deskripsi, lokasi, role, credits, foto pendukung | ✅ §3.2 |
| Detail Photography: judul, tanggal, role, lokasi, deskripsi | ✅ §3.3 |
| Semua teks inti bisa diganti | ✅ §2 |
| Layout frontend tetap | ✅ §4 (komponen tak tersentuh) |

---

## 6. PERTANYAAN TERBUKA (butuh jawaban Anda)

| # | Pertanyaan | Kenapa penting |
|---|---|---|
| P1 | **Jalur A atau B?** | Menentukan seluruh struktur kerja |
| P2 | Galeri dokumenter tetap **6 foto**, atau bebas? | Mengubah UI grid (`§5.4`) |
| P3 | `duration` dokumenter: manual atau otomatis? | Asal nilainya |
| P4 | Susunan **credits** bebas (tambah/hapus baris), atau tetap 3? | Bentuk editor |
| P5 | Selain 5 halaman ini, ada yang perlu dikelola? | Menghindari kerja dua kali |

---

*Dokumen ini rancangan. Setelah Anda jawab §6, saya susun rencana kerja bertahap
lalu mulai implementasi — dimulai dari Documentary & Photography.*

