# Admin: desain

**Design Read**: panel admin untuk **satu pemilik situs**, bahasa **editorial
monokrom**, dial **ENERGY 1 / RHYTHM 2 / MOTION 1**.

Panel ini memakai bahasa visual yang **sama** dengan situs portfolio, supaya
terasa satu produk, bukan template terpisah.

## Aturan yang tidak boleh dilanggar

1. **Kaca (blur) hanya di 2 tempat**: `.sidebar` dan `.topbar`. Keduanya
   benar-benar mengapung di atas konten yang bergulir di belakangnya, jadi blur
   punya fungsi. Semua permukaan lain solid. Menambah `backdrop-filter` di
   `.card`/`.panel`/`.btn`/`.input` dilarang: tidak ada yang direfraksi di sana,
   hanya kontras teks yang turun dan biaya compositing yang naik.
2. **Bayangan hanya di 2 benda**: `.toast` dan `.gate-card` (`--lift`). Sisanya
   memakai garis rambut `--line`/`--line-strong`.
3. **Gerak mengubah warna, bukan posisi.** Tidak ada `translateY`/`translateX`
   pada hover. Satu keyframe saja: `shimmer` (kerangka loading).
4. **Monokrom.** Satu tinta `--ink` + kertas `--paper`, ditambah 3 warna status
   (`--ok`, `--warn`, `--danger`). Tidak ada aksen dekoratif.

Setiap aturan di atas punya alasan satu baris; kalau sebuah perubahan tidak bisa
menjelaskan alasannya, perubahan itu tidak dipakai (lihat R-31).

## Token inti (`src/styles/admin.css`)

- **Palet**: `--paper #F7F5F0`, `--ink #111110`, `--ink-soft #3A3A37`,
  `--muted #696861`, garis `--line` / `--line-strong`.
- **Permukaan**: `--glass` (hanya sidebar+topbar), `--surface`, `--surface-sunken`.
- **Status**: `--ok #1F7A4D`, `--warn #96601A`, `--danger #B3341F`.
- **Gerak**: `--ease: cubic-bezier(.22,1,.36,1)`, `--dur: .18s`. Semua transisi
  dipadamkan di bawah `prefers-reduced-motion: reduce`.
- **Latar**: satu kertas hangat + satu wash lembut di belakang sidebar. Hanya
  zona kaca yang punya tekstur; sisa halaman rata agar teks kontras penuh.

## Struktur

- `shell.ts`: grid `240px 1fr`. Sidebar (brand + nav ber-ikon + tombol keluar)
  dan kanvas `.content` berisi `.topbar` + `.view-host`.
- `.view-host` adalah **satu-satunya pemilik padding halaman** (`24px`,
  `max-width: 1080px`). Jangan menambah padding di view.
- Nav aktif lewat kelas `.active`; breadcrumb disusun ulang dari hash
  (`syncTopbar`) tanpa router tahu soal UI.
- `dom.ts`: helper `el`, `link`, `icon`, `panel`, `emptyState`. Semua teks lewat
  `textContent` (anti-XSS), nol dependensi runtime.

## Ikon

Ikon dipilih per entitas karena **relevan dengan isinya** (rumah = dashboard,
kamera = photography, kuas = graphic-design, film = documentary, roda gigi =
settings), bukan karena bentuknya lucu. Tidak ada sparkle/star/wand/robot.

## Kelas komponen utama

`nav-item` · `topbar` · `crumbs` · `view-head` (+ `.lede`, `.head-actions`) ·
`cards`/`card`/`card-accent` · `panel`/`panel-head`/`panel-body` · `table-wrap` ·
`btn`/`btn-primary`/`btn-ghost`/`btn-danger`/`btn-sm` ·
`field`/`input`/`textarea`/`select` · `img-field`/`img-preview` ·
`arr-wrap`/`arr-row` · `badge`/`badge-ok`/`badge-warn`/`badge-danger` · `empty` ·
`toast`/`toast-ok`/`toast-err` · `gate`/`gate-card` · `skeleton`.

Cadangan gaya lama ada di `admin.css.bak`.

## Utang teknis

- Beberapa komentar dan string lama di `src/**/*.ts` masih memakai em dash
  (`—`). Bukan bagian dari tugas ini, tapi layak dibersihkan.

