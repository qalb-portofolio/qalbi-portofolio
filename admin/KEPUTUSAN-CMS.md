# KEPUTUSAN CMS — JAWABAN FINAL

> Tanggal keputusan: dicatat setelah diskusi rancangan.
> Semua keputusan di bawah **mengikat** dan menjadi dasar implementasi.

---

## Ringkasan Keputusan

| # | Pertanyaan | **KEPUTUSAN** |
|---|---|---|
| P1 | Cara simpan konten | **JALUR A** — tulis ke `src/data/*.ts`, build ulang tiap simpan |
| P2 | Galeri dokumenter | **BEBAS** (jumlah tidak dikunci 6). Layout galeri menyesuaikan jumlah foto |
| P3 | `duration` dokumenter | **DIHAPUS** dari data & UI |
| P4 | Susunan credits | **TETAP mengikuti layout frontend** (tidak bebas tambah/hapus) |
| P5 | Halaman lain | *(belum dijawab — hanya 5 halaman yang disebut)* |

---

## Rincian Tiap Keputusan

### P1 — Jalur A (tulis file .ts)

**Cara kerja:**
```
Admin isi form di dashboard
   ↓
Worker terima POST → tulis ulang src/data/*.ts
   ↓
Jalankan build ulang (Astro)
   ↓
Situs diperbarui
```

**Konsekuensi yang diterima:**
- Tiap simpan perlu **build ulang** (bisa dibuat tombol "Terbitkan" nanti).
- Situs tetap **statis & cepat** — keunggulan yang dipertahankan.
- **Komponen & layout tidak disentuh sama sekali.**

**Yang wajib dijaga:** penulisan file harus **aman** (validasi tipe + jangan rusak
sintaks). Format ditulis konsisten agar `.ts` tetap valid.

---

### P2 — Galeri dokumenter bebas jumlahnya

**Perubahan:**
- Data `gallery[]` **boleh berapa saja** (sebelumnya dikunci 6 oleh *Spec §5.4*).
- Komponen galeri harus **menyesuaikan jumlah** — tetapi **tampilan tetap gaya galeri**
  (grid, bukan daftar/tabel).

**Catatan:** aturan "dikunci 6" di `types.ts` baris 93 & komentar `§5.4` perlu diperbarui
menjadi "jumlah bebas". Ini **satu-satunya** perubahan yang menyentuh komponen — dan
sebatas membuat grid fleksibel, bukan mengubah desain.

---

### P3 — `duration` dihapus

**Yang dihapus:**
- Field `duration` di interface `Documentary` (`types.ts` baris 88).
- Nilai `duration: ''` di `documentaries.ts`.
- Tampilan durasi di halaman detail dokumenter (bila ada).

**Alasan diperbolehkan:** sebelumnya durasi dihitung otomatis dari video ("Spec §5.4").
Karena video belum tentu ada, field ini tidak memberi nilai → dihapus.

---

### P4 — Credits tetap mengikuti layout

**Artinya:**
- Susunan credits mengikuti apa yang sudah ada di layout frontend.
- Saat ini: **Director & Cinematographer**, **Editor**, **Production Partner** (3 baris).
- Admin **tidak** menambah/menghapus jenis credit — hanya **mengubah isi**
  (nama & peran yang sudah disediakan).

**Bentuk editor:** 3 field tetap (bukan daftar dinamis tambah/hapus).

---

## Dampak ke File (final)

| File | Perubahan |
|---|---|
| `src/data/types.ts` | Hapus `duration`; perbarui komentar `gallery` jadi "bebas" |
| `src/data/documentaries.ts` | Jadi adapter; hapus `duration` |
| `src/data/photography.ts` | Jadi adapter |
| `src/data/site.ts` | Jadi adapter |
| `src/data/workCategories.ts` | Jadi adapter |
| `src/components/**` | **Hanya** galeri dokumenter → fleksibel jumlah (P2) |
| `src/pages/**`, `src/layouts/**`, `src/styles/**` | **Tidak berubah** |
| `admin/**` | + layar: About, Work, Contact, Detail Doc, Detail Photo |

---

## Yang Masih Terbuka

| # | Hal | Status |
|---|---|---|
| P5 | Ada halaman lain yang perlu dikelola? | Belum dijawab — diasumsikan **hanya 5 halaman** ini |
| — | Upload gambar via dashboard (Opsi A: ke Drive) | Menunggu, dikerjakan setelah editor teks |
| — | Tombol "Terbitkan" otomatis (memicu build) | Usulan, dikerjakan bila perlu |

---

*Dokumen ini hasil keputusan diskusi. Rancangan teknis di `RANCANGAN-CMS.md`.*
