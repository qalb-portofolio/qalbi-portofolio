# PANDUAN LANGKAH 2 — Memberi Izin Folder Drive ke Robot

> **Untuk siapa:** Anda, pemilik proyek.
> **Prasyarat:** Langkah 1 selesai — Anda sudah punya:
> - Email robot, mis. `portfolio-admin-reader@portfolio-admin-xxxxx.iam.gserviceaccount.com`
> - File `kunci-service-account.json` tersimpan di laptop
> **Tujuan:** folder `Portfolio Admin` boleh dibaca oleh robot.
> **Hasil akhir:** folder `Portfolio Admin` muncul di daftar "milik robot" (bagi bersama ke email robot).
>
> **Bisa dikerjakan dari HP atau laptop** — sama-sama bisa.

---

## Apa yang sedang kita lakukan? (analogi)

Tadi kita sudah "membuat petugas" (robot) dan "kunci rumahnya" (file kunci).
Sekarang: **memberi tahu rumah (folder Drive) bahwa robot itu boleh masuk.**

Ini persis seperti **mengundang teman ke folder Google Drive Anda** — sama
seperti kalau Anda berbagi folder dengan rekan kerja. Bedanya, "temannya" di
sini adalah **robot** (alamat emailnya yang tadi Anda catat).

**Penting:** yang dibagikan adalah **folder `Portfolio Admin` saja** — bukan
seluruh Drive Anda. Folder lain (arsip pribadi Anda) **tetap privat**.

---

## Sebelum mulai — siapkan email robot

Buka catatan Anda. Cari email robot yang tadi Anda salin. Bentuknya seperti:

```
portfolio-admin-reader@portfolio-admin-xxxxx.iam.gserviceaccount.com
```

Email ini bisa juga Anda lihat lagi di file `kunci-service-account.json`
(baris `client_email`).

**Ini email yang akan kita undang.** Salin dulu agar mudah di-paste nanti.

---

## LANGKAH 1 — Buka folder & menu berbagi

1. Buka Google Drive:

   ```
   https://drive.google.com/
   ```

2. Masuk ke folder **`Portfolio Admin`** (folder utama yang Anda buat).

   > ⚠️ **Pastikan Anda berada DI DALAM folder `Portfolio Admin`.**
   > Jangan di "My Drive" (akar), jangan di sub-folder. Kita membagikan
   > folder utamanya.

3. Klik kanan pada folder `Portfolio Admin` → pilih **"Berbagi"** / **"Share"**.

   *(Cara lain: pilih folder, lalu klik ikon "Bagikan" di kanan atas.)*

**✅ Selesai Langkah 1.** Jendela berbagi terbuka.

---

## LANGKAH 2 — Undang robot

1. Di kotak teks **"Tambahkan orang..."** / **"Add people..."**, **paste
   email robot** yang Anda salin tadi.

2. Di dropdown izin di sebelahnya, pilih:

   ```
   Viewer   (atau "Pelihat" / "Hanya lihat")
   ```

   > **Kenapa Viewer, bukan Editor?**
   > Robot cuma perlu **membaca** foto — tidak perlu mengubah atau
   > menghapus apa pun. Viewer lebih aman: robot tidak bisa merusak isi
   > folder Anda.

3. **Hapus centang** pada kotak **"Notify people"** (Beri tahu orang).
   *(Robot tidak perlu email pemberitahuan — ia tidak membaca inbox.)*

4. Klik **"Send"** / **"Kirim"** / **"Share"** / **"Bagikan"**.

5. Muncul peringatan:

   > *"The user is a service account and may not have access..."*
   > atau *"Akun ini adalah akun layanan..."*

   **Ini normal.** Tetap klik **"Share anyway"** / **"Tetap bagikan"**.

**✅ Selesai Langkah 2.** Folder sudah dibagikan ke robot.

---

## LANGKAH 3 — Ambil ID folder (untuk kode nanti)

Sambil masih di folder `Portfolio Admin`, ambil **ID folder**-nya:

1. Lihat **alamat (URL)** di bagian atas browser. Bentuknya:

   ```
   https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz
                                          └────────── INI ID-NYA ──────────┘
   ```

2. **Salin bagian setelah `/folders/`** (deretan huruf-angka itu).

3. Simpan di catatan. Labeli: **"Folder ID Portfolio Admin"**.

**✅ Selesai Langkah 3.** Anda punya ID folder.

---

## LANGKAH 4 — Cek & Laporkan

Periksa dua hal:

**A. Folder sudah dibagikan?**
Di folder `Portfolio Admin` → klik Share. Di daftar "People with access"
harus terlihat email robot dengan label **Viewer**.

**B. ID folder sudah dicatat?**
Sudah Anda salin di Langkah 3.

---

## Yang TIDAK perlu dilakukan sekarang

- ❌ Belum perlu memasang Worker
- ❌ Belum perlu Cloudflare
- ❌ Belum perlu menjalankan perintah

Setelah ini, kita masuk **Langkah 3**: memasang Worker + menaruh kunci.
Itu langkah berikutnya, **bukan sekarang**.

---

## Kalau macet

| Gejala | Penyebab | Cara mengatasi |
| ------ | -------- | -------------- |
| Tidak ada tombol "Berbagi" | Salah klik | Klik kanan **pada folder**-nya, bukan pada file |
| Muncul "alamat tidak valid" | Email salah salin | Salin ulang dari file kunci (`client_email`), jangan ketik manual |
| Peringatan "service account" | Normal | Klik "Share anyway" / "Tetap bagikan" |
| Takut salah bagikan | — | Yang dibagikan hanya folder ini. Batal: klik Share → hapus email robot |
| Bingung di langkah mana | — | Beri tahu: "saya macet di Langkah __" |

---

## Keamanan — yang perlu Anda tahu

| Pertanyaan | Jawaban |
| ---------- | ------- |
| Apakah seluruh Drive saya dibagikan? | **Tidak.** Hanya folder `Portfolio Admin` |
| Apakah robot bisa mengubah/hapus file? | **Tidak.** Izin Viewer = hanya baca |
| Apakah orang lain bisa lihat folder ini? | **Tidak.** Hanya robot (email privat) |
| Kalau saya mau batalkan? | Buka Share → hapus email robot. Robot langsung kehilangan akses |
| Apakah folder jadi publik? | **Tidak.** Tetap privat |

---

## Setelah selesai — laporkan ke saya

Jawab salah satu:

1. **"Langkah 2 selesai"** + sertakan **Folder ID** Anda →
   saya lanjut ke **Panduan 3: memasang Worker + menaruh kunci**.
2. **"Saya macet di Langkah __"** → saya bantu bagian itu saja.

> **Catatan:** Folder ID **tidak rahasia** — boleh Anda kirim ke saya.
> Yang **rahasia** adalah file `kunci-service-account.json` — itu
> **jangan pernah** dikirim ke siapa pun, termasuk saya.
