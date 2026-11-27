/**
 * View generik untuk EDITOR (create & update). Form dibangun dari
 * entity.fields, jadi menambah field cukup lewat registry — tidak di sini.
 *
 * Mode: route /<entity>/new = buat; /<entity>/<id> = ubah.
 *
 * Mendukung tipe field: text, textarea, url, select, image, array, credits.
 * Nilai kompleks (hero, credits, gallery) disusun sebagai objek/array, bukan
 * string, lalu dikirim apa adanya ke adapter (JSON).
 */

import type { EntityDef, FieldDef } from '../lib/adapters';
import { el, link, panel, toast } from '../lib/dom';
import { imageField } from '../lib/imageField';

interface Control {
  node: HTMLElement;
  get: () => unknown;
  set: (value: unknown) => void;
}

/** Field teks / textarea / url. */
function textControl(f: FieldDef): Control {
  let node: HTMLInputElement | HTMLTextAreaElement;
  if (f.type === 'textarea') {
    node = el('textarea', { class: 'input', rows: 4 }) as HTMLTextAreaElement;
  } else {
    node = el('input', {
      class: 'input',
      type: f.type === 'url' ? 'url' : 'text',
    }) as HTMLInputElement;
  }
  return {
    node,
    get: () => node.value,
    set: (v) => {
      node.value = String(v ?? '');
    },
  };
}

/** Field pilihan. */
function selectControl(f: FieldDef): Control {
  const node = el('select', { class: 'input' }) as HTMLSelectElement;
  for (const opt of f.options ?? []) node.append(el('option', { value: opt }, opt));
  return {
    node,
    get: () => node.value,
    set: (v) => {
      node.value = String(v ?? '');
    },
  };
}

/** Field gambar (URL + pratinjau + unggah). */
function imageControl(f: FieldDef): Control {
  return imageField(f.label);
}

/** Baris list: array bebas (roles, gallery) atau kredit tetap (P4). */
function listControl(f: FieldDef, fixed: boolean): Control {
  interface Row {
    el: HTMLElement;
    get: () => unknown;
    set: (v: unknown) => void;
  }
  const rows: Row[] = [];
  const list = el('div', { class: 'arr-list' });
  const wrap = el('div', { class: 'arr-wrap' }, list);
  const addBtn = el(
    'button',
    { class: 'btn btn-ghost', type: 'button' },
    '+ Tambah baris'
  );

  function addRow(initial?: Record<string, unknown>): void {
    const cells: Control[] = [];
    const rowEl = el('div', { class: 'arr-row' });

    for (const fld of f.itemFields ?? []) {
      const base: FieldDef = { key: fld.key, label: fld.label, type: 'text' };
      const c: Control =
        fld.type === 'image'
          ? imageField(fld.label)
          : fld.type === 'textarea'
            ? textControl({ ...base, type: 'textarea' })
            : textControl(base);
      c.node.classList.add('arr-cell');
      cells.push(c);
    }

    const getRow = (): Record<string, unknown> => {
      const obj: Record<string, unknown> = {};
      (f.itemFields ?? []).forEach((fld, i) => (obj[fld.key] = cells[i].get()));
      return obj;
    };
    const setRow = (data: unknown): void => {
      const obj = (data ?? {}) as Record<string, unknown>;
      (f.itemFields ?? []).forEach((fld, i) => cells[i].set(obj[fld.key]));
    };

    const removeBtn = el(
      'button',
      { class: 'btn btn-danger btn-sm', type: 'button', title: 'Hapus baris' },
      '×'
    );
    removeBtn.addEventListener('click', () => {
      if (fixed) {
        toast('Baris tidak bisa dihapus (mengikuti layout).', 'err');
        return;
      }
      const idx = rows.findIndex((r) => r.el === rowEl);
      if (idx >= 0) rows.splice(idx, 1);
      rowEl.remove();
    });

    rowEl.append(
      el('div', { class: 'arr-row-inner' }, ...cells.map((c) => c.node), removeBtn)
    );
    list.append(rowEl);
    const row: Row = { el: rowEl, get: getRow, set: setRow };
    rows.push(row);
    if (initial) row.set(initial);
  }

  if (fixed) {
    wrap.append(
      el('p', { class: 'field-hint' }, f.hint ?? 'Baris tetap mengikuti layout.')
    );
  } else {
    addBtn.addEventListener('click', () => addRow());
    wrap.append(addBtn);
  }

  return {
    node: wrap,
    get: () => rows.map((r) => r.get()),
    set: (v) => {
      const arr = Array.isArray(v) ? v : [];
      list.replaceChildren();
      rows.length = 0;
      if (arr.length === 0) {
        // Kredit wajib punya 3 baris; array biasa mulai dari satu baris kosong.
        const n = fixed ? 3 : 1;
        for (let i = 0; i < n; i++) addRow();
      } else {
        for (const item of arr) addRow(item as Record<string, unknown>);
      }
    },
  };
}

