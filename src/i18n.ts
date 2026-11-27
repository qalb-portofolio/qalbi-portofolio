/**
 * i18n: English is the default locale (served at the root), Indonesian is
 * served under `/id`. Text fields in `src/data` accept either a plain string
 * (same in both languages) or `{ en, id }`, resolved with `tr()`.
 */
export type Lang = 'en' | 'id';

export type L10n = string | { en: string; id: string };

export const DEFAULT_LANG: Lang = 'en';

const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Resolve a bilingual value for one language. */
export function tr(value: L10n | undefined, lang: Lang): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[lang] ?? value.en;
}

/** Replace `{name}` placeholders in a UI template. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] == null ? '' : String(vars[key])
  );
}

/** Remove the deployment base and any locale prefix. */
export function logicalPath(path: string): string {
  let rest = path || '/';
  if (BASE && (rest === BASE || rest.startsWith(BASE + '/'))) {
    rest = rest.slice(BASE.length) || '/';
  }
  if (rest === '/id' || rest.startsWith('/id/')) {
    rest = rest.slice(3) || '/';
  }
  return rest;
}

/** Build a URL for a logical or already-prefixed path in the target language. */
export function pathFor(path: string, lang: Lang): string {
  const rest = logicalPath(path);
  const prefix = lang === 'id' ? '/id' : '';
  if (rest === '/') return `${BASE}${prefix}/`;
  return `${BASE}${prefix}${rest}`;
}

export function langFromPath(path: string): Lang {
  let rest = path || '/';
  if (BASE && (rest === BASE || rest.startsWith(BASE + '/'))) {
    rest = rest.slice(BASE.length) || '/';
  }
  return rest === '/id' || rest.startsWith('/id/') ? 'id' : 'en';
}

/**
 * Prefix a public asset (`/media/...`) with the deployment base. Idempotent:
 * absolute URLs, data URIs and paths that already carry the base pass through.
 */
