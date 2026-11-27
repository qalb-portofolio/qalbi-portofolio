/**
 * View generik untuk DAFTAR entitas. Satu implementasi melayani semua entitas
 * (documentary/photography/reels/graphic-design) karena bentuknya seragam:
 * tabel + pencarian + tombol buat + aksi edit/hapus.
 *
 * Semua data lewat adapter; view tidak tahu asal data.
 */

import type { EntityDef } from '../lib/adapters';
import { el, link, panel, toast } from '../lib/dom';

export function listView(entity: EntityDef): {
  el: HTMLElement;
  title: string;
} {
  const root = el('div', { class: 'view' });
  const tbody = el('tbody');
  const countLabel = el('span', {}, '');

  let search = '';
  let debounce: ReturnType<typeof setTimeout> | undefined;

  const table = el(
    'table',
    { class: 'table' },
    el(
      'thead',
      {},
      el(
        'tr',
        {},
        ...entity.columns.map((c) => el('th', {}, c.label)),
        el('th', { class: 'row-actions' }, 'Aksi')
      )
    ),
    tbody
  );

  const searchInput = el('input', {
    class: 'input',
    type: 'search',
    placeholder: `Cari ${entity.label.toLowerCase()}…`,
    'aria-label': 'Cari',
  }) as HTMLInputElement;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      search = searchInput.value;
      void refresh();
    }, 200);
  });

  async function refresh(): Promise<void> {
    tbody.replaceChildren(
      ...Array.from({ length: 3 }, () =>
        el(
          'tr',
          {},
          ...entity.columns.map(() => el('td', {}, el('span', { class: 'skeleton', style: 'display:inline-block;width:70%;height:14px' }))),
          el('td', {})
        )
      )
    );
    const { items, total } = await entity.adapter.list({ search });
    countLabel.textContent = `${total} item${search ? ` · “${search}”` : ''}`;
    tbody.replaceChildren();

    if (items.length === 0) {
      tbody.append(
        el(
          'tr',
          {},
          el(
            'td',
            { colspan: 99 },
            search
              ? el('div', { class: 'empty' }, el('div', { class: 'empty-ico' }, '⌕'), el('strong', {}, 'Tidak ada hasil'), el('span', {}, `Tidak ditemukan “${search}”.`))
              : el('div', { class: 'empty' }, el('div', { class: 'empty-ico' }, '◌'), el('strong', {}, 'Belum ada data'), el('span', {}, 'Tambah item pertama lewat tombol “＋ Baru”.'))
          )
        )
      );
      return;
    }

    for (const item of items) {
      const id = String((item as { id?: string }).id ?? '');
      const delBtn = el(
        'button',
        { class: 'btn btn-danger btn-sm', type: 'button' },
        'Hapus'
      );
      delBtn.addEventListener('click', async () => {
        if (!confirm(`Hapus "${id}"? Tindakan ini tidak bisa dibatalkan.`)) return;
        await entity.adapter.remove(id);
        toast('Terhapus', 'err');
        void refresh();
      });

      tbody.append(
        el(
          'tr',
          {},
          ...entity.columns.map((c, idx) => {
            const value = String((item as Record<string, unknown>)[c.key] ?? '—');
            // Kolom pertama yang tampak seperti URL gambar dirender sebagai thumbnail.
            const isImg = idx === 0 && /^(https?:)?\/\/|^\//.test(value) && /\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(value);
            return el(
              'td',
              {},
              isImg
                ? el('img', { class: 'thumb', src: value, alt: '', loading: 'lazy' })
                : value
            );
          }),
          el(
            'td',
            { class: 'row-actions' },
            link(`${entity.route}/${id}`, 'btn btn-sm', 'Edit'),
            delBtn
          )
        )
      );
    }
  }

  root.append(
    el(
      'header',
      { class: 'view-head' },
      el(
        'div',
        {},
        el('h1', {}, entity.label),
        el('p', { class: 'lede' }, countLabel)
      ),
      el(
        'div',
        { class: 'head-actions' },
        searchInput,
        link(`${entity.route}/new`, 'btn btn-primary', '＋ Baru')
      )
    ),
    panel(null, el('div', { class: 'table-wrap' }, table))
  );

  void refresh();
  return { el: root, title: entity.label };
}