function makeControl(f: FieldDef): Control {
  switch (f.type) {
    case 'textarea':
    case 'url':
    case 'text':
      return textControl(f);
    case 'select':
      return selectControl(f);
    case 'image':
      return imageControl(f);
    case 'array':
      return listControl(f, false);
    case 'credits':
      return listControl(f, true);
    default:
      return textControl(f);
  }
}

export function editorView(
  entity: EntityDef,
  id: string | null
): { el: HTMLElement; title: string } {
  const isNew = id === null;
  const root = el('div', { class: 'view' });
  const form = el('form', { class: 'form' });
  const controls = new Map<string, Control>();

  for (const f of entity.fields) {
    const c = makeControl(f);
    controls.set(f.key, c);
    form.append(
      el(
        'div',
        { class: 'field' },
        el('span', { class: 'field-label' }, f.label),
        c.node,
        f.hint && f.type !== 'credits'
          ? el('span', { class: 'field-hint' }, f.hint)
          : null
      )
    );
  }

  const saveBtn = el('button', { class: 'btn btn-primary', type: 'submit' }, 'Simpan');
  const cancel = el('a', { class: 'btn', href: `#${entity.route}` }, 'Batal');
  form.append(el('div', { class: 'form-actions' }, saveBtn, cancel));

  if (!isNew) {
    void (async () => {
      try {
        const item = (await entity.adapter.get(id)) as Record<string, unknown> | null;
        if (!item) {
          root.append(
            el(
              'div',
              { class: 'empty' },
              el('div', { class: 'empty-ico' }, '◌'),
              el('strong', {}, 'Item tidak ditemukan'),
              el('span', {}, `Tidak ada “${id}”.`),
              link(entity.route, 'btn', '← Kembali')
            )
          );
          return;
        }
        for (const [key, control] of controls) control.set(item[key]);
      } catch (err) {
        toast(err instanceof Error ? err.message : String(err), 'err');
      }
    })();
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const patch: Record<string, unknown> = {};
    for (const [key, control] of controls) patch[key] = control.get();

    saveBtn.disabled = true;
    void (async () => {
      try {
        if (isNew) {
          await entity.adapter.create(patch as never);
          toast('Tersimpan');
        } else {
          await entity.adapter.update(id, patch as never);
          toast('Perubahan tersimpan');
        }
        window.location.hash = `#${entity.route}`;
      } catch (err) {
        toast(err instanceof Error ? err.message : String(err), 'err');
        saveBtn.disabled = false;
      }
    })();
  });

  root.append(
    el(
      'header',
      { class: 'view-head' },
      el(
        'div',
        {},
        el('h1', {}, `${isNew ? 'Baru' : 'Ubah'} ${entity.label}`),
        el('p', { class: 'lede' }, isNew ? 'Isi detail item baru, lalu simpan.' : `Menyunting item “${id}”.`)
      ),
      el('div', { class: 'head-actions' }, link(entity.route, 'btn', '← Daftar'))
    ),
    panel(null, form)
  );

  return { el: root, title: `${isNew ? 'New' : 'Edit'} ${entity.label}` };
}

