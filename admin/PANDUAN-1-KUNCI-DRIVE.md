# PANDUAN LANGKAH 1 — Membuat "Kunci Drive" (Service Account)

> **Untuk siapa:** Anda, pemilik proyek. Pelan-pelan, tidak usah buru-buru.
> **Tujuan:** mendapatkan **1 file rahasia** (file kunci) supaya program
> perantara (Worker) diizinkan membaca folder Drive Anda.
> **Hasil akhir:** sebuah file bernama `kunci-service-account.json`.
>
> **Penting:** Kerjakan di **laptop/komputer**, bukan HP. Proses ini
> memerlukan mengunduh file, yang sulit dilakukan dari HP.
> Kalau Anda hanya punya HP, beri tahu saya — saya carikan jalan lain.

---

## Apa itu "kunci Drive"? (analogi singkat)

Bayangkan folder Drive Anda adalah **rumah yang terkunci**.

- Website **tidak boleh** diberi kunci rumah Anda langsung (bahaya).
- Jadi kita buat **petugas khusus** (namanya "service account" — anggap robot).
- Kita beri **robot itu** kunci rumah.
- Robot itulah yang nanti mengambil foto, lalu menyerahkannya ke website.

**File kunci = kunci rumah robot itu.** Karena itu, file ini **sangat rahasia**.
Jangan kirim ke siapa pun, jangan taruh di tempat umum.

---

## Ringkasan 4 langkah besar

Ini gambaran besarnya. Detail tiap langkah ada di bawah.

```
1. Buat "proyek" di Google Cloud          (wadah kerja robot)
2. Buat "robot" (service account)         (petugas yang kita beri kunci)
3. Buat file kunci & unduh                → dapat kunci-service-account.json
4. Salin email robot                      → dipakai di Langkah 2 nanti
```

Yang perlu Anda siapkan sebelum mulai:

- [ ] Akun Google (yang **sama** dengan pemilik folder `Portfolio Admin`)
- [ ] Laptop/komputer dengan browser (Chrome/Edge)
- [ ] Koneksi internet
- [ ] **Waktu kurang-lebih 10–15 menit**

---

## LANGKAH 1 — Buat "Proyek" di Google Cloud

> **Kenapa?** Robot perlu tempat kerja. Proyek ini cuma wadah — tidak ada
> ribuan robot di dalamnya. Abaikan saja istilah "Cloud" yang terdengar besar.

1. Buka alamat ini di browser:

   ```
   https://console.cloud.google.com/
   ```

2. Masuk dengan **akun Google Anda**.

3. Jika muncul tombol **Setuju / Agree** atau **"Setuju dengan persyaratan"**,
   tekan **Setuju**. (Ini normal untuk pemakaian pertama.)

4. Di bagian atas halaman, klik **pemilih proyek** (biasanya bertulisan
   **"Select a project"** atau nama proyek yang sedang aktif).

5. Di jendela yang muncul, klik tombol **"NEW PROJECT"** (Proyek Baru).

6. Isi:
   - **Project name:** `Portfolio Admin`
   - **Location:** biarkan apa adanya

7. Klik **CREATE** (Buat).

8. Tunggu beberapa detik. Kalau sudah muncul notifikasi
   **"Project created"**, klik **"SELECT PROJECT"** (Pilih Proyek).

9. **Pastikan nama proyek di bagian atas browser sudah berubah jadi
   `Portfolio Admin`.** Kalau belum, ulangi langkah 4–8.


---

## LANGKAH 2 — Buat "Robot" (Service Account)

> **Kenapa?** Ini "petugas" yang akan kita beri kunci rumah Drive.

1. Di kotak **pencarian** paling atas halaman, ketik:

   ```
   Service Accounts
   ```

2. Klik hasil **"Service Accounts"** (I AM & Admin).

3. Klik tombol **"+ CREATE SERVICE ACCOUNT"** (di bagian atas).

4. Isi:
   - **Service account name:** `portfolio-admin-reader`
   - **Service account ID:** akan terisi otomatis

5. Klik **CREATE AND CONTINUE** (Buat dan Lanjut).

6. Muncul bagian **"Grant this service account access to project"**.
   **Lewati saja** — tekan **CONTINUE** tanpa mengubah apa pun.

7. Muncul bagian **"Grant users access to this service account"**.
   **Lewati juga** — tekan **DONE** (Selesai).

8. Anda akan kembali ke daftar Service Accounts. Klik robot yang baru dibuat
   (nama: `portfolio-admin-reader`).

9. **CATAT EMAIL ROBOT.** Di halaman detail muncul baris **Email** seperti:

   ```
   portfolio-admin-reader@portfolio-admin-xxxxx.iam.gserviceaccount.com
   ```

   Salin email ini ke catatan (Notepad). **Ini akan dipakai di Langkah 2
   panduan berikutnya** untuk memberi folder Drive izin.

**✅ Selesai Langkah 2.** Anda sudah punya "petugas" + emailnya.

---

## LANGKAH 3 — Buat & Unduh File Kunci

