/**
 * Settings view — editor untuk objek tunggal `Site` (kontak, CV, nav).
 * Tidak memakai registry (bukan koleksi) tetapi tetap lewat adapters.
 */

import { settingsAdapter } from '../lib/adapters';
import { el, panel, toast } from '../lib/dom';

const FIELDS: { path: string; label: string }[] = [
  { path: 'name', label: 'Nama' },
  { path: 'role', label: 'Peran / Tagline' },
  { path: 'location', label: 'Lokasi' },
  { path: 'contacts.email', label: 'Email' },
  { path: 'contacts.whatsapp', label: 'WhatsApp' },
  { path: 'contacts.instagram', label: 'Instagram (handle)' },
  { path: 'contacts.instagramUrl', label: 'Instagram URL' },
  { path: 'contacts.linkedin', label: 'LinkedIn (handle)' },
  { path: 'contacts.linkedinUrl', label: 'LinkedIn URL' },
  { path: 'cv.label', label: 'CV Label' },
  { path: 'cv.url', label: 'CV URL' },
];

function getPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, k) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[k];
    return undefined;
  }, obj);
}

function setPath(obj: Record<string, unknown>, path: string, value: string): void {
  const keys = path.split('.');
  let cur: Record<string, unknown> = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (typeof cur[k] !== 'object' || cur[k] === null) cur[k] = {};
    cur = cur[k] as Record<string, unknown>;
  }
  cur[keys[keys.length - 1]] = value;
}

export function settingsView(): { el: HTMLElement; title: string } {
  const root = el('div', { class: 'view' });
  const form = el('form', { class: 'form' });
  const inputs = new Map<string, HTMLInputElement>();

  for (const f of FIELDS) {
    const input = el('input', { class: 'input', type: 'text' }) as HTMLInputElement;
    const id = `f-${f.path.replace(/\W/g, '-')}`;
    input.id = id;
    inputs.set(f.path, input);
    form.append(
      el(
        'div',
        { class: 'field' },
        el('label', { for: id }, f.label),
        input
      )
    );
  }

  const saveBtn = el('button', { class: 'btn btn-primary', type: 'submit' }, 'Simpan');
  form.append(el('div', { class: 'form-actions' }, saveBtn));

  void (async () => {
    const site = (await settingsAdapter.get()) as unknown as Record<string, unknown>;
    for (const f of FIELDS) {
      inputs.get(f.path)!.value = String(getPath(site, f.path) ?? '');
    }
  })();

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const patch: Record<string, unknown> = {};
    for (const f of FIELDS) setPath(patch, f.path, inputs.get(f.path)!.value);
    saveBtn.disabled = true;
    try {
      await settingsAdapter.save(patch as never);
      toast('Pengaturan tersimpan');
    } catch (err) {
      toast(String(err), 'err');
    } finally {
      saveBtn.disabled = false;
    }
  });

  root.append(
    el(
      'header',
      { class: 'view-head' },
      el(
        'div',
        {},
        el('h1', {}, 'Settings'),
        el('p', { class: 'lede' }, 'Kontak & identitas yang tampil di situs publik.')
      )
    ),
    panel('Kontak & identitas situs', form)
  );

  return { el: root, title: 'Settings' };
}
