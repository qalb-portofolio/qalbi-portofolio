import { defineConfig } from 'vite';

/**
 * Build admin panel ke folder yang disajikan Worker.
 *
 * Kenapa? Supaya panel dan API berada di SATU alamat (sama seperti dashboard
 * lama). Worker menyajikan `worker/public/` sebagai aset statis, dan
 * `/content/*` sebagai API — tanpa CORS, tanpa port kedua saat produksi.
 *
 * Saat `npm run dev`, Vite menyajikan di :5173 dan mem-proxy /content,
 * /login, /list, /asset, /info ke Worker lokal di :8787 — jadi dev tetap
 * nyaman tanpa build ulang. CSS diimpor dari main.ts (bukan <link>), jadi
 * Vite ikut membundelnya.
 */
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/content': 'http://127.0.0.1:8787',
      '/login': 'http://127.0.0.1:8787',
      '/list': 'http://127.0.0.1:8787',
      '/asset': 'http://127.0.0.1:8787',
      '/info': 'http://127.0.0.1:8787',
      '/config': 'http://127.0.0.1:8787',
    },
  },
  build: {
    // CATATAN: folder ini TIDAK boleh bernama "public" — wrangler mengabaikan
    // nama itu sebagai folder aset default, membuat [assets] selalu 404.
    outDir: 'worker/www',
    emptyOutDir: true,
  },
});

