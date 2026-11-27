/**
 * Helper DOM kecil. Tujuannya: view tidak pernah menyusun string HTML dari
 * data konten (mencegah XSS) dan tidak mengulang boilerplate createElement.
 *
 * Aturan: teks SELALU lewat textContent. innerHTML hanya untuk markup statis
 * yang ditulis developer (tanpa interpolasi data pengguna).
 */

type Attrs = Record<string, string | number | boolean | undefined | null>;
type Child = Node | string | null | undefined;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = String(v);
    else if (k === 'dataset') Object.assign(node.dataset, v as unknown as object);
    else node.setAttribute(k, String(v));
  }
  for (const c of children) {
    if (c === null || c === undefined) continue;
    node.append(c);
  }
  return node;
}

/** <a href="#path">…</a> — link internal admin selalu hash-route.
 *  `cls` opsional agar bisa dipakai sebagai .nav-item / .btn di sidebar. */
export function link(path: string, ...children: Child[]): HTMLAnchorElement;
export function link(path: string, cls: string, ...children: Child[]): HTMLAnchorElement;
export function link(path: string, ...rest: (Child | string)[]): HTMLAnchorElement {
  let cls = 'link';
  if (typeof rest[0] === 'string' && rest.length > 1) cls = rest.shift() as string;
  return el('a', { href: `#${path}`, class: cls }, ...(rest as Child[]));
}

/** Ikon SVG inline (stroke tipis ala Apple). path `d` dari feather-like set. */
export function icon(d: string, cls = 'nav-ico'): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('class', cls);
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  svg.append(p);
  return svg;
}

/** Kartu/panel pembungkus dengan judul + area body opsional. */
export function panel(title: string | null, ...children: Child[]): HTMLElement {
  return el(
    'section',
    { class: 'panel' },
    title ? el('header', { class: 'panel-head' }, el('h2', {}, title)) : null,
    el('div', { class: 'panel-body' }, ...children)
  );
}

/** Baris status kosong (dengan ikon + judul). */
export function emptyState(message: string, title = 'Belum ada data'): HTMLElement {
  return el(
    'div',
    { class: 'empty' },
    el('div', { class: 'empty-ico' }, '◌'),
    el('strong', {}, title),
    el('span', {}, message)
  );
}

/** Toast ringan (feedback non-blocking). */
export function toast(message: string, kind: 'ok' | 'err' = 'ok'): void {
  const node = el('div', { class: `toast toast-${kind}` }, message);
  document.body.append(node);
  setTimeout(() => node.classList.add('toast-in'), 10);
  setTimeout(() => {
    node.classList.remove('toast-in');
    setTimeout(() => node.remove(), 250);
  }, 2200);
}
