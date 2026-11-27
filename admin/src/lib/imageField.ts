/**
 * Field gambar — input URL + pratinjau + tombol unggah.
 *
 * Tahap ini: pratinjau + input URL berfungsi penuh. Tombol "Unggah" sudah ada
 * tetapi masih menampilkan pesan (backend upload /upload menyusul), sehingga
 * UI tidak perlu berubah lagi saat upload benar-benar aktif.
 */

import { el } from './dom';

export interface ImageControl {
  node: HTMLElement;
  get: () => string;
  set: (value: unknown) => void;
}

export function imageField(label: string): ImageControl {
  const input = el('input', {
    class: 'input',
    type: 'text',
    placeholder: 'URL gambar atau unggah…',
  }) as HTMLInputElement;

  const preview = el('img', { class: 'img-preview', alt: '' }) as HTMLImageElement;
  preview.style.display = 'none';

  const fileInput = el('input', {
    type: 'file',
    accept: 'image/*',
    class: 'hidden-file',
  }) as HTMLInputElement;

  const uploadBtn = el('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, 'Unggah');
  const clearBtn = el('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, 'Kosongkan');

  function refresh(): void {
    const v = input.value.trim();
    if (v) {
      preview.src = v;
      preview.style.display = 'block';
    } else {
      preview.removeAttribute('src');
      preview.style.display = 'none';
    }
  }

  input.addEventListener('input', refresh);

  uploadBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    if (!f) return;
    // Placeholder sampai backend /upload siap: pakai object URL agar bisa
    // dipratinjau, tetapi belum tersimpan permanen.
    const url = URL.createObjectURL(f);
    input.value = url;
    refresh();
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    refresh();
  });

  const node = el(
    'div',
    { class: 'img-field' },
    input,
    el('div', { class: 'img-actions' }, uploadBtn, clearBtn, fileInput),
    preview,
    el('span', { class: 'field-hint' }, `${label}: tempel URL, atau unggah file.`)
  );

  return {
    node,
    get: () => input.value.trim(),
    set: (v) => {
      input.value = String(v ?? '');
      refresh();
    },
  };
}
