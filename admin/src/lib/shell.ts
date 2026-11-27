/**
 * App shell — sidebar + area konten. Murni presentasional; ia membaca daftar
 * menu dari registry entitas (adapters.ts) supaya menambah entitas baru tidak
 * perlu menyentuh file ini.
 */

import { entities } from './adapters';
import { el, link, icon } from './dom';
import { logout } from './http';

/** Ikon per entitas (dipilih dari registry route; fallback = kotak). */
const ICONS: Record<string, string> = {
  '/': 'M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5',
  '/settings': 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.7 9a1.7 1.7 0 0 0-.4-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  '/photography': 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2ZM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  '/graphic-design': 'M12 19l7-7 3 3-7 7-3-3ZM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5ZM2 2l7.6 7.6M11 11l-2 2',
  '/documentary': 'M2 3h20v14H2zM8 21h8M12 17v4',
};

export function createShell(outlet: HTMLElement): {
  root: HTMLElement;
  content: HTMLElement;
  setOnLogout: (fn: () => void) => void;
} {
  let onLogout: (() => void) | null = null;

  const logoutBtn = el('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, 'Keluar');
  logoutBtn.addEventListener('click', () => {
    if (!confirm('Keluar dari panel admin?')) return;
    logout();
    if (onLogout) onLogout();
  });

  const items: { path: string; label: string; node: HTMLAnchorElement }[] = [];

  const navItems = [
    { path: '/', label: 'Dashboard' },
    ...entities.map((e) => ({ path: e.route, label: e.label })),
  ];

  const nav = el('nav', { class: 'sidebar' });
  nav.append(
    el(
      'div',
      { class: 'brand' },
      el('span', { class: 'brand-mark' }, 'QQ'),
      el(
        'span',
        { class: 'brand-text' },
        el('span', { class: 'brand-title' }, 'Portfolio Admin'),
        el('span', { class: 'brand-sub' }, 'Qalbi Qadrianto')
      )
    ),
    el('div', { class: 'nav-label' }, 'Konten')
  );

  for (const it of navItems) {
    const a = link(it.path, 'nav-item', icon(ICONS[it.path] ?? ICONS['/']), el('span', { class: 'nav-txt' }, it.label));
    items.push({ path: it.path, label: it.label, node: a });
    nav.append(a);
  }

  const settingsLink = link('/settings', 'nav-item', icon(ICONS['/settings']), el('span', { class: 'nav-txt' }, 'Settings'));
  items.push({ path: '/settings', label: 'Settings', node: settingsLink });

  nav.append(el('div', { class: 'sidebar-foot' }, logoutBtn));

  // Topbar: breadcrumb (isi diperbarui oleh syncTopbar saat rute berubah).
  const crumbs = el('div', { class: 'crumbs' });
  const topbar = el('header', { class: 'topbar' }, crumbs, el('div', { class: 'topbar-actions' }));

  const content = el('main', { class: 'content' }, topbar);
  const viewHost = el('div', { class: 'view-host' });
  content.append(viewHost);

  const root = el('div', { class: 'shell' }, nav, content);
  outlet.append(root);

  /** Tandai menu aktif + susun breadcrumb dari hash saat ini. */
  function syncTopbar(): void {
    const path = window.location.hash.replace(/^#/, '') || '/';
    const segs = path.split('/').filter(Boolean);
    const rootPath = segs.length ? `/${segs[0]}` : '/';

    for (const it of items) {
      it.node.classList.toggle('active', it.path === rootPath || (it.path === '/' && rootPath === '/'));
    }

    crumbs.replaceChildren();
    crumbs.append(link('/', 'Dashboard'));
    const active = items.find((it) => it.path === rootPath);
    if (active && active.path !== '/') {
      crumbs.append(el('span', { class: 'sep' }, '›'));
      if (segs.length > 1) {
        crumbs.append(link(active.path, active.label));
        crumbs.append(el('span', { class: 'sep' }, '›'));
        crumbs.append(el('span', { class: 'here' }, segs[1] === 'new' ? 'Baru' : 'Ubah'));
      } else {
        crumbs.append(el('span', { class: 'here' }, active.label));
      }
    } else {
      crumbs.append(el('span', { class: 'sep' }, '›'));
      crumbs.append(el('span', { class: 'here' }, 'Dashboard'));
    }
  }

  window.addEventListener('hashchange', syncTopbar);
  syncTopbar();

  return {
    root,
    content: viewHost,
    setOnLogout: (fn) => {
      onLogout = fn;
    },
  };
}