export function asset(path: string): string {
  if (!path) return path;
  if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('#')) {
    return path;
  }
  if (BASE && (path === BASE || path.startsWith(BASE + '/'))) return path;
  return `${BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'id' : 'en';
}

interface NavItem {
  label: string;
  path: string;
}

export interface UiStrings {
  siteDescription: string;
  navAria: string;
  nav: NavItem[];
  footerNavAria: string;
  languageSwitch: string;
  back: string;
  seeMore: string;
  footerPhotoMissing: string;
  titles: { portfolio: string; about: string; contact: string; work: string };
  workIntro: string;
  categoriesNavAria: string;
  workCategories: Record<
    'documentary' | 'photography' | 'graphic-design' | 'reels',
    { title: string; desc: string }
  >;
  carousel: {
    prev: string;
    next: string;
    slide: string;
    photoAria: string;
    reelsAria: string;
    browse: string;
    browseReels: string;
    playAria: string;
    openAria: string;
    toggle: string;
  };
  lightbox: { aria: string; close: string };
  graphic: {
    eyebrow: string;
    kicker: string;
    philosophy: string;
    brand: string;
    year: string;
    role: string;
    project: string;
    previewAria: string;
    backToLogoGallery: string;
    carouselAria: string;
    carouselBrowse: string;
    pickWork: string;
    viewFull: string;
  };
  projectNav: {
    aria: string;
    backToGallery: string;
    previous: string;
    next: string;
    backToCategory: string;
  };
  about: {
    experience: string;
    tools: string;
    education: string;
    language: string;
    capability: string;
    emailTitle: string;
  };
  detail: { location: string; role: string; credits: string };
  backTo: {
    documentary: string;
    photography: string;
    graphicDesign: string;
    project: string;
    work: string;
  };
  contact: {
    heading: string;
    intro: string;
    body: string;
    basedIn: string;
    availability: string;
    availabilityText: string;
    cv: string;
    cvLink: string;
    cvEmpty: string;
    urlEmpty: string;
    labels: { email: string; whatsapp: string; instagram: string; linkedin: string };
    captions: { email: string; whatsapp: string; instagram: string; linkedin: string };
  };
}

const en: UiStrings = {
  siteDescription:
    'Portfolio of Qalbi Qadrianto — community organizing, socio-environmental research, and advocacy documentation from South Sulawesi.',
  navAria: 'Main navigation',
  nav: [
    { label: 'HOME', path: '/' },
    { label: 'ABOUT ME', path: '/about' },
    { label: 'WORK', path: '/work' },
    { label: 'CONTACT ME', path: '/contact' },
  ],
  footerNavAria: 'Footer navigation',
  languageSwitch: 'Switch to Indonesian',
  back: 'Back',
  seeMore: 'See more',
  footerPhotoMissing: 'Footer photo is not available yet',
  titles: { portfolio: 'PORTFOLIO', about: 'About me', contact: 'CONTACT', work: 'WORK' },
  workIntro:
    'A selection of visual documentation and creative work across documentary films, photography, design and reels.',
  categoriesNavAria: 'Work categories',
  workCategories: {
    documentary: {
      title: 'Documentary',
      desc: 'Field-based films documenting community voices and environmental justice.',
    },
    photography: {
      title: 'Photography',
      desc: 'A portrait of everyday life, labor, and community experience in South Sulawesi.',
    },
    'graphic-design': {
      title: 'Graphic Design',
      desc: 'Visual identities and campaign materials rooted in public communication.',
    },
    reels: {
      title: 'Reels',
      desc: 'Short-form visual documentation exploring people, place, and everyday field stories.',
    },
  },
  carousel: {
    prev: 'Previous slide',
    next: 'Next slide',
    slide: 'Slide {n}',
    photoAria: 'Photography carousel',
    reelsAria: 'Reels carousel',
    browse: 'Use arrow keys to browse',
    browseReels: 'Scroll horizontally to view reels',
    playAria: 'Play {title}',
    openAria: 'Open {title} on Instagram',
    toggle: 'Play or pause',
  },
  lightbox: { aria: 'Image preview', close: 'Close image preview' },
  graphic: {
    eyebrow: 'Graphic Design',
    kicker: 'Logo / Identity',
    philosophy: 'Logo Philosophy',
    brand: 'Brand Identity',
    year: 'Year',
    role: 'Role',
    project: 'Project',
    previewAria: 'Preview {title}',
    backToLogoGallery: 'Back to Logo gallery',
    carouselAria: 'Graphic design carousel',
    carouselBrowse: 'Use arrow keys to browse, or swipe',
    pickWork: 'Choose a work',
    viewFull: 'View {title} full size',
  },
  projectNav: {
    aria: 'Project navigation',
    backToGallery: 'Back to gallery',
    previous: 'Previous project',
    next: 'Next project',
    backToCategory: 'Back to category',
  },
  about: {
    experience: 'EXPERIENCE',
    tools: 'TOOLS',
    education: 'EDUCATION',
    language: 'LANGUAGE',
    capability: 'CAPABILITY',
    emailTitle: 'Open Gmail (fallback: email app)',
  },
  detail: { location: 'Location', role: 'Role', credits: 'Credits' },
  backTo: {
    documentary: 'Back to Documentary',
    photography: 'Back to Photography',
    graphicDesign: 'Back to Graphic Design',
    project: 'Back to gallery',
    work: 'Back to Work',
  },
  contact: {
    heading: 'Get in touch',
    intro: 'Let’s connect, share knowledge, and build meaningful collaborations.',
    body: 'Open to collaborations on documentary filmmaking, participatory environmental research, community land mapping, and social justice advocacy.',
    basedIn: 'BASED IN',
    availability: 'FIELD AVAILABILITY',
    availabilityText:
      'Available for documentary and advocacy field assignments across Indonesia.',
    cv: 'CURRICULUM VITAE',
    cvLink: 'View / Download CV',
    cvEmpty: 'CV not available yet',
    urlEmpty: 'URL not available yet',
    labels: {
      email: 'EMAIL',
      whatsapp: 'WHATSAPP & PHONE',
      instagram: 'INSTAGRAM',
      linkedin: 'LINKED IN',
    },
    captions: {
      email: 'Send direct email',
      whatsapp: 'Chat on WhatsApp',
      instagram: 'Direct Message',
      linkedin: 'Professional Network',
    },
  },
};

const id: UiStrings = {
  siteDescription:
    'Portofolio Qalbi Qadrianto — pengorganisiran komunitas, riset sosial-ekologis, dan dokumentasi advokasi dari Sulawesi Selatan.',
  navAria: 'Navigasi utama',
  nav: [
    { label: 'BERANDA', path: '/' },
    { label: 'TENTANG SAYA', path: '/about' },
    { label: 'KARYA', path: '/work' },
    { label: 'HUBUNGI', path: '/contact' },
  ],
  footerNavAria: 'Navigasi footer',
  languageSwitch: 'Ganti ke bahasa Inggris',
  back: 'Kembali',
  seeMore: 'Selengkapnya',
  footerPhotoMissing: 'Foto footer belum tersedia',
  titles: { portfolio: 'PORTOFOLIO', about: 'Tentang saya', contact: 'KONTAK', work: 'KARYA' },
  workIntro:
    'Pilihan dokumentasi visual dan karya kreatif lintas film dokumenter, fotografi, desain, dan reels.',
  categoriesNavAria: 'Kategori karya',
  workCategories: {
    documentary: {
      title: 'Dokumenter',
      desc: 'Film berbasis lapangan yang mendokumentasikan suara komunitas dan keadilan lingkungan.',
    },
    photography: {
      title: 'Fotografi',
      desc: 'Potret kehidupan sehari-hari, kerja, dan pengalaman komunitas di Sulawesi Selatan.',
    },
    'graphic-design': {
      title: 'Desain Grafis',
      desc: 'Identitas visual dan materi kampanye yang berakar pada komunikasi publik.',
    },
    reels: {
      title: 'Reels',
      desc: 'Dokumentasi visual pendek tentang orang, tempat, dan cerita lapangan sehari-hari.',
    },
  },
  carousel: {
    prev: 'Slide sebelumnya',
    next: 'Slide berikutnya',
    slide: 'Slide {n}',
    photoAria: 'Korsel fotografi',
    reelsAria: 'Korsel reels',
    browse: 'Gunakan tombol panah untuk menelusuri',
    browseReels: 'Geser ke samping untuk melihat reel',
    playAria: 'Putar {title}',
    openAria: 'Buka {title} di Instagram',
    toggle: 'Putar atau jeda',
  },
  lightbox: { aria: 'Pratinjau gambar', close: 'Tutup pratinjau gambar' },
  graphic: {
    eyebrow: 'Desain Grafis',
    kicker: 'Logo / Identitas',
    philosophy: 'Filosofi Logo',
    brand: 'Identitas Merek',
    year: 'Tahun',
    role: 'Peran',
    project: 'Proyek',
    previewAria: 'Pratinjau {title}',
    backToLogoGallery: 'Kembali ke galeri Logo',
    carouselAria: 'Korsel desain grafis',
    carouselBrowse: 'Gunakan tombol panah atau geser',
    pickWork: 'Pilih karya',
    viewFull: 'Lihat {title} ukuran penuh',
  },
  projectNav: {
    aria: 'Navigasi proyek',
    backToGallery: 'Kembali ke galeri',
    previous: 'Proyek sebelumnya',
    next: 'Proyek berikutnya',
    backToCategory: 'Kembali ke kategori',
  },
  about: {
    experience: 'PENGALAMAN',
    tools: 'PERANGKAT',
    education: 'PENDIDIKAN',
    language: 'BAHASA',
    capability: 'KEMAMPUAN',
    emailTitle: 'Buka Gmail (cadangan: aplikasi email)',
  },
  detail: { location: 'Lokasi', role: 'Peran', credits: 'Kredit Produksi' },
  backTo: {
    documentary: 'Kembali ke Dokumenter',
    photography: 'Kembali ke Fotografi',
    graphicDesign: 'Kembali ke Desain Grafis',
    project: 'Kembali ke galeri',
    work: 'Kembali ke Karya',
  },
  contact: {
    heading: 'Mari terhubung',
    intro: 'Mari terhubung, berbagi pengetahuan, dan membangun kolaborasi yang bermakna.',
    body: 'Terbuka untuk kolaborasi pembuatan film dokumenter, riset partisipatif lingkungan, pemetaan wilayah kelola rakyat, maupun diskusi advokasi keadilan sosial.',
    basedIn: 'BERBASIS DI',
    availability: 'KETERSEDIAAN LAPANGAN',
    availabilityText:
      'Bersedia untuk penugasan lapangan dokumenter dan advokasi seluruh wilayah Indonesia.',
    cv: 'DAFTAR RIWAYAT HIDUP',
    cvLink: 'Lihat / Unduh CV',
    cvEmpty: 'CV belum tersedia',
    urlEmpty: 'URL belum tersedia',
    labels: {
      email: 'EMAIL',
      whatsapp: 'WHATSAPP & TELEPON',
      instagram: 'INSTAGRAM',
      linkedin: 'LINKEDIN',
    },
    captions: {
      email: 'Kirim email langsung',
      whatsapp: 'Chat lewat WhatsApp',
      instagram: 'Pesan langsung',
      linkedin: 'Jaringan profesional',
    },
  },
};

export const ui: Record<Lang, UiStrings> = { en, id };

export function t(lang: Lang): UiStrings {
  return ui[lang];
}
