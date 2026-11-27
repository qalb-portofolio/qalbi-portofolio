/**
 * Dashboard — ringkasan jumlah item per entitas. Membaca registry, jadi
 * entitas baru otomatis muncul di sini juga.
 */

import { entities, settingsAdapter } from '../lib/adapters';
import { el, link, panel } from '../lib/dom';

export function dashboardView(): { el: HTMLElement; title: string } {
  const root = el('div', { class: 'view' });
  root.append(
    el(
      'header',
      { class: 'view-head' },
      el(
        'div',
        {},
        el('h1', {}, 'Dashboard'),
        el(
          'p',
          { class: 'lede' },
          'Ringkasan konten portfolio. Semua perubahan tersimpan ke API lokal.'
        )
      )
    )
  );

  const grid = el('div', { class: 'cards' });
  root.append(grid);

  // Isi kartu secara async agar transisi masuk terasa hidup.
  (async () => {
    for (const e of entities) {
      const countEl = el('div', { class: 'card-count' }, el('span', { class: 'skeleton' }, '00'));
      const card = el(
        'div',
        { class: 'card' },
        el('div', { class: 'card-label' }, e.label),
        countEl,
        el('div', { class: 'card-sub' }, 'item terdaftar')
      );
      grid.append(card);
      try {
        const { total } = await e.adapter.list({ pageSize: 1 });
        countEl.textContent = String(total);
      } catch {
        countEl.textContent = '—';
      }
      card.append(link(e.route, 'link', 'Kelola →'));
    }
    try {
      const site = await settingsAdapter.get();
      grid.append(
        el(
          'div',
          { class: 'card card-accent' },
          el('div', { class: 'card-label' }, 'Kontak situs'),
          el('div', { class: 'card-count', style: 'font-size:20px;letter-spacing:-.02em' }, site.contacts.email),
          el('div', { class: 'card-sub' }, 'Identitas publik aktif'),
          link('/settings', 'link', 'Ubah →')
        )
      );
    } catch {
      /* settings opsional untuk dashboard */
    }
  })();

  root.append(
    panel(
      'Catatan arsitektur',
      el(
        'ul',
        { class: 'notes' },
        el('li', {}, 'Data mengalir lewat adapters.ts (satu pintu).'),
        el('li', {}, 'View generik melayani semua entitas dari registry.'),
        el('li', {}, 'Router berbasis hash — tanpa konfigurasi server.')
      )
    )
  );

  return { el: root, title: 'Dashboard' };
}
