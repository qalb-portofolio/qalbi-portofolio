/**
 * Gerbang login — satu-satunya layar yang tampil sebelum autentikasi.
 * Memakai endpoint /login milik Worker; token disimpan oleh http.ts.
 */

import { el } from '../lib/dom';
import { login, ApiError } from '../lib/http';

export function loginGate(
  root: HTMLElement,
  onSuccess: () => void
): void {
  const error = el('p', { class: 'hint', style: 'color:var(--danger)', hidden: 'hidden' });
  const input = el('input', {
    type: 'password',
    class: 'input',
    placeholder: 'Kata sandi',
    autocomplete: 'current-password',
    required: 'required',
  });
  const submit = el('button', { type: 'submit', class: 'btn btn-primary' }, 'Masuk');

  const form = el(
    'form',
    { class: 'form' },
    el('div', { class: 'field' }, el('label', {}, 'Kata sandi'), input),
    error,
    submit
  );

  const card = el(
    'div',
    { class: 'gate-card' },
    el('span', { class: 'brand-mark' }, 'QQ'),
    el('h1', {}, 'Portfolio Admin'),
    el('p', { class: 'sub' }, 'Masuk untuk mengelola konten situs.'),
    form
  );

  const wrap = el('div', { class: 'gate' }, card);

  function showError(msg: string): void {
    error.textContent = msg;
    error.removeAttribute('hidden');
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const password = input.value;
    if (!password) {
      showError('Kata sandi wajib diisi.');
      return;
    }
    submit.setAttribute('disabled', 'disabled');
    submit.textContent = 'Memeriksa…';
    error.setAttribute('hidden', 'hidden');

    void login(password)
      .then(() => {
        root.replaceChildren();
        onSuccess();
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) {
          showError('Kata sandi salah.');
        } else {
          showError(err instanceof Error ? err.message : 'Gagal masuk.');
        }
        submit.removeAttribute('disabled');
        submit.textContent = 'Masuk';
        input.select();
      });
  });

  root.replaceChildren(wrap);
  input.focus();
}
