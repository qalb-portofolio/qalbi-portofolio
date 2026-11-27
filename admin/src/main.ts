/**
 * Entry point admin. Menyusun: gerbang login → shell (sidebar) + router.
 *
 * Route yang tersedia (hash-based):
 *   #/                      → dashboard
 *   #/settings              → pengaturan situs
 *   #/<entity>              → daftar entitas (dari registry)
 *   #/<entity>/new          → editor: buat
 *   #/<entity>/<id>         → editor: ubah
 *
 * Menambah entitas cukup di adapters.ts (registry) — route ikut terbentuk.
 * Panel admin HANYA terbentuk setelah login berhasil (lihat loginGate).
 */

import { Router } from './lib/router';
import './styles/admin.css';
import { createShell } from './lib/shell';
import { entities } from './lib/adapters';
import { isLoggedIn, verifySession, logout } from './lib/http';
import { loginGate } from './views/login';
import { dashboardView } from './views/dashboard';
import { listView } from './views/list';
import { editorView } from './views/editor';
import { settingsView } from './views/settings';

const appRoot = document.querySelector<HTMLElement>('#app');
if (!appRoot) throw new Error('#app tidak ditemukan');

function bootAdmin(root: HTMLElement): void {
  const { content, setOnLogout } = createShell(root);
  const router = new Router(content);

  router
    .add('/', () => dashboardView())
    .add('/settings', () => settingsView());

  // Route per-entitas dibangun otomatis dari registry.
  for (const entity of entities) {
    const base = entity.route.replace(/^\//, ''); // mis. "documentary"
    router
      .add(`${base}/new`, () => editorView(entity, null))
      .add(`${base}/*`, (m) => editorView(entity, m.segments[1] ?? null))
      .add(base, () => listView(entity));
  }

  // Sesi berakhir (401) kapan saja → kembali ke gerbang login.
  setOnLogout(() => {
    logout();
    startGate();
  });

  router.start();
}

function startGate(): void {
  loginGate(appRoot!, () => {
    appRoot!.replaceChildren();
    bootAdmin(appRoot!);
  });
}

// Gerbang: token lokal + verifikasi ringan ke server.
if (isLoggedIn()) {
  void verifySession().then((ok) => (ok ? bootAdmin(appRoot!) : startGate()));
} else {
  startGate();
}

