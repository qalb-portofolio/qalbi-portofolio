/**
 * Router minimal berbasis hash (#/documentary, #/documentary/new, dst).
 *
 * Dipilih hash-router (bukan history API) dengan alasan praktis:
 *   - Admin ini murni statis; hash route bekerja tanpa konfigurasi server
 *     rewrite, jadi bisa di-serve dari file:// atau host statis apa pun.
 *   - Tidak bentrok dengan routing situs utama.
 *
 * Kontrak: setiap view adalah fungsi yang mengembalikan { el, title } dan
 * dipanggil ulang saat route berubah. Router TIDAK tahu isi view.
 */

export interface RouteMatch {
  /** Path tanpa hash, mis. "/documentary" atau "/documentary/d1". */
  path: string;
  /** Segmen path, mis. ["documentary", "d1"]. */
  segments: string[];
}

export type ViewFactory = (match: RouteMatch) => {
  el: HTMLElement;
  title: string;
  /** Opsional: dipanggil saat view dilepas (bersihkan listener/timer). */
  teardown?: () => void;
};

export interface RouteDef {
  /** Pola segmen; "*" mencocokkan satu segmen apa pun. */
  pattern: string[];
  create: ViewFactory;
}

export class Router {
  private routes: RouteDef[] = [];
  private current?: { teardown?: () => void };
  private outlet: HTMLElement;

  constructor(outlet: HTMLElement) {
    this.outlet = outlet;
    window.addEventListener('hashchange', () => this.render());
  }

  add(pattern: string, create: ViewFactory): this {
    this.routes.push({
      pattern: pattern.replace(/^\//, '').split('/').filter(Boolean),
      create,
    });
    return this;
  }

  navigate(path: string): void {
    window.location.hash = `#${path.startsWith('/') ? path : `/${path}`}`;
  }

  start(): void {
    if (!window.location.hash) this.navigate('/');
    else this.render();
  }

  private match(path: string): { def: RouteDef; match: RouteMatch } | null {
    const segs = path.replace(/^\//, '').split('/').filter(Boolean);
    for (const def of this.routes) {
      if (def.pattern.length !== segs.length) continue;
      const ok = def.pattern.every((p, i) => p === '*' || p === segs[i]);
      if (ok) return { def, match: { path, segments: segs } };
    }
    return null;
  }

  private render(): void {
    const path = window.location.hash.replace(/^#/, '') || '/';
    const hit = this.match(path);
    this.current?.teardown?.();
    this.outlet.replaceChildren();

    if (!hit) {
      const box = document.createElement('div');
      box.className = 'empty';
      const strong = document.createElement('strong');
      strong.textContent = 'Halaman tidak ditemukan';
      const span = document.createElement('span');
      span.textContent = `Rute “${path}” tidak dikenal.`;
      const back = document.createElement('a');
      back.className = 'btn btn-primary';
      back.href = '#/';
      back.textContent = 'Kembali ke Dashboard';
      box.append(strong, span, back);
      this.outlet.append(box);
      document.title = 'Admin — 404';
      this.current = undefined;
      return;
    }

    const view = hit.def.create(hit.match);
    this.outlet.append(view.el);
    document.title = `Admin — ${view.title}`;
    this.current = view;
  }
}
