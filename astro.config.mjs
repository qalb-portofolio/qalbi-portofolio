// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages: https://tomanurung.github.io/QALBI-QADRIANTO-PORTOFOLIO/
// Repo bukan `tomanurung.github.io`, jadi situs dilayani di sub-path dan
// WAJIB pakai `base`.
//
// Semua URL internal dibangun eksplisit lewat helper di `src/i18n.ts`:
//   pathFor('/work', lang)  → halaman
//   asset('/media/x.webp')  → file publik
// Jangan menulis href/src absolut ("/work", "/media/...") langsung di
// komponen, karena `base` tidak otomatis diterapkan oleh Astro.
const REPO = '/QALBI-QADRIANTO-PORTOFOLIO';

// Spec §1.2 & §8: transisi halaman halus memakai Astro view transitions (ClientRouter di BaseLayout).
export default defineConfig({
  site: 'https://tomanurung.github.io',
  base: REPO,
  vite: {
    plugins: [tailwindcss()],
  },
});