> **Kenapa?** Supaya robot punya kunci yang bisa dibawa program.

1. Masih di halaman detail robot, klik tab **KEYS** (Kunci).

2. Klik **"ADD KEY"** → pilih **"Create new key"** (Buat kunci baru).

3. Pilih tipe **JSON**. Klik **CREATE**.

4. **File akan otomatis terunduh** ke komputer Anda. Namanya mirip:

   ```
   portfolio-admin-xxxxx-abcdef123456.json
   ```

5. **Ubah nama file itu menjadi:**
   ```
   kunci-service-account.json
   ```

6. **Simpan file itu dengan aman.** Ini kunci rumah Anda.
   - ✅ Simpan di laptop
   - ❌ Jangan kirim lewat WhatsApp/email
   - ❌ Jangan unggah ke Google Drive
   - ❌ Jangan taruh di folder proyek yang di-commit ke git nanti

**✅ Selesai Langkah 3.** Anda sekarang punya file kunci.

---

## LANGKAH 3-1 — Nyalakan Google Drive API

Ini langkah yang **sering terlupa**, tapi wajib. Tanpa ini, Worker bisa autentikasi tapi tidak bisa "ngetik" ke Drive.

**Kenapa?** Google secara default mematikan akses ke "Drive API" di setiap proyek baru — demi keamanan. Jadi meskipun robot sudah punya kunci, Google bilang *"Proyek ini belum menyalakan fitur Drive API"* — seperti rumah punya kunci, tapi saklar listriknya mati.

### Cara cepat: klik link langsung

Pesan error nanti (jika Anda uji dulu tanpa nyalakan API) biasanya berisi link:

```
https://console.developers.google.com/apis/api/drive.googleapis.com/overview?project=<NOMOR_PROYEK_ANDA>
```

Ganti `<NOMOR_PROYEK_ANDA>` dengan nomor proyek Anda (lihat `project_id` di file JSON tadi). Klik link itu, lalu tombol **ENABLE**.

### Atau cara manual:

1. Buka: `https://console.cloud.google.com/`
2. Pastikan proyek **`Portfolio Admin`** aktif (pilih dari dropdown atas jika perlu).
3. Di kotak **pencarian** paling atas, ketik:
   ```
   Google Drive API
   ```
4. Klik hasilnya **Google Drive API**.
5. Klik tombol **ENABLE** (Aktifkan).
6. Tunggu hingga muncul notifikasi **API enabled**.

**Jika masih muncul error "Google Drive API has not been used...", ulangi langkah ini dan pastikan project benar.**

**✅ Selesai Langkah 3-1.** Sekarang kita siap memberi izin folder (Langkah 2).

---

## LANGKAH 4 — Cek & Laporkan

Supaya saya tahu Anda siap lanjut, periksa dua hal ini:

**A. File kunci sudah ada?**
Buka file `kunci-service-account.json` dengan Notepad. Isinya mirip:

```json
{
  "type": "service_account",
  "project_id": "portfolio-admin-12345",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...",
  "client_email": "portfolio-admin-reader@portfolio-admin-12345.iam.gserviceaccount.com",
  ...
}
```

Kalau isinya seperti itu → **berhasil.**

**B. Email robot sudah dicatat?**
Baris `client_email` di file itu = email robot. **Itu email yang sama** dengan
yang Anda salin di Langkah 2.

---

## Yang TIDAK perlu Anda lakukan sekarang

Supaya tidak bingung, ini **bukan** bagian dari langkah ini:

- ❌ Tidak perlu memasang Worker
- ❌ Tidak perlu akun Cloudflare
- ❌ Tidak perlu mengubah folder Drive
- ❌ Tidak perlu menjalankan perintah apa pun

Memberi izin **folder Drive** ke robot = **Langkah 2 (panduan berikutnya)**.
Kita kerjakan **setelah** Langkah 1 ini selesai.

---

## Kalau macet

| Gejala | Kemungkinan penyebab | Cara mengatasi |
| ------ | -------------------- | -------------- |
| Tidak ketemu "Service Accounts" | Salah halaman | Pastikan di console.cloud.google.com dan sudah masuk akun |
| Tidak ada tombol CREATE | Belum memilih proyek | Ulangi Langkah 1 nomor 8 |
| File JSON tidak terunduh | Browser memblokir | Cek folder Unduhan; cek izin unduh di browser |
| Muncul peringatan soal tagihan | Normal tapi terlewat | Pilih paket **gratis**; service account tidak butuh kartu kredit |
| Bingung di langkah mana | — | Beri tahu saya: "saya macet di Langkah __" |

---

## Setelah selesai — laporkan ke saya

Cukup jawab dengan salah satu:

1. **"Langkah 1 selesai"** → saya lanjut buatkan panduan memberi izin folder
   Drive ke robot (Langkah 2).
2. **"Saya macet di Langkah __"** → saya bantu bagian itu saja.

**✅ Selesai Langkah 1.** Jangan tutup halaman ini — kita lanjut.